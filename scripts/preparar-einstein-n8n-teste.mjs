// TM-001 AC-05/AC-06: cópia isolada do workflow salvo, sem inferência.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'evidencias/einstein-banco-2026-11-21.json'), 'utf8'))[0];
const local = JSON.parse(fs.readFileSync(path.join(root, 'workflows/tripmaster-financeiro.n8n.json'), 'utf8'));
const differences = source.nodes.flatMap(n => {
  const other = local.nodes.find(x => x.name === n.name);
  return !other || JSON.stringify(n.parameters) !== JSON.stringify(other.parameters) ? [n.name] : [];
});
const node = source.nodes.find(n => n.name.startsWith('02 -'));
assert.ok(node);
const match = node.parameters.jsCode.match(/const config = ([\s\S]*?);\s*return/);
assert.ok(match);
const config = JSON.parse(match[1]);
assert.equal(config.tetoReais, '8000.00', 'Configuração externa alterada: revisar antes de preparar cópia.');
config.tetoReais = '4000.00';
const copy = {
  id: crypto.randomBytes(8).toString('hex'),
  name: 'TripMaster TESTES Einstein 2026-11-21',
  active: false,
  nodes: structuredClone(source.nodes),
  connections: structuredClone(source.connections),
  settings: structuredClone(source.settings),
  pinData: {},
};
copy.nodes.find(n => n.name === node.name).parameters.jsCode = node.parameters.jsCode.replace(match[1], JSON.stringify(config, null, 2));
const run = (n, state) => structuredClone(vm.runInNewContext('(function(){' + n.parameters.jsCode + '\n})()', { $input: { first: () => ({json: state}) } }, { timeout: 3000 })[0].json);
let state = run(copy.nodes.find(n => n.name.startsWith('02 -')), {});
state = run(copy.nodes.find(n => n.name.startsWith('03 -')), state);
assert.equal(state.orcamentoCalculado.total_centavos, 418000);
assert.equal(state.orcamentoCalculado.teto_centavos, 400000);
assert.equal(state.orcamentoCalculado.saldo_centavos, -18000);
assert.equal(state.orcamentoCalculado.dentro_orcamento, false);
const output = path.join(root, 'evidencias/einstein-n8n-teste-2026-11-21.json');
assert.ok(!fs.existsSync(output), 'Cópia já existe; não gerar/importar duplicata.');
fs.writeFileSync(output, JSON.stringify(copy, null, 2) + '\n');
const report = { story: 'TM-001 AC-05/AC-06', criado_em: new Date().toISOString(), original_id: source.id, copia_id: copy.id, copia_nome: copy.name, active: false, diferencas_parametros_banco_vs_local: differences, conexoes_iguais: JSON.stringify(source.connections) === JSON.stringify(local.connections), calculo: state.orcamentoCalculado, inferencia_executada: false };
fs.writeFileSync(path.join(root, 'evidencias/einstein-n8n-preparacao-2026-11-21.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
