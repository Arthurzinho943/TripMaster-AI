import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const htmlPath = fileURLToPath(new URL('./chat-tripmaster.html', import.meta.url));
const DEFAULT_WEBHOOK = 'http://127.0.0.1:5678/webhook-test/tripmaster-proposta';
const MAX_BODY_BYTES = 16_384;
const MAX_BRIEFING_CHARS = 4_000;

function assertLocalWebhook(value) {
  const url = new URL(value);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.port !== '5678' || !['http:', 'https:'].includes(url.protocol) || !/^\/webhook(?:-test)?\/tripmaster-proposta\/?$/.test(url.pathname) || url.username || url.password || url.search || url.hash) {
    throw new Error('O webhook deve apontar para localhost:5678/webhook-test/tripmaster-proposta ou /webhook/tripmaster-proposta.');
  }
  return url.href;
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(value));
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Pedido maior que o limite local.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Envie um corpo JSON valido.'), { status: 400 }); }
}

export function createTripMasterServer({ webhookUrl = process.env.TRIPMASTER_N8N_WEBHOOK_URL || DEFAULT_WEBHOOK, fetchImpl = fetch } = {}) {
  const target = assertLocalWebhook(webhookUrl);
  let server;
  server = createServer(async (request, response) => {
    const port = server.address()?.port || 8788;
    const allowedHost = `127.0.0.1:${port}`;
    const allowedOrigin = `http://${allowedHost}`;
    const host = String(request.headers.host || '').toLowerCase();
    if (host !== allowedHost) return sendJson(response, 403, { erro: `A tela aceita somente acesso local em ${allowedHost}.` });

    if (request.method === 'GET' && ['/', '/chat-tripmaster.html'].includes(request.url)) {
      try {
        const html = await readFile(htmlPath);
        response.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
          'Referrer-Policy': 'no-referrer',
        }).end(html);
      } catch {
        response.writeHead(500).end('Nao foi possivel abrir a tela.');
      }
      return;
    }

    if (request.url !== '/api/proposta') return sendJson(response, 404, { erro: 'Rota nao encontrada.' });
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return sendJson(response, 405, { erro: 'Use POST para enviar um briefing.' });
    }
    if (request.headers.origin !== allowedOrigin) return sendJson(response, 403, { erro: 'Origem do navegador nao permitida. Abra a tela pelo endereco local indicado.' });
    if (!String(request.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return sendJson(response, 415, { erro: 'O pedido precisa usar application/json.' });

    try {
      const body = await readJson(request);
      if (!body || typeof body.briefing !== 'string' || !body.briefing.trim()) return sendJson(response, 400, { erro: 'Escreva um pedido de viagem antes de enviar.' });
      if (body.briefing.length > MAX_BRIEFING_CHARS) return sendJson(response, 413, { erro: 'O pedido deve ter ate 4000 caracteres.' });

      const upstream = await fetchImpl(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ briefing: body.briefing }),
      });
      const raw = await upstream.text();
      let result;
      try { result = JSON.parse(raw); }
      catch { result = { erro: upstream.ok ? 'n8n devolveu uma resposta que nao e JSON.' : `n8n respondeu HTTP ${upstream.status}.` }; }
      response.writeHead(upstream.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      }).end(JSON.stringify(result));
    } catch (error) {
      if (error.status) return sendJson(response, error.status, { erro: error.message });
      sendJson(response, 502, { erro: 'Nao consegui falar com o webhook do n8n. Confira se ele esta aguardando um evento de teste ou ativo.' });
    }
  });

  server.requestTimeout = 30_000;
  server.headersTimeout = 35_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const server = createTripMasterServer();
    server.listen(8788, '127.0.0.1', () => {
      const usingProduction = (process.env.TRIPMASTER_N8N_WEBHOOK_URL || '').includes('/webhook/tripmaster-proposta');
      console.log(`TripMaster: http://127.0.0.1:8788/ (${usingProduction ? 'webhook de producao' : 'webhook de teste'})`);
      console.log('Mantenha esta janela, o n8n e o LM Studio abertos durante o uso. Ctrl+C encerra a tela.');
    });
  } catch (error) {
    console.error('TripMaster: ' + error.message);
    process.exitCode = 1;
  }
}
