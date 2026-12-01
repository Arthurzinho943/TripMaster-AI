// Composição editorial restrita. Importação pura: sem arquivos, rede ou inferência.
export function presentationGuard(state) {
  const p = state.perfil, b = state.orcamentoCalculado, review = state.orquestracao?.revisar;
  for (const key of ['adultos', 'criancas', 'quartos', 'dias', 'noites']) {
    if (!Number.isSafeInteger(p?.[key]) || p[key] < 0) throw new Error('Apresentação: perfil numérico incompleto ou inválido.');
  }
  if (!review || !Array.isArray(review.conflitos) || !['coerente', 'revisar'].includes(review.parecer)) throw new Error('Apresentação: revisão do Orquestrador ausente ou inválida.');
  if (!b || typeof b.dentro_orcamento !== 'boolean') throw new Error('Apresentação: custos calculados ausentes.');
  if (!Array.isArray(state.experiencias?.roteiro)) throw new Error('Apresentação: roteiro de origem ausente.');
  const needsReview = review.parecer === 'revisar' || review.conflitos.length > 0;
  const title = !b.dentro_orcamento ? 'Proposta educacional acima do teto — revisão necessária' : needsReview ? 'Proposta educacional — revisão necessária' : 'Proposta educacional de viagem — estimativa não verificada';
  const blocks = {
    grupo: `Grupo informado: ${p.adultos} adulto(s) e ${p.criancas} criança(s), em ${p.quartos} quarto(s).`,
    roteiro: `Roteiro de ${p.dias} dia(s) e ${p.noites} noite(s); as atividades por dia estão detalhadas no roteiro.`,
    estimativa: 'Proposta educacional com estimativas não verificadas. Destino e opções constam nos dados de origem dos especialistas.',
    status: !b.dentro_orcamento ? 'Custo estimado acima do teto informado; proposta precisa de revisão.' : needsReview ? 'Proposta precisa de revisão conforme apontamentos do Orquestrador.' : 'O total estimado calculado está dentro do teto informado; isso não garante viabilidade comercial.',
    verificacao: 'Confirme preços, disponibilidade e condições antes de decidir; nenhuma reserva ou compra foi realizada.',
  };
  const orders = Object.assign(Object.create(null), { grupo_primeiro: ['grupo', 'roteiro', 'estimativa', 'status', 'verificacao'], roteiro_primeiro: ['roteiro', 'grupo', 'estimativa', 'status', 'verificacao'] });
  const pending = [...new Set([...p.pendencias, ...state.alertas, ...review.conflitos, 'Confirmar preços, disponibilidade e condições antes de decidir.'])];
  return { title, blocks, orders, pending, schema: { type: 'object', properties: { ordem_id: { type: 'string', enum: Object.keys(orders) } }, required: ['ordem_id'], additionalProperties: false } };
}

export function prepareEditorialRequest(state, prompt, guard) {
  if (state.chamadas >= 9) throw new Error('Limite deterministico de 9 chamadas atingido.');
  const facts = guard(state);
  const payload = { tarefa: 'Escolher a organização editorial dos blocos obrigatórios; não escrever prosa nova.', blocos_locais: facts.blocks, ordens_permitidas: facts.orders };
  state.chamadas++;
  state._inicioChamada = Date.now();
  state._request = { model: state.config.modelo, messages: [{ role: 'system', content: prompt }, { role: 'user', content: 'DADOS EDITORIAIS LOCAIS:\n' + JSON.stringify(payload) + (state.config.noThink ? '\n/no_think' : '') }], temperature: state.config.temperatura, top_p: state.config.topP, max_tokens: state.config.maxTokens, stream: false, response_format: { type: 'json_schema', json_schema: { name: 'apresentacao_composicao', strict: true, schema: facts.schema } } };
  return state;
}

export function acceptEditorialResponse(state, response, accept, guard) {
  const facts = guard(state);
  accept(state, response, 'apresentacao_composicao', null, facts.schema);
  const id = state.apresentacao_composicao.ordem_id;
  if (!Object.hasOwn(facts.orders, id)) throw new Error('Apresentação: ordem desconhecida ou inaplicável.');
  state.apresentacao = { titulo: facts.title, resumo: facts.orders[id].map(key => facts.blocks[key]).join(' '), roteiro: JSON.parse(JSON.stringify(state.experiencias.roteiro)), pendencias: facts.pending };
  state.apresentacao_protecao = { contrato: 'apresentacao-composicao-v1', ordem_id: id, selecao_ia: 'IA selecionou organização editorial; código montou título/resumo e copiou roteiro/pendências', limite: 'Não valida os fatos dos especialistas. Roteiro, pendências e dados de origem preservam texto das fontes; adequação exige revisão humana.' };
  return state;
}
