// TM-001 / AC-05 e AC-06. Testes reais autorizados por Arthur em 17/11/2026.
// Usa os Code nodes do JSON exportado, sem alterar o workflow salvo no n8n.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workflowArg = process.argv.includes('--workflow') ? process.argv[process.argv.indexOf('--workflow') + 1] : 'workflows/tripmaster-financeiro.n8n.json';
assert.ok(workflowArg && !workflowArg.startsWith('--'), 'Informe o caminho após --workflow');
const workflowPath = path.resolve(root, workflowArg);
const workflowBytes = fs.readFileSync(workflowPath);
const workflow = JSON.parse(workflowBytes);
const protegido = workflow.nodes.some(n => n.parameters?.jsCode?.includes('einstein-selecao-v1'));
const node = prefix => workflow.nodes.find(n => n.name.startsWith(prefix));
const original = node('02 -').parameters.jsCode;
const configMatch = original.match(/const config = ([\s\S]*?);\s*return/);
assert.ok(configMatch, 'Configuração do nó 02 não localizada');
const base = JSON.parse(configMatch[1]);
const clone = x => JSON.parse(JSON.stringify(x));
const cases = [
  { id: 'E01', nome: 'Dentro do teto', teto: '8000.00', subtotal: 380000, reserva: 38000, total: 418000 },
  { id: 'E02', nome: 'Acima do teto', teto: '4000.00', subtotal: 380000, reserva: 38000, total: 418000 },
  { id: 'E03', nome: 'Exatamente no teto', teto: '4180.00', subtotal: 380000, reserva: 38000, total: 418000 },
  { id: 'E04', nome: 'Excesso de um centavo', teto: '4179.99', subtotal: 380000, reserva: 38000, total: 418000 },
  { id: 'E05', nome: 'Saldo de um centavo', teto: '4180.01', subtotal: 380000, reserva: 38000, total: 418000 },
  { id: 'E06', nome: 'Preços decimais e quantidades', teto: '500.00', precos: ['19.99', '123.45', '0.29', '12.34'], quantidades: [3, 2, 3, 9], subtotal: 41880, reserva: 4188, total: 46068 },
  { id: 'E07', nome: 'Sem reserva, exatamente no teto', teto: '3800.00', percentual: 0, subtotal: 380000, reserva: 0, total: 380000 },
  { id: 'E08', nome: 'Reserva de trinta por cento', teto: '5000.00', percentual: 30, subtotal: 380000, reserva: 114000, total: 494000 },
  { id: 'E09', nome: 'Valores altos e reserva arredondada', teto: '50000.00', precos: ['12345.67', '2345.67', '567.89', '123.45'], quantidades: [1, 10, 6, 60], subtotal: 4661671, reserva: 466168, total: 5127839 },
  { id: 'E10', nome: 'Valores pequenos em centavos', teto: '2.00', precos: ['0.29', '1.11', '0.01', '0.10'], quantidades: [1, 1, 3, 3], subtotal: 173, reserva: 18, total: 191 },
];
function run(code, state, previous = {}) {
  const sandbox = { $input: { first: () => ({ json: state }) }, $: name => ({ first: () => ({ json: previous[name] }) }), console };
  const result = vm.runInNewContext('(function(){' + code + '\n})()', sandbox, { timeout: 3000 });
  return clone(result[0].json);
}
function prepare(test) {
  const config = clone(base);
  config.tetoReais = test.teto;
  config.reservaPercentual = test.percentual ?? base.reservaPercentual;
  const items = [config.transporte[0], config.hospedagem[0], config.experiencias[0], config.experiencias[1]];
  if (test.precos) items.forEach((item, i) => { item.valorReais = test.precos[i]; item.quantidade = test.quantidades[i]; });
  const code = original.replace(configMatch[1], JSON.stringify(config));
  let state = run(code, {});
  state = run(node('03 -').parameters.jsCode, state);
  const b = state.orcamentoCalculado;
  assert.equal(b.subtotal_centavos, test.subtotal, test.id + ' subtotal');
  assert.equal(b.reserva_centavos, test.reserva, test.id + ' reserva');
  assert.equal(b.total_centavos, test.total, test.id + ' total');
  const limit = Math.round(Number(test.teto) * 100);
  assert.equal(b.teto_centavos, limit);
  assert.equal(b.dentro_orcamento, test.total <= limit);
  assert.equal(b.saldo_centavos, limit - test.total);
  state = run(node('04 -').parameters.jsCode, state);
  assert.equal(state._request.model, 'qwen3-1.7b');
  return { config, state };
}
const prepared = cases.map(test => ({ test, ...prepare(test) }));
const from = process.argv.includes('--de') ? process.argv[process.argv.indexOf('--de') + 1] : 'E01';
const timeoutMs = process.argv.includes('--timeout') ? Number(process.argv[process.argv.indexOf('--timeout') + 1]) : 180000;
assert.ok(cases.some(test => test.id === from), 'Caso inicial inválido');
assert.ok(Number.isInteger(timeoutMs) && timeoutMs >= 180000 && timeoutMs <= 600000, 'Timeout fora do limite autorizado');
const idsArgument = process.argv.includes('--casos') ? process.argv[process.argv.indexOf('--casos') + 1] : null;
assert.ok(!process.argv.includes('--casos') || (idsArgument && !idsArgument.startsWith('--')), 'Informe IDs após --casos');
assert.ok(!(idsArgument && process.argv.includes('--de')), 'Use --casos ou --de, não ambos');
const ids = idsArgument?.split(',');
if (ids) {
  assert.equal(new Set(ids).size, ids.length, 'Casos duplicados');
  assert.ok(ids.every(id => cases.some(test => test.id === id)), 'Caso selecionado inválido');
}
const selected = ids ? ids.map(id => prepared.find(item => item.test.id === id)) : prepared.slice(cases.findIndex(test => test.id === from));
console.log('Pré-validação: 10/10 oráculos independentes de custo passaram. Nenhuma inferência nesta fase.');
console.log('Casos selecionados: ' + selected.map(item => item.test.id).join(', ') + '; workflow: ' + path.relative(root, workflowPath));
if (!process.argv.includes('--executar')) {
  console.log('Inferência real exige --executar; preserve --casos/--workflow para a seleção planejada.');
  process.exit(0);
}
const endpoint = 'http://127.0.0.1:1234/v1/chat/completions';
const models = await fetch('http://127.0.0.1:1234/v1/models', { signal: AbortSignal.timeout(5000) });
assert.ok(models.ok, 'Servidor LM Studio indisponível');
const modelList = await models.json();
assert.ok(modelList.data?.some(m => m.id === base.modelo), 'Modelo configurado não listado');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const out = path.join(root, 'evidencias', 'einstein-10-' + stamp + '.json');
const report = { story: 'TM-001 AC-04/AC-05/AC-06', iniciado_em: new Date().toISOString(), modo: 'Code nodes exatos do JSON exportado + LM Studio real; não são execuções do motor/editor n8n', contrato_interno: protegido ? 'einstein-selecao-v1: IA escolhe ID; código renderiza fatos/alertas/catálogo' : 'legado: prosa livre', workflow: path.relative(root, workflowPath), workflow_sha256: crypto.createHash('sha256').update(workflowBytes).digest('hex'), endpoint, modelo: base.modelo, caso_inicial: selected[0].test.id, casos_selecionados: selected.map(item => item.test.id), maximo_chamadas: selected.length, timeout_diagnostico_ms: timeoutMs, timeout_workflow_ms: 180000, sem_retry: true, resultados: [] };
const save = () => fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
save();
console.log('EVIDÊNCIA: ' + out);
for (const item of selected) {
  const { test, state, config } = item;
  const entry = { id: test.id, caso: test.nome, esperado: test, config, entrada_modelo: state._request, custos_calculados: state.orcamentoCalculado, iniciado_em: new Date().toISOString(), avaliacao_semantica: 'Pendente de revisão humana' };
  report.resultados.push(entry);
  save();
  console.log('INICIANDO ' + test.id + ': ' + test.nome);
  const start = Date.now();
  try {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state._request), signal: AbortSignal.timeout(timeoutMs) });
    entry.http_status = response.status;
    entry.resposta_bruta = await response.text();
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const envelope = JSON.parse(entry.resposta_bruta);
    entry.finish_reason = envelope.choices?.[0]?.finish_reason;
    entry.usage = envelope.usage;
    entry.conteudo = envelope.choices?.[0]?.message?.content;
    try {
      const accepted = run(node('06 -').parameters.jsCode, envelope, { [node('04 -').name]: state });
      entry.contrato_aceito = true;
      entry.saida = run(node('07 -').parameters.jsCode, accepted);
      assert.equal(entry.saida.custos_centavos.total_centavos, test.total);
      assert.equal(entry.saida.status, test.total <= entry.saida.custos_centavos.teto_centavos ? 'dentro_do_orcamento_estimado' : 'fora_do_orcamento');
      entry.calculo_status_corretos = true;
      if (protegido) {
        entry.selecao_ia = accepted.financeiro_selecao;
        entry.protecao = entry.saida.protecao;
        assert.equal(entry.saida.parecer_ia.analise, state.valores_formatados.conclusao_calculada);
        assert.equal(entry.saida.protecao.contrato, 'einstein-selecao-v1');
        assert.deepEqual(Object.keys(entry.saida.parecer_ia).sort(), ['alertas', 'analise', 'economia_sugerida']);
        entry.fatos_renderizados_conferidos = true;
      }
    } catch (error) { if (entry.contrato_aceito !== true) entry.contrato_aceito = false; entry.erro_validacao = error.message; }
  } catch (error) { entry.erro = error.message; }
  entry.duracao_ms = Date.now() - start;
  entry.excedeu_timeout_workflow = entry.duracao_ms > 180000;
  entry.concluido_em = new Date().toISOString();
  save();
  console.log(JSON.stringify({ id: entry.id, ms: entry.duracao_ms, http: entry.http_status, contrato: entry.contrato_aceito, erro: entry.erro || entry.erro_validacao, texto: entry.saida?.parecer_ia || entry.conteudo }));
  // Falha de conexão interrompe a bateria: não repetir dez erros de ambiente.
  if (entry.erro) { report.interrompido = 'Falha de ambiente/chamada; sem repetição automática'; break; }
}
report.concluido_em = new Date().toISOString();
save();
console.log('FINALIZADO: ' + out);
