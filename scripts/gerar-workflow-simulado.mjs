import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { annotateAgentNotes } from './anotacoes-agentes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'workflows', 'tripmaster-ai.n8n.json');
const outputPath = path.join(root, 'workflows', 'tripmaster-simulado.n8n.json');
const workflow = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));

const itinerary = Array.from({ length: 5 }, (_, index) => ({
  dia: index + 1,
  atividade: `Passeio cultural didatico ${index + 1}`,
}));

// Casos didáticos fixos já usados pela validação técnica do projeto.
// Cada resposta conserva o formato da API de chat, mas nenhum modelo é chamado.
const answers = {
  'Perfil - LLM': { origem: 'Recife', destino_desejado: 'Joao Pessoa', periodo: '10 a 14/07/2027', dias: 5, noites: 4, adultos: 2, criancas: 1, quartos: 1, orcamento_centavos: 800000, preferencias: ['carro proprio'], pendencias: [], premissas: [] },
  'Orquestrador planeja - LLM': { objetivo: 'Viagem familiar.', instrucoes: Object.fromEntries(['destinos', 'transporte', 'hospedagem', 'experiencias', 'financeiro', 'apresentacao'].map(role => [role, 'Preservar perfil e estimativas.'])), restricoes: ['Sem reservas.'] },
  'Destinos - LLM': { destino_escolhido: 'Joao Pessoa', justificativa: 'Destino solicitado.', alternativa: 'Rever somente com consentimento.', alertas: [] },
  'Transporte - LLM': { resumo: 'Carro proprio.', itens: [{ descricao: 'Ida volta e deslocamentos do grupo', valor_unitario_centavos: 35000, quantidade: 1 }], alertas: [] },
  'Hospedagem - LLM': { resumo: 'Quarto familiar.', itens: [{ descricao: 'Diaria quarto familiar', valor_unitario_centavos: 45000, quantidade: 4 }], alertas: [] },
  'Experiencias - LLM': { resumo: 'Praias e cultura.', itens: [{ categoria: 'passeio', descricao: 'Passeio por pessoa', valor_unitario_centavos: 15000, quantidade: 3 }, { categoria: 'alimentacao', descricao: 'Alimentacao pessoa/dia', valor_unitario_centavos: 8000, quantidade: 15 }], roteiro: itinerary, alertas: [] },
  'Financeiro - LLM': { alternativa_id: 'revisao_humana' },
  'Orquestrador revisa - LLM': { parecer: 'coerente', conflitos: [], orientacao_apresentacao: 'Mostrar estimativas.' },
  'Apresentacao - LLM': { ordem_id: 'grupo_primeiro' },
};

const expected = new Set(['Verificar LM Studio', ...Object.keys(answers)]);
let replaced = 0;
for (const node of workflow.nodes) {
  if (!expected.has(node.name)) continue;
  if (node.type !== 'n8n-nodes-base.httpRequest') throw new Error(`No inesperado: ${node.name}`);
  const payload = node.name === 'Verificar LM Studio'
    ? null
    : { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(answers[node.name]) } }], usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 } };
  node.type = 'n8n-nodes-base.code';
  node.typeVersion = 2;
  node.parameters = {
    mode: 'runOnceForAllItems',
    jsCode: node.name === 'Verificar LM Studio'
      ? "// SIMULACAO: confirma apenas o ID configurado; nao consulta o LM Studio.\nreturn [{json: {data: [{id: $('Configurar viagem').first().json.config.modelo}]}}];"
      : `// SIMULACAO: resposta didatica fixa. O prompt preparado antes deste no nao e enviado a modelo.\nreturn [{json: ${JSON.stringify(payload)}}];`,
  };
  node.notesInFlow = true;
  node.notes = 'SIMULADO: resposta fixa local. Nenhuma chamada ao LM Studio ou inferencia.';
  replaced++;
}
if (replaced !== expected.size) throw new Error(`Esperados ${expected.size} nos substituidos; encontrei ${replaced}.`);

for (const name of ['Proposta final e evidencias', 'Pendencias do pedido']) {
  const node = workflow.nodes.find(item => item.name === name);
  if (!node?.parameters?.jsCode) throw new Error(`No de saida ausente: ${name}`);
  const original = node.parameters.jsCode;
  node.parameters.jsCode = `const itens = (function(){\n${original}\n})();\nfor (const item of itens) {\n  item.json.modo_execucao = 'SIMULADO_SEM_IA';\n  item.json.aviso_simulacao = 'Respostas didaticas fixas. Nao houve inferencia de modelo nem pesquisa de precos.';\n  if (item.json.metadados) {\n    item.json.metadados.etapas_simuladas = item.json.metadados.chamadas_llm;\n    item.json.metadados.chamadas_llm = 0;\n    item.json.metadados.modelo = 'nao utilizado';\n    item.json.metadados.origem_custos = 'fixtures didaticas fixas; nao verificados';\n  }\n  if ('chamadas_llm' in item.json) { item.json.etapas_simuladas = item.json.chamadas_llm; item.json.chamadas_llm = 0; }\n}\nreturn itens;`;
}

workflow.name = 'TripMaster AI - DEMONSTRACAO SIMULADA (sem IA)';
workflow.active = false;
workflow.settings = { ...workflow.settings, executionOrder: 'v1' };
const note = workflow.nodes.find(item => item.type === 'n8n-nodes-base.stickyNote');
if (note) {
  note.parameters.content = '## DEMONSTRACAO SIMULADA - SEM MODELO\nExecute manualmente para conferir a passagem pelos oito papeis, nove respostas fixas, validacoes e conta em centavos. Nenhum no chama LM Studio, API externa ou modelo.\n\nAbra **Proposta final e evidencias**: modo_execucao = SIMULADO_SEM_IA. As respostas nao avaliam o briefing digitado; use o caso didatico padrao Recife -> Joao Pessoa. Custos sao estimativas inventadas para exercicio, sem cotacao, compra ou reserva.\n\nEste arquivo e uma copia de demonstracao. O workflow de producao permanece separado.';
  note.parameters.width = 580;
}

annotateAgentNotes(workflow, { simulated: true });
fs.writeFileSync(outputPath, JSON.stringify(workflow, null, 2) + '\n');
console.log(outputPath);
