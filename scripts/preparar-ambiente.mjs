import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function checkHttp(url, timeoutMs = 3000) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'manual' });
    const text = await response.text();
    let body = null;
    try { body = JSON.parse(text); } catch { /* HTML nao e lista de modelos. */ }
    return { respondeu: true, ok: response.ok, status: response.status, body };
  } catch (error) {
    return { respondeu: false, ok: false, status: null, erro: error.name === 'TimeoutError' ? 'tempo_limite' : 'conexao_indisponivel', body: null };
  }
}

export function checkTcp(host, port, timeoutMs = 750) {
  return new Promise(resolve => {
    const socket = new net.Socket();
    let settled = false;
    const finish = state => { if (settled) return; settled = true; socket.destroy(); resolve(state); };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish('ocupada'));
    socket.once('timeout', () => finish('indeterminada'));
    socket.once('error', error => finish(error.code === 'ECONNREFUSED' ? 'livre' : 'indeterminada'));
    socket.connect(port, host);
  });
}

export function canStartN8n(report) {
  return report.n8n.porta === 'livre' && !report.n8n.respondeu;
}

export async function diagnose({ n8nBase = 'http://127.0.0.1:5678', lmBase = 'http://127.0.0.1:1234', timeoutMs = 3000, flowPath = path.join(projectRoot, 'workflows/tripmaster-ai.n8n.json') } = {}) {
  const n8nUrl = new URL(n8nBase);
  const [n8n, lm, port] = await Promise.all([
    checkHttp(n8nBase + '/healthz', timeoutMs),
    checkHttp(lmBase + '/v1/models', timeoutMs),
    checkTcp(n8nUrl.hostname, Number(n8nUrl.port || 80), Math.min(timeoutMs, 750)),
  ]);
  const ids = Array.isArray(lm.body?.data) ? lm.body.data.map(x => x.id).filter(x => typeof x === 'string') : [];
  const flowExists = fs.existsSync(flowPath);
  const report = {
    data_utc: new Date().toISOString(),
    modo: 'somente_diagnostico',
    node: process.version,
    workflow: { presente: flowExists, arquivo: 'workflows/tripmaster-ai.n8n.json' },
    n8n: { url: n8nBase, respondeu: n8n.respondeu, http_status: n8n.status, health_ok: n8n.ok && n8n.body?.status === 'ok', porta: port },
    lm_studio: { url: lmBase, respondeu: lm.respondeu, http_status: lm.status, ids_modelos: ids, aviso: 'A lista /v1/models pode incluir modelos baixados, nao apenas carregados. Este diagnostico NAO comprova carga, memoria nem inferencia.' },
    proximos_passos: [],
    limites: 'Nao instala, inicia, carrega modelos, altera conta ou executa inferencia no modo padrao. Evita repetir diagnosticos; nao altera a cota do chat.',
  };
  if (!flowExists) report.proximos_passos.push('Workflow ausente: recuperar workflows/tripmaster-ai.n8n.json ou executar scripts/gerar-workflow.mjs.');
  if (port === 'livre' && !n8n.respondeu) report.proximos_passos.push('Para iniciar n8n neste terminal: node scripts/preparar-ambiente.mjs --iniciar-n8n. A primeira execucao pode baixar n8n@2.47.7 via npm.');
  else if (!report.n8n.health_ok) report.proximos_passos.push('Porta5678 ocupada/indeterminada sem health confirmado: conferir manualmente; nao iniciar segunda instancia.');
  else report.proximos_passos.push('n8n responde: abrir http://127.0.0.1:5678 e importar o JSON, se ainda nao importado.');
  if (!lm.ok || !Array.isArray(lm.body?.data)) report.proximos_passos.push('Abrir LM Studio, carregar o modelo e iniciar servidor local porta1234.');
  else if (!ids.length) report.proximos_passos.push('LM Studio responde sem modelos listados: baixar/carregar manualmente o modelo escolhido.');
  else report.proximos_passos.push('Copiar o ID exato acima para Configurar viagem. Confirmar manualmente que o modelo esta carregado; depois testar Financeiro conforme docs/testes.md.');
  return report;
}

export function saveReport(report) {
  const docsDirectory = path.join(projectRoot, 'docs');
  fs.mkdirSync(docsDirectory, { recursive: true });
  fs.writeFileSync(path.join(docsDirectory, 'diagnostico-atual.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  const lines = ['# Diagnostico local TripMaster AI', '', 'Data UTC: ' + report.data_utc, '', '- Node: ' + report.node, '- Workflow: ' + (report.workflow.presente ? 'presente' : 'ausente'), '- n8n: HTTP ' + (report.n8n.http_status ?? 'indisponivel') + '; porta ' + report.n8n.porta, '- LM Studio: HTTP ' + (report.lm_studio.http_status ?? 'indisponivel'), '- IDs para copiar: ' + (report.lm_studio.ids_modelos.join(', ') || 'nenhum'), '', report.lm_studio.aviso, '', '## Proximos passos', '', ...report.proximos_passos.map(x => '- ' + x), '', report.limites, ''];
  fs.writeFileSync(path.join(docsDirectory, 'diagnostico-atual.md'), lines.join('\n'), 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) { console.log('node scripts/preparar-ambiente.mjs [--iniciar-n8n]\nPadrao: diagnostico local sem instalacao/inferencia. Flag: n8n@2.47.7 no terminal atual; pode baixar dependencias. Mantenha terminal aberto. Nao e servico/autostart. Nao altera cota do chat.'); return; }
  if (args.some(x => x !== '--iniciar-n8n')) throw new Error('Opcao desconhecida; use --help.');
  const report = await diagnose();
  saveReport(report);
  console.log('TripMaster: Node ' + report.node + '; workflow ' + (report.workflow.presente ? 'presente' : 'AUSENTE') + '.');
  console.log('n8n: porta ' + report.n8n.porta + ', HTTP ' + (report.n8n.http_status ?? 'indisponivel') + '. LM Studio: HTTP ' + (report.lm_studio.http_status ?? 'indisponivel') + '.');
  if (report.lm_studio.ids_modelos.length) console.log('IDs LM Studio: ' + report.lm_studio.ids_modelos.join(', '));
  console.log('Lista de modelos nao comprova que estao carregados. Veja docs/diagnostico-atual.md.');
  if (!args.includes('--iniciar-n8n')) return;
  if (!canStartN8n(report)) { console.log('n8n nao iniciado: porta ocupada/indeterminada ou servidor ja responde. Nenhuma segunda instancia criada.'); return; }
  // Reconfere a porta imediatamente antes de iniciar; nunca mata processo alheio.
  if (await checkTcp('127.0.0.1', 5678) !== 'livre') throw new Error('Porta5678 passou a estar ocupada/indeterminada; inicio cancelado.');
  if (process.platform !== 'win32') throw new Error('Launcher preparado para Windows. Inicie manualmente: npx --yes n8n@2.47.7 start');
  console.log('Iniciando n8n@2.47.7 neste terminal. Primeira vez pode baixar dependencias. MANTENHA ESTE TERMINAL ABERTO; Ctrl+C encerra.');
  const child = spawn('cmd.exe', ['/d', '/s', '/c', 'npx.cmd --yes n8n@2.47.7 start'], { cwd: projectRoot, stdio: 'inherit', windowsHide: false });
  await new Promise((resolve, reject) => { child.once('error', reject); child.once('exit', code => { if (code !== 0 && code !== null) reject(new Error('n8n terminou com codigo ' + code)); else resolve(); }); });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main().catch(e => { console.error('TripMaster: ' + e.message); process.exitCode = 1; });
