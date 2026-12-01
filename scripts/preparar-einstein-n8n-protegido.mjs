// TM-001 AC-04–AC-06. Nova cópia protegida, sem sobrescrever demonstrações anteriores.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'evidencias/einstein-n8n-protegido-2026-11-23.json');
assert.ok(!fs.existsSync(output), 'Cópia protegida já existe; reutilize sem gerar duplicata.');
const bytes = fs.readFileSync(path.join(root, 'workflows/tripmaster-financeiro.n8n.json'));
const workflow = JSON.parse(bytes);
assert.ok(workflow.nodes.some(n => n.parameters?.jsCode?.includes('einstein-selecao-v1')));
const configNode = workflow.nodes.find(n => n.name.startsWith('02 -'));
const match = configNode.parameters.jsCode.match(/const config = ([\s\S]*?);\s*return/);
const config = JSON.parse(match[1]); config.tetoReais = '4000.00';
configNode.parameters.jsCode = configNode.parameters.jsCode.replace(match[1], JSON.stringify(config, null, 2));
workflow.id = crypto.randomBytes(8).toString('hex');
workflow.name = 'TripMaster TESTES Einstein PROTEGIDO 2026-11-23';
workflow.active = false;
fs.writeFileSync(output, JSON.stringify(workflow, null, 2) + '\n');
const helper = fs.readFileSync(path.join(root, 'scripts/executar-einstein-n8n-revisado.mjs'), 'utf8')
  .replaceAll('einstein-n8n-revisado-2026-11-21.json', 'einstein-n8n-protegido-2026-11-23.json')
  .replaceAll('f8866fc3f68d7d1b', workflow.id)
  .replaceAll('executar-einstein-n8n-revisado.mjs', 'executar-einstein-n8n-protegido.mjs')
  .replaceAll('einstein-n8n-revisado-execucao-', 'einstein-n8n-protegido-execucao-')
  .replace("'financeiro', 'status'", "'financeiro', 'financeiro_selecao', 'financeiro_protecao', 'protecao', 'status'");
assert.ok(helper.includes("'protecao'"));
fs.writeFileSync(path.join(root, 'scripts/executar-einstein-n8n-protegido.mjs'), helper);
const report = { story: 'TM-001 AC-04/AC-05/AC-06', criado_em: new Date().toISOString(), workflow_id: workflow.id, workflow_name: workflow.name, active: false, teto_reais: config.tetoReais, workflow_sha256: crypto.createHash('sha256').update(bytes).digest('hex'), copia_sha256: crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex'), contrato: 'einstein-selecao-v1', inferencia_executada: false };
fs.writeFileSync(path.join(root, 'evidencias/einstein-n8n-protegido-preparacao-2026-11-23.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
