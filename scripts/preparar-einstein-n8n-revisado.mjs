// TM-001 AC-05/AC-06. Cópia revisada separada de original e baseline, sem inferência.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'evidencias/einstein-n8n-revisado-2026-11-21.json');
assert.ok(!fs.existsSync(output), 'Cópia revisada já existe; não gerar duplicata.');
const filename = path.join(root, 'workflows/tripmaster-financeiro.n8n.json');
const bytes = fs.readFileSync(filename);
const workflow = JSON.parse(bytes);
const configNode = workflow.nodes.find(n => n.name.startsWith('02 -'));
const match = configNode.parameters.jsCode.match(/const config = ([\s\S]*?);\s*return/);
assert.ok(match);
const config = JSON.parse(match[1]);
assert.equal(config.tetoReais, '8000.00');
config.tetoReais = '4000.00';
configNode.parameters.jsCode = configNode.parameters.jsCode.replace(match[1], JSON.stringify(config, null, 2));
assert.ok(workflow.nodes.find(n => n.name.startsWith('04 -')).parameters.jsCode.includes('conclusao_calculada'));
workflow.id = crypto.randomBytes(8).toString('hex');
workflow.name = 'TripMaster TESTES Einstein REVISADO 2026-11-21';
workflow.active = false;
fs.writeFileSync(output, JSON.stringify(workflow, null, 2) + '\n');
const id = workflow.id;
// Helper separado para preservar o processo baseline que pode estar em execução.
const helper = fs.readFileSync(path.join(root, 'scripts/executar-einstein-n8n-teste.mjs'), 'utf8')
  .replaceAll('einstein-n8n-teste-2026-11-21.json', 'einstein-n8n-revisado-2026-11-21.json')
  .replaceAll('e153a8e3e72d50c4', id)
  .replaceAll('executar-einstein-n8n-teste.mjs', 'executar-einstein-n8n-revisado.mjs')
  .replaceAll('einstein-n8n-execucao-', 'einstein-n8n-revisado-execucao-');
fs.writeFileSync(path.join(root, 'scripts/executar-einstein-n8n-revisado.mjs'), helper);
const report = { story: 'TM-001 AC-05/AC-06', criado_em: new Date().toISOString(), workflow_id: id, workflow_name: workflow.name, active: false, teto_reais: config.tetoReais, workflow_revisado_sha256: crypto.createHash('sha256').update(bytes).digest('hex'), copia_sha256: crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex'), inferencia_executada: false };
fs.writeFileSync(path.join(root, 'evidencias/einstein-n8n-revisado-preparacao-2026-11-21.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
