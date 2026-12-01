// Notas de leitura no canvas. Nenhuma delas participa das conexoes ou da execucao.
const stages = [
  { key: 'perfil', anchor: 'Preparar Perfil', title: '01 · Perfil do viajante', text: 'Organiza origem, datas, pessoas, preferencias e teto. Se faltar dado essencial, pede esclarecimento.', color: 3 },
  { key: 'planejar', anchor: 'Preparar Orquestrador planeja', title: '02 · Orquestrador: planejamento', text: 'Define objetivo, restricoes e instrucoes para os especialistas antes das propostas.', color: 5 },
  { key: 'destinos', anchor: 'Preparar Destinos', title: '03 · Destinos', text: 'Confere o destino pedido ou recomenda um, respeitando as preferencias do grupo.', color: 4 },
  { key: 'transporte', anchor: 'Preparar Transporte', title: '04 · Transporte', text: 'Descreve o deslocamento e estima seus custos; nao compra passagens nem confirma tarifas.', color: 2 },
  { key: 'hospedagem', anchor: 'Preparar Hospedagem', title: '05 · Hospedagem', text: 'Sugere estadia compativel com pessoas, quartos e noites; custos sao estimativas.', color: 2 },
  { key: 'experiencias', anchor: 'Preparar Experiencias', title: '06 · Experiencias locais', text: 'Monta o roteiro por dia e inclui passeios e alimentacao nas estimativas.', color: 4 },
  { key: 'financeiro', anchor: 'Preparar Financeiro', title: '07 · Einstein: financeiro', text: 'Codigo calcula custos, analise e alertas. Einstein seleciona uma alternativa permitida; codigo monta a sugestao. Economia nao garantida.', color: 6 },
  { key: 'revisar', anchor: 'Preparar Orquestrador revisa', title: '08 · Orquestrador: revisao', text: 'Recebe seu plano anterior, compara as propostas e alertas, identifica conflitos e aponta necessidade de revisao.', color: 5 },
  { key: 'apresentacao', anchor: 'Preparar Apresentacao', title: '09 · Apresentacao', text: 'IA escolhe ordem editorial. Codigo monta titulo/resumo e preserva roteiro e pendencias. Sugestoes de origem permanecem nao verificadas.', color: 3 },
];

export function annotateAgentNotes(workflow, { simulated = false } = {}) {
  for (const [index, stage] of stages.entries()) {
    const anchor = workflow.nodes.find(node => node.name === stage.anchor);
    if (!anchor) throw new Error(`No base ausente para nota: ${stage.anchor}`);
    const name = `Guia ${String(index + 1).padStart(2, '0')} - ${stage.key}`;
    const content = `### ${stage.title}\n${stage.text}${simulated ? '\n\n**DEMONSTRACAO:** resposta fixa; sem modelo.' : ''}`;
    const existing = workflow.nodes.find(node => node.name === name);
    const note = existing ?? {
      id: `tm-guia-${String(index + 1).padStart(2, '0')}`,
      name,
      type: 'n8n-nodes-base.stickyNote',
      typeVersion: 1,
    };
    note.position = [anchor.position[0], 220];
    note.parameters = { content, height: 190, width: 620, color: stage.color };
    if (!existing) workflow.nodes.push(note);
  }
  return workflow;
}
