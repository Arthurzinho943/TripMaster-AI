// TM-001 AC-05/AC-06. Uma execução real isolada e finita do motor n8n.
// Sem --executar, apenas confere o artefato; nunca faz inferência.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = 'C:/Users/arthu/AppData/Local/npm-cache/_npx/35def1591d34da03/node_modules/n8n/bin/n8n';
const copyFile = path.join(root, 'evidencias/einstein-n8n-protegido-2026-11-23.json');
const workflow = JSON.parse(fs.readFileSync(copyFile, 'utf8'));
assert.equal(workflow.id, '0fa529ae5980bfdf');
assert.equal(workflow.active, false);
assert.ok(fs.existsSync(cli), 'CLI existente não localizado; não instalar automaticamente.');
if (!process.argv.includes('--executar')) {
  console.log(JSON.stringify({ workflow_id: workflow.id, modo: 'somente_preflight', limite_ms: 300000, broker_port: 5681, comando: 'node scripts/executar-einstein-n8n-protegido.mjs --executar' }));
  process.exit(0);
}
// Não competir com outro broker na porta reservada à execução isolada.
await new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(5681, '127.0.0.1', () => server.close(resolve));
});
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.join(root, 'evidencias', 'einstein-n8n-protegido-execucao-' + stamp + '.json');
const report = { story: 'TM-001 AC-05/AC-06', workflow_id: workflow.id, workflow_name: workflow.name, modo: 'Execução real pelo CLI do motor n8n, cópia isolada teto4000; não é execução do editor', iniciado_em: new Date().toISOString(), limite_ms: 300000, broker_port: 5681, sem_retry: true, status: 'iniciando', avaliacao_semantica: 'Pendente de QA' };
const save = () => fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
save();
const scrub = value => String(value ?? '')
  .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[TOKEN REMOVIDO]')
  .replace(/Bearer\s+\S+/gi, 'Bearer [REMOVIDO]')
  .replace(/((?:resumeToken|authToken|apiKey|password)\s*[=:]\s*)[^\s,}]+/gi, '$1[REMOVIDO]');
const pick = (object, keys) => Object.fromEntries(keys.filter(k => object?.[k] !== undefined).map(k => [k, object[k]]));
const stateKeys = ['config', 'orcamentoCalculado', 'valores_formatados', 'financeiro', 'financeiro_selecao', 'financeiro_protecao', 'protecao', 'status', 'aviso', 'valores_brl', 'custos_centavos', 'parecer_ia', 'alertas', 'autoridade'];
const extractState = value => pick(value, stateKeys);
function parseExecution(text) {
  // Logs podem anteceder JSON. Tenta somente início de objeto em linha nova.
  const starts = [...text.matchAll(/(?:^|\r?\n)(\{)/g)].map(m => m.index + m[0].length - 1);
  for (const start of starts.reverse()) {
    let depth = 0, quoted = false, escaped = false;
    for (let i = start; i < text.length; i++) {
      const c = text[i];
      if (quoted) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === '"') quoted = false; continue; }
      if (c === '"') quoted = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) {
        try { const value = JSON.parse(text.slice(start, i + 1)); if (value.data?.resultData) return value; } catch {}
        break;
      }
    }
  }
  return null;
}
const begin = Date.now();
const child = spawn(process.execPath, [cli, 'execute', '--id=' + workflow.id, '--rawOutput'], {
  cwd: root, windowsHide: true, shell: false,
  env: { ...process.env, N8N_RUNNERS_BROKER_PORT: '5681' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
report.status = 'executando';
save();
console.log('EVIDÊNCIA SANITIZADA: ' + output);
let stdout = '', stderr = '', stopped = false;
function stopChild(reason) {
  if (stopped || !child.pid) return;
  stopped = true;
  report.interrompido = reason;
  save();
  // PID é exclusivamente o filho criado acima, nunca o n8n principal.
  if (process.platform === 'win32') {
    const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, shell: false, stdio: 'ignore' });
    killer.once('error', () => child.kill());
  } else child.kill('SIGTERM');
}
const timer = setTimeout(() => stopChild('Limite geral de 300 segundos excedido; somente árvore do CLI filho encerrada'), 300000);
for (const [stream, target] of [[child.stdout, 'out'], [child.stderr, 'err']]) stream.on('data', data => {
  if (target === 'out') stdout += data.toString(); else stderr += data.toString();
  if (stdout.length + stderr.length > 16 * 1024 * 1024) stopChild('Limite de captura em memória excedido');
});
let launchError;
child.once('error', error => { launchError = error; });
const end = await new Promise(resolve => child.once('close', (code, signal) => resolve({ code, signal })));
clearTimeout(timer);
report.duracao_ms = Date.now() - begin;
report.concluido_em = new Date().toISOString();
report.exit_code = end.code;
report.signal = end.signal;
const execution = parseExecution(stdout);
if (execution) {
  Object.assign(report, pick(execution, ['status', 'finished', 'startedAt', 'stoppedAt']));
  const result = execution.data.resultData;
  report.nos = Object.entries(result.runData || {}).map(([name, runs]) => ({
    nome: name,
    execucoes: runs.map(run => ({
      ...pick(run, ['startTime', 'executionTime', 'executionStatus', 'executionIndex']),
      ...(run.error ? { erro: scrub(run.error.message) } : {}),
      saidas: (run.data?.main || []).flat().map(item => name.startsWith('05 -') ? {
        modelo: item.json?.model,
        usage: item.json?.usage,
        finish_reason: item.json?.choices?.[0]?.finish_reason,
        conteudo: scrub(item.json?.choices?.[0]?.message?.content),
      } : extractState(item.json)),
    })),
  }));
  const final = result.runData?.['07 - Resultado Financeiro']?.[0]?.data?.main?.[0]?.[0]?.json;
  if (final) report.resultado = extractState(final);
  if (result.error) report.erro_execucao = scrub(result.error.message);
  report.etapas_concluidas = report.nos.filter(n => n.execucoes.every(x => !x.erro && x.executionStatus === 'success')).length;
} else {
  report.status = stopped ? 'interrompido' : 'sem_json_de_execucao';
  report.erro = launchError ? scrub(launchError.message) : 'CLI não retornou envelope de execução interpretável; saída bruta não persistida.';
}
// Não salvar stdout/stderr, executionData, prompts internos ou resumeToken.
report.captura_bytes = { stdout: Buffer.byteLength(stdout), stderr: Buffer.byteLength(stderr) };
if (report.interrompido) report.status = 'interrompido';
save();
console.log(JSON.stringify({ arquivo: output, status: report.status, ms: report.duracao_ms, etapas: report.etapas_concluidas, erro: report.erro_execucao || report.erro || report.interrompido }));
if (report.status !== 'success' || report.finished !== true || report.interrompido) process.exitCode = 1;
