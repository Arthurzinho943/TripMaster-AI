import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { generateWorkflow } from './gerar-workflow.mjs';
import { createTripMasterServer } from '../mockups/servidor-tripmaster.mjs';

const html = await readFile(new URL('../mockups/chat-tripmaster.html', import.meta.url), 'utf8');
const clientScript = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(clientScript, 'Script da interface ausente.');
new vm.Script(clientScript, { filename: 'chat-tripmaster.html inline script' });
for (const marker of ['id="chatForm"', "fetch('/api/proposta'", 'id="resultDetails"', 'textContent = result.proposta_markdown']) assert.ok(html.includes(marker), `Interface sem requisito: ${marker}`);

function checkGraph(workflow) {
  const names = new Set(workflow.nodes.map(node => node.name));
  for (const [source, outputs] of Object.entries(workflow.connections)) {
    assert.ok(names.has(source), `Origem de conexao ausente: ${source}`);
    for (const port of outputs.main || []) for (const edge of port) assert.ok(names.has(edge.node), `Destino de conexao ausente: ${edge.node}`);
  }
  assert.equal(workflow.nodes.filter(node => node.type === 'n8n-nodes-base.httpRequest' && node.parameters.method === 'POST').length, 9);
}

const manual = generateWorkflow();
assert.equal(manual.nodes[0].type, 'n8n-nodes-base.manualTrigger');
checkGraph(manual);

const webhook = generateWorkflow({ webhook: true });
const trigger = webhook.nodes[0];
assert.equal(trigger.type, 'n8n-nodes-base.webhook');
assert.equal(trigger.parameters.httpMethod, 'POST');
assert.equal(trigger.parameters.path, 'tripmaster-proposta');
assert.equal(trigger.parameters.responseMode, 'lastNode');
assert.equal(trigger.parameters.options.responseData, 'firstEntryJson');
checkGraph(webhook);
const configNode = webhook.nodes.find(node => node.name === 'Configurar viagem');
assert.ok(configNode.parameters.jsCode.includes('incoming?.body ?? incoming'));
const configResult = vm.runInNewContext(`(function(){${configNode.parameters.jsCode}\n})()`, {
  $input: { first: () => ({ json: { body: { briefing: 'Pedido ficticio: Recife para Olinda em dezembro, 2 adultos, 3 dias, 2 noites e orcamento de R$ 2.000.' } } }) },
}, { timeout: 1000 });
assert.match(configResult[0].json.pedido, /Recife para Olinda/);
assert.throws(() => vm.runInNewContext(`(function(){${configNode.parameters.jsCode}\n})()`, {
  $input: { first: () => ({ json: { body: {} } }) },
}, { timeout: 1000 }), /campo briefing/);

let forwarded = null;
const app = createTripMasterServer({
  webhookUrl: 'http://127.0.0.1:5678/webhook-test/tripmaster-proposta',
  fetchImpl: async (url, options) => {
    forwarded = { url, options, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({ status: 'dados_incompletos', pendencias: ['Informar periodo.'] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  },
});
await new Promise((resolve, reject) => { app.once('error', reject); app.listen(0, '127.0.0.1', resolve); });
try {
  const port = app.address().port;
  const origin = `http://127.0.0.1:${port}`;
  const response = await fetch(`${origin}/api/proposta`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ briefing: 'Pedido ficticio de viagem.' }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'dados_incompletos');
  assert.equal(forwarded.url, 'http://127.0.0.1:5678/webhook-test/tripmaster-proposta');
  assert.deepEqual(forwarded.body, { briefing: 'Pedido ficticio de viagem.' });

  const invalidOrigin = await fetch(`${origin}/api/proposta`, {
    method: 'POST', headers: { Origin: 'http://example.test', 'Content-Type': 'application/json' },
    body: JSON.stringify({ briefing: 'nao encaminhar' }),
  });
  assert.equal(invalidOrigin.status, 403);
  assert.equal(forwarded.body.briefing, 'Pedido ficticio de viagem.');
  assert.throws(() => createTripMasterServer({ webhookUrl: 'https://example.com/webhook/tripmaster-proposta' }), /webhook deve apontar para localhost/);
} finally {
  await new Promise(resolve => app.close(resolve));
}

console.log('Verificacoes passaram: script HTML parseia, interface envia e apresenta resultado, fluxo manual preservado, Webhook POST, briefing, resposta final, proxy local, origem restrita e endpoint local. Nenhuma chamada a LM Studio ou n8n real foi feita.');
