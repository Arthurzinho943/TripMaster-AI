import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const htmlPath = fileURLToPath(new URL('./chat-tripmaster.html', import.meta.url));
const server = createServer(async (request, response) => {
  if (request.url !== '/' && request.url !== '/chat-tripmaster.html' && request.url !== '/tripmaster-n8n-julia') {
    response.writeHead(404).end('Página não encontrada');
    return;
  }
  try {
    const html = await readFile(htmlPath);
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    }).end(html);
  } catch {
    response.writeHead(500).end('Não foi possível abrir o mockup');
  }
});

server.listen(8788, '127.0.0.1', () => {
  console.log('Mockup disponível em http://127.0.0.1:8788/');
});
