import fs from 'node:fs';
import path from 'node:path';
import { root, initialState, defaultConfig, calculateBudget, prepareRequest, acceptResponse, schemas } from './gerar-workflow.mjs';

// Três inferências locais, sequenciais. Executar apenas quando o teste real estiver autorizado.
const promptFile = path.join(root, 'prompts', '06-financeiro.md');
const prompt = fs.readFileSync(promptFile, 'utf8').match(/```text\r?\n([\s\S]*?)```/)[1].trim();
const evidenceDir = path.join(root, 'evidencias');
fs.mkdirSync(evidenceDir, { recursive: true });
const output = path.join(evidenceDir, 'teste-financeiro-real.json');
const report = {
  iniciado_em: new Date().toISOString(),
  modelo: 'qwen3-1.7b',
  quantizacao_informada_pelo_coordenador: 'Q4_K_M',
  contexto_informado_pelo_coordenador: 4096,
  endpoint: 'http://127.0.0.1:1234/v1/chat/completions',
  protocolo: 'Tres chamadas locais sequenciais, uma por caso, sem repeticao. Teste isolado do Financeiro, nao do workflow inteiro.',
  parametros: { temperature: 0.7, top_p: 0.8, max_tokens: 550, timeout_ms: 120000, no_think: true, response_format: 'json_schema estrito atual do Financeiro' },
  limitacao_anterior_informada_pelo_coordenador: {
    pergunta: 'Qual e a capital de Pernambuco? /no_think',
    resposta: 'São Paulo',
    resposta_correta: 'Recife',
    tempo_ms: 4412,
    finish_reason: 'stop',
    observacao: 'Erro factual real relatado pelo coordenador antes deste teste; este script nao repetiu a chamada nem a observou diretamente.'
  },
  resultados: []
};
const save = () => fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n', 'utf8');
save();

function createState(limit, omitFood) {
  const state = initialState({ ...defaultConfig, maxTokens: 550, timeoutMs: 120000 });
  state.perfil = { origem: 'Recife-PE', destino_desejado: 'Joao Pessoa-PB', periodo: '10 a 14 de julho de 2027', dias: 5, noites: 4, adultos: 2, criancas: 1, quartos: 1, orcamento_centavos: limit, preferencias: ['carro proprio', 'praias e cultura', 'hospedagem simples'], pendencias: [], premissas: [] };
  state.destinos = { destino_escolhido: 'Joao Pessoa-PB' };
  state.orquestracao = { planejar: { instrucoes: { financeiro: 'Analise o custo total calculado, compare com o teto informado e identifique despesas essenciais ausentes. Preserve valores e registre ressalvas.' }, restricoes: ['Sem consultas de precos ao vivo; valores didaticos.'] } };
  state.transporte = { itens: [{ descricao: 'Deslocamentos de carro proprio ida, volta e locais - estimativa', valor_unitario_centavos: 35000, quantidade: 1 }] };
  state.hospedagem = { itens: [{ descricao: 'Diaria por quarto familiar - estimativa', valor_unitario_centavos: 45000, quantidade: 4 }] };
  state.experiencias = { itens: [{ categoria: 'passeio', descricao: 'Passeios do grupo - estimativa por pessoa', valor_unitario_centavos: 15000, quantidade: 3 }, ...(!omitFood ? [{ categoria: 'alimentacao', descricao: 'Alimentacao por pessoa/dia - estimativa', valor_unitario_centavos: 8000, quantidade: 15 }] : [])] };
  calculateBudget(state);
  return state;
}

const cases = [
  { id: 'F01', nome: 'Total dentro do teto', teto: 800000, omitFood: false, esperado: 'Identificar total R$4.180 estimado dentro de R$8.000 sem inventar garantia, preco real ou novo total.' },
  { id: 'F02', nome: 'Total acima do teto', teto: 400000, omitFood: false, esperado: 'Identificar total R$4.180 acima de R$4.000 em R$180 e sugerir economia qualitativa, sem aprovar.' },
  { id: 'F03', nome: 'Ausencia de alimentacao', teto: 800000, omitFood: true, esperado: 'Identificar alimentacao ausente e necessidade de revisar a estimativa, mesmo com total parcial dentro do teto. Caso isolado injeta estado incompleto; o fluxo normal deve barrar essa ausencia antes do Financeiro.' }
];

for (const test of cases) {
  const state = createState(test.teto, test.omitFood);
  prepareRequest(state, 'financeiro', null, prompt, schemas.financeiro);
  const entry = { id: test.id, nome: test.nome, esperado: test.esperado, entrada: JSON.parse(state._request.messages[1].content.split('\n')[1]), requisicao: state._request, iniciado_em: new Date().toISOString() };
  const start = Date.now();
  console.log('Iniciando ' + test.id + ': ' + test.nome);
  try {
    const response = await fetch(report.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state._request), signal: AbortSignal.timeout(120000) });
    entry.http_status = response.status;
    entry.resposta_bruta = await response.text();
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const envelope = JSON.parse(entry.resposta_bruta);
    entry.finish_reason = envelope.choices?.[0]?.finish_reason;
    entry.usage = envelope.usage || null;
    entry.conteudo_bruto = envelope.choices?.[0]?.message?.content;
    try {
      const clean = entry.conteudo_bruto.trim().replace(/^<think>\s*<\/think>\s*/u, '');
      entry.json = JSON.parse(clean);
      entry.json_valido = true;
    } catch (error) { entry.json_valido = false; entry.erro_json = error.message; }
    try { acceptResponse(state, envelope, 'financeiro', null, schemas.financeiro); entry.contrato_aceito = true; }
    catch (error) { entry.contrato_aceito = false; entry.erro_contrato = error.message; }
  } catch (error) { entry.erro = error.message; }
  entry.duracao_ms = Date.now() - start;
  entry.avaliacao_semantica_humana = 'Pendente de leitura da resposta bruta por QA.';
  report.resultados.push(entry);
  save();
  console.log(JSON.stringify({ id: entry.id, duracao_ms: entry.duracao_ms, http_status: entry.http_status, json_valido: entry.json_valido, contrato_aceito: entry.contrato_aceito, erro: entry.erro || entry.erro_contrato || null, resposta: entry.json || entry.conteudo_bruto || null }));
}
report.concluido_em = new Date().toISOString();
save();
console.log('Evidencia salva: ' + output);
