// TM-001 AC-03/04/05/06: auditoria independente dos Code nodes exportados.
// Respostas fixas/adversariais; nenhuma rede, modelo ou motor n8n executado.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = fs.readFileSync(path.join(root, 'workflows/tripmaster-ai.n8n.json'), 'utf8');
const workflow = JSON.parse(raw);
const clone = value => JSON.parse(JSON.stringify(value));
const checks = [];
function test(nome, fn) { try { fn(); checks.push({ nome, status: 'PASS' }); } catch (error) { checks.push({ nome, status: 'FAIL', erro: error.message }); } }
const roteiro = [1, 2, 3].map(dia => ({ dia, atividade: 'Manhã: caminhada; tarde: museu; noite: descanso. Dia ' + dia }));
const fixtures = {
  Perfil: { origem: 'Recife', destino_desejado: null, periodo: '10 a 12 de dezembro de 2026', dias: 3, noites: 2, adultos: 2, criancas: 0, quartos: 1, orcamento_centavos: 200000, preferencias: ['museus'], pendencias: [], premissas: ['Estimativas.'] },
  'Orquestrador planeja': { objetivo: 'Viagem cultural', instrucoes: Object.fromEntries(['destinos', 'transporte', 'hospedagem', 'experiencias', 'financeiro', 'apresentacao'].map(role => [role, 'Preservar orçamento e dias.'])), restricoes: ['Sem atividades noturnas.'] },
  Destinos: { destino_escolhido: 'Olinda', justificativa: 'Sugestão cultural.', alternativa: 'Recife', alertas: ['Conferir funcionamento dos museus.'] },
  Transporte: { resumo: 'Transporte terrestre estimado.', itens: [{ descricao: 'Deslocamento do grupo', valor_unitario_centavos: 10000, quantidade: 1 }], alertas: ['Transporte: disponibilidade não verificada.'] },
  Hospedagem: { resumo: 'Quarto duplo estimado.', itens: [{ descricao: 'Quarto por noite', valor_unitario_centavos: 20000, quantidade: 2 }], alertas: [] },
  Experiencias: { resumo: 'Programa cultural.', itens: [{ categoria: 'alimentacao', descricao: 'Alimentação por pessoa/dia', valor_unitario_centavos: 5000, quantidade: 6 }, { categoria: 'passeio', descricao: 'Museu por pessoa', valor_unitario_centavos: 2000, quantidade: 2 }], roteiro, alertas: ['Horários dos museus pendentes.'] },
  Financeiro: { alternativa_id: 'revisao_humana' },
  'Orquestrador revisa': { parecer: 'coerente', conflitos: [], orientacao_apresentacao: 'Preservar ressalvas.' },
  Apresentacao: { ordem_id: 'grupo_primeiro' },
};
const stages = Object.keys(fixtures);
function run({ mutate = () => {}, inspect = () => {}, mutateResponse = () => {} } = {}) {
  const cache = {};
  function code(name, input) {
    const node = workflow.nodes.find(node => node.name === name);
    assert.ok(node?.parameters.jsCode, 'Nó ausente: ' + name);
    const result = vm.runInNewContext('(function(){' + node.parameters.jsCode + '\n})()', {
      $input: { first: () => ({ json: clone(input ?? {}) }) },
      $: label => ({ first: () => ({ json: clone(cache[label]) }) }),
    }, { timeout: 1500 });
    cache[name] = clone(result[0].json);
    return cache[name];
  }
  let state = code('Configurar viagem');
  state = code('Validar modelo', { data: [{ id: state.config.modelo }] });
  for (const stage of stages) {
    if (stage === 'Financeiro') state = code('Calcular custos em centavos', state);
    state = code('Preparar ' + stage, state);
    inspect(stage, clone(state));
    const value = clone(fixtures[stage]);
    mutate(stage, value);
    const response = { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(value) } }] };
    mutateResponse(stage, response);
    state = code('Validar ' + stage, response);
    if (stage === 'Perfil' && !state.perfilCompleto) return code('Pendencias do pedido', state);
  }
  return code('Proposta final e evidencias', state);
}

test('Caminho completo calcula 84000 + 8400 centavos sem inventar saldo', () => {
  const result = run();
  assert.equal(result.custos.total_centavos, 92400);
  assert.equal(result.custos.saldo_centavos, 107600);
  assert.equal(result.metadados.chamadas_llm, 9);
  assert.equal(result.status, 'dentro_do_orcamento_estimado');
});
test('Perfil espaços em origem/período para após uma chamada', () => {
  for (const campo of ['origem', 'periodo']) {
    const result = run({ mutate(stage, value) { if (stage === 'Perfil') value[campo] = ' \t\n '; } });
    assert.equal(result.status, 'dados_incompletos');
    assert.equal(result.chamadas_llm, 1);
    assert.equal(result.perfil[campo], null);
    assert.ok(result.pendencias.some(item => item.includes(campo)));
  }
});
test('Destino ausente permite recomendação e preserva destino recomendado na saída', () => {
  const result = run();
  assert.equal(result.perfil.destino_desejado, null);
  assert.match(JSON.stringify(result.dados_proposta), /Olinda/);
});
test('Financeiro rejeita narrativa antiga e campos adicionais', () => {
  for (const extra of [{ analise: 'Saldo zero; hotel superior garantido.' }, { alternativa_id: 'desconto_garantido' }]) {
    assert.throws(() => run({ mutate(stage, value) { if (stage === 'Financeiro') Object.assign(value, extra); } }));
  }
});
test('Financeiro não aceita IDs herdados do protótipo', () => {
  for (const alternativa_id of ['__proto__', 'constructor', 'toString']) assert.throws(() => run({ mutate(stage, value) { if (stage === 'Financeiro') value.alternativa_id = alternativa_id; } }));
});
test('Apresentação rejeita preços e garantias por campos extras e ordem inválida', () => {
  for (const extra of [{ titulo: 'Preço garantido de um real' }, { resumo: 'Tudo reservado por R$ 1,00' }, { ordem_id: 'reserva_confirmada' }, { ordem_id: '__proto__' }]) {
    assert.throws(() => run({ mutate(stage, value) { if (stage === 'Apresentacao') Object.assign(value, extra); } }));
  }
});
test('Prosa não verificada dos especialistas não é promovida ao título/resumo factual', () => {
  const text = 'Garantido e reservado por apenas um real.';
  const result = run({ mutate(stage, value) { if (stage === 'Transporte') value.resumo = text; } });
  assert.ok(!result.proposta.titulo.includes(text));
  assert.ok(!result.proposta.resumo.includes(text));
  assert.match(JSON.stringify(result.dados_proposta), /Garantido e reservado/);
});
test('Revisão recebe plano completo e restrição definida antes', () => {
  run({ inspect(stage, state) { if (stage === 'Orquestrador revisa') {
    const message = state._request.messages.find(item => item.role === 'user').content;
    assert.match(message, /Viagem cultural/);
    assert.match(message, /Sem atividades noturnas/);
    assert.match(message, /Preservar orçamento e dias/);
  } } });
});
test('Roteiro deve cobrir todos os dias sem repetição', () => {
  for (const alter of [value => value.roteiro.pop(), value => value.roteiro[2].dia = 1]) {
    assert.throws(() => run({ mutate(stage, value) { if (stage === 'Experiencias') alter(value); } }), /Roteiro/);
  }
});
test('Roteiro original e alertas não são descartados pela composição', () => {
  const result = run();
  assert.deepEqual(result.proposta.roteiro, roteiro);
  for (const message of ['Conferir funcionamento dos museus.', 'Transporte: disponibilidade não verificada.', 'Horários dos museus pendentes.']) assert.ok(result.pendencias.some(value => value.includes(message)));
});
test('Revisão negativa prevalece sobre ordem editorial', () => {
  const result = run({ mutate(stage, value) { if (stage === 'Orquestrador revisa') { value.parecer = 'revisar'; value.conflitos = ['Horários incompatíveis.']; } } });
  assert.equal(result.status, 'revisao_necessaria');
  assert.ok(result.pendencias.includes('Horários incompatíveis.'));
  assert.match(result.proposta.titulo, /revisão necessária/);
});
test('Excesso de um centavo prevalece mesmo com revisão favorável', () => {
  const result = run({ mutate(stage, value) { if (stage === 'Perfil') value.orcamento_centavos = 92399; } });
  assert.equal(result.status, 'fora_do_orcamento');
  assert.equal(result.custos.excedente_centavos, 1);
  assert.match(result.proposta.titulo, /acima do teto/);
});
test('Uma sobra de um centavo é preservada em análise e alertas', () => {
  const result = run({ mutate(stage, value) { if (stage === 'Perfil') value.orcamento_centavos = 92401; } });
  assert.equal(result.custos.saldo_centavos, 1);
  assert.ok(result.pendencias.some(value => /Saldo estimado R\$\s*0,01/.test(value)));
});
test('JSON inválido e truncamento dos seletores não geram sucesso', () => {
  for (const stageTarget of ['Financeiro', 'Apresentacao']) {
    assert.throws(() => run({ mutateResponse(stage, response) { if (stage === stageTarget) response.choices[0].message.content = '{'; } }), /JSON invalido/);
    assert.throws(() => run({ mutateResponse(stage, response) { if (stage === stageTarget) response.choices[0].finish_reason = 'length'; } }), /truncada/);
  }
});
test('Grafo tem nove POST locais e não possui retry automático', () => {
  const nodes = workflow.nodes.filter(node => node.type === 'n8n-nodes-base.httpRequest' && node.parameters.method === 'POST');
  assert.equal(nodes.length, 9);
  assert.equal(workflow.active, false);
  for (const node of nodes) { assert.equal(node.retryOnFail, false); assert.match(node.parameters.url, /config\.baseUrl/); }
});

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const report = { criado_em: new Date().toISOString(), story: 'TM-001 AC-03/04/05/06', escopo: 'Code nodes serializados executados em VM com respostas fixas/adversariais; não é motor n8n nem inferência', workflow_sha256: crypto.createHash('sha256').update(raw).digest('hex'), total: checks.length, passou: checks.filter(check => check.status === 'PASS').length, falhou: checks.filter(check => check.status === 'FAIL').length, checks };
const output = path.join(root, 'evidencias', 'integracao-qa-' + stamp + '.json');
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ...report, checks: checks.filter(check => check.status !== 'PASS'), evidencia: output }, null, 2));
if (report.falhou) process.exitCode = 1;
