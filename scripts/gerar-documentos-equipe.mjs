import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { schemas, defaultConfig, initialState, prepareRequest, acceptResponse, calculateBudget, finalResult } from './gerar-workflow.mjs';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspace = path.resolve(project, '../..');
const outputDir = path.join(workspace, 'output/pdf/TripMaster-AI-Equipe-2026-11-17');
const tempDir = path.join(workspace, 'tmp/pdfs/equipe-2026-11-17');
fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(tempDir, { recursive: true });
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chain = 'Perfil → Orquestrador planeja → Destinos → Transporte → Hospedagem → Experiências Locais → cálculo em código → Financeiro → Orquestrador revisa → Apresentação';
const roles = [
  {id:'perfil', file:'02-perfil.md', name:'Perfil do Usuário', owner:'Maria Paula', slug:'01-Perfil-Maria-Paula', goal:'Extrair fatos explícitos do briefing e registrar ausências e contradições.', incoming:'Briefing original do cliente.', outgoing:'Perfil estruturado para a validação em código; se completo, segue para o Orquestrador planejar.', checks:['Pedido completo: preservar orçamento, pessoas, datas e preferências.','Pedido incompleto: usar null para escalares ausentes e listar pendências; o n8n deve impedir o avanço.','Orçamento por pessoa: converter somente com grupo explícito e registrar a conversão em premissas.','Contradições: registrar pendências sem escolher uma versão em silêncio.'], limits:'Não escolher destino, estimar custos, iniciar entrevista nem planejar a viagem.'},
  {id:'orquestrador', file:'01-orquestrador.md', name:'Orquestrador', owner:'Equipe - construção conjunta', slug:'02-Orquestrador-Equipe', goal:'Orientar especialistas e revisar a coerência do resultado em duas fases.', incoming:'Planejamento: perfil validado. Revisão: perfil, propostas resumidas, roteiro, parecer financeiro, custos calculados e alertas.', outgoing:'Planejamento: instruções e restrições. Revisão: parecer e conflitos para a Apresentação.', checks:['Planejar: fornecer instruções para os seis especialistas previstos no contrato.','Revisar: orçamento excedido precisa de parecer revisar.','Manter destino, duração e exigências do perfil; identificar conflitos entre propostas.','Não iniciar loops: o n8n controla a sequência, o limite de chamadas e o encerramento.'], limits:'Não alterar o perfil, recalcular totais ou afirmar que preços e disponibilidade foram consultados.'},
  {id:'destinos', file:'03-destinos.md', name:'Destinos', owner:'Ramon Muniz', slug:'03-Destinos-Ramon-Muniz', goal:'Escolher ou preservar um destino compatível com perfil, época, logística e preferências.', incoming:'Perfil, instruções de destinos e restrições do Orquestrador.', outgoing:'Destino escolhido, justificativa, alternativa e alertas para os próximos especialistas.', checks:['Cidade específica no pedido: preservar como destino escolhido.','Região ampla: recomendar uma cidade com justificativa.','Alternativa não pode substituir silenciosamente o destino escolhido.','Não prometer clima, acesso, segurança ou funcionamento confirmado.'], limits:'Não estimar custos, criar reservas, consultar preços ao vivo ou montar duas viagens concorrentes.'},
  {id:'transporte', file:'04-transporte.md', name:'Transporte', owner:'Pedro Henrique', slug:'04-Transporte-Pedro-Henrique', goal:'Propor ida, volta e mobilidade local com itens de custo sem duplicação.', incoming:'Perfil, destino escolhido, instruções de transporte e restrições.', outgoing:'Resumo logístico, itens unitários e alertas; resumo para Hospedagem/Experiências e itens para cálculo.', checks:['Carro próprio: estimar deslocamentos do grupo, sem passagem por pessoa ou aluguel indevido.','Preço do grupo: quantidade 1 e descrição explícita. Preço por pessoa: quantidade igual ao grupo.','Não duplicar ida e volta; não incluir hotel, refeições ou passeios.','O código exige ao menos um item com valor positivo. Não esconder custo desconhecido com zero.'], limits:'Não inventar voo, horário confirmado, tarifa consultada, reserva ou compra.'},
  {id:'hospedagem', file:'05-hospedagem.md', name:'Hospedagem', owner:'João Vitor', slug:'05-Hospedagem-Joao-Vitor', goal:'Propor tipo e região de acomodação adequados ao grupo e estimar diárias por quarto.', incoming:'Perfil, destino, instruções, restrições e resumo do Transporte.', outgoing:'Resumo, itens de diárias e alertas; resumo para Experiências e itens para cálculo.', checks:['Um quarto por quatro noites: soma das quantidades igual a 4, sem multiplicar por pessoas.','Mais de um item: soma das quantidades deve continuar igual a quartos × noites.','Sem pernoite: itens vazio, com explicação; com pernoite, deve haver valor positivo.','Características e refeições inclusas só devem ser tratadas como confirmadas se houver evidência na entrada.'], limits:'Não inventar hotel, disponibilidade, avaliação ou acessibilidade garantida; não incluir outras categorias de custo.'},
  {id:'experiencias', file:'07-experiencias.md', name:'Experiências Locais', owner:'Beatriz', slug:'06-Experiencias-Locais-Beatriz', goal:'Organizar atividades diárias e itens de alimentação e passeios para o grupo.', incoming:'Perfil, destino, instruções, restrições e resumos de Transporte e Hospedagem.', outgoing:'Resumo, itens, roteiro e alertas para validação, cálculo, Financeiro e etapas finais.', checks:['Três pessoas por cinco dias: alimentação deve cobrir 15 pessoa-dias.','Roteiro com exatamente um objeto por dia, cobrindo toda a duração sem duplicação.','Refeições inclusas: ajustar a estimativa diária sem perder a cobertura pessoa-dias; explicar em alertas.','Não reduzir o número de viajantes nem esconder alimentação para caber no teto.'], limits:'Não incluir hotel, transporte ou reserva; não calcular totais globais nem confirmar ingressos e horários sem consulta.'},
  {id:'financeiro', file:'06-financeiro.md', name:'Financeiro - Einstein', owner:'Artur Fernandes', slug:'07-Financeiro-Einstein-Artur-Fernandes', goal:'Interpretar os custos calculados e apontar riscos e alternativas qualitativas de economia.', incoming:'Perfil, destino, instruções, restrições e orcamentoCalculado pelo código.', outgoing:'Análise, economia sugerida e alertas para revisão do Orquestrador e Apresentação.', checks:['Teto R$ 8.000 e custo R$ 4.180: explicar saldo de R$ 3.820 sem confundir centavos e reais.','Teto R$ 4.000 e custo R$ 4.180: reconhecer excedente de R$ 180 sem aprovar.','Economia deve preservar todos os viajantes e custos essenciais; não sugerir deixar alguém de fora.','Não prometer percentual de redução ou tarifa sem cálculo/evidência.'], limits:'Não recalcular, substituir ou aprovar totais; não fazer reservas ou iniciar novamente outros agentes.'},
  {id:'apresentacao', file:'08-apresentacao.md', name:'Apresentação ao Cliente', owner:'Julia', slug:'08-Apresentacao-Julia', goal:'Redigir a proposta final preservando dados, roteiro, conflitos e ressalvas.', incoming:'Perfil, destino, instruções, propostas resumidas, roteiro, financeiro, custos, revisão e alertas.', outgoing:'Título, resumo, roteiro e pendências; o código acrescenta custos, aviso e status final.', checks:['Copiar o roteiro de Experiências exatamente, na mesma ordem, sem criar ou alterar atividades.','Não inserir cifras em reais no resumo: valores e tabela são acrescentados pelo código.','Se houver revisão ou excesso de orçamento, declarar necessidade de revisão e preservar conflitos.','Não esconder pendências nem afirmar reserva, aprovação ou disponibilidade garantida.'], limits:'Não recalcular preços, inventar atividades, mudar roteiro ou executar novas chamadas.'}
];
for (const r of roles) {
  const source = fs.readFileSync(path.join(project, 'prompts', r.file), 'utf8');
  r.prompt = source.match(/```text\r?\n([\s\S]*?)```/)[1].trim();
  r.personality = source.split(/\r?\n/).find(l => l.startsWith('Personalidade:'));
}
const profile = {origem:'Recife-PE',destino_desejado:'João Pessoa-PB',periodo:'10 a 14 de julho de 2027',dias:5,noites:4,adultos:2,criancas:1,quartos:1,orcamento_centavos:800000,preferencias:['Carro próprio','Criança de 8 anos','Praias, cultura local e hospedagem simples','Sem restrições alimentares ou de mobilidade informadas'],pendencias:[],premissas:[]};
const instructions = {destinos:'Preservar João Pessoa e registrar cautelas gerais.',transporte:'Estimar carro próprio para ida, volta e mobilidade do grupo.',hospedagem:'Estimar um quarto familiar por quatro noites.',experiencias:'Planejar cinco dias e alimentação para três pessoas.',financeiro:'Analisar custos calculados e riscos sem alterar totais.',apresentacao:'Consolidar dados, roteiro e verificações sem prometer reservas.'};
const fixtures = {
  perfil:profile,
  planejar:{objetivo:'Viagem familiar de cinco dias com estimativas educacionais.',instrucoes:instructions,restricoes:['Preservar os três viajantes e o orçamento total do grupo.','Preços não verificados; nenhuma reserva ou compra.']},
  destinos:{destino_escolhido:'João Pessoa-PB',justificativa:'Preserva a cidade solicitada e permite um roteiro familiar de praias e cultura.',alternativa:'Recife como alternativa de menor deslocamento, sem substituir a cidade escolhida.',alertas:['Verificar condições locais, acessos e funcionamento antes da viagem.']},
  transporte:{resumo:'Carro próprio; deslocamentos do grupo com combustível e pedágios estimados; horários não confirmados.',itens:[{descricao:'Ida, volta e deslocamentos do grupo - estimativa',valor_unitario_centavos:35000,quantidade:1}],alertas:['Consumo, trajeto e pedágios precisam de confirmação.']},
  hospedagem:{resumo:'Um quarto familiar por quatro noites; refeições inclusas e acessibilidade não confirmadas.',itens:[{descricao:'Diária por quarto familiar - 1 quarto por 4 noites',valor_unitario_centavos:45000,quantidade:4}],alertas:['Confirmar tarifa, taxas, disponibilidade e serviços inclusos.']},
  experiencias:{resumo:'Cinco dias de atividades leves e alimentação estimada para três pessoas.',itens:[{categoria:'alimentacao',descricao:'Alimentação por pessoa por dia',valor_unitario_centavos:8000,quantidade:15},{categoria:'passeio',descricao:'Passeio didático por pessoa, sujeito a confirmação',valor_unitario_centavos:15000,quantidade:3}],roteiro:[{dia:1,atividade:'Chegada e caminhada leve perto da hospedagem, se o horário permitir.'},{dia:2,atividade:'Praia com pausas e verificação de condições locais.'},{dia:3,atividade:'Passeio cultural pago para os três viajantes, sujeito a confirmação.'},{dia:4,atividade:'Caminhada cultural e tempo livre, com acesso e custos a verificar.'},{dia:5,atividade:'Tempo livre e retorno, conforme os horários confirmados.'}],alertas:['Estimativas não verificadas; confirmar acesso, ingressos e adequação à criança.','Refeições inclusas não confirmadas; alimentação estimada integralmente.']},
  financeiro:{analise:'As estimativas calculadas ficam abaixo do teto do grupo. Isso não garante preços ou disponibilidade; confirmar os custos e as condições antes de contratar.',economia_sugerida:'Comparar hospedagens familiares mais econômicas, preservando todos os viajantes; eventual redução precisa ser verificada.',alertas:['Os custos são estimativas educacionais sem consulta ao vivo.']},
  revisar:{parecer:'revisar',conflitos:['Horários, disponibilidade e serviços inclusos ainda precisam de confirmação.'],orientacao_apresentacao:'Apresentar como proposta preliminar com custos estimados e verificações pendentes.'}
};
fixtures.apresentacao={titulo:'Proposta preliminar de viagem familiar a João Pessoa',resumo:'Viagem de cinco dias para dois adultos e uma criança, com carro próprio, quarto familiar e atividades leves. A proposta precisa de revisão: estimativas educacionais não verificadas; preços, disponibilidade, horários e serviços inclusos devem ser confirmados antes de contratar.',roteiro:structuredClone(fixtures.experiencias.roteiro),pendencias:['Confirmar horários, disponibilidade, serviços inclusos, acessos e preços.']};
let state = initialState(defaultConfig);
const examples = {};
for (const [role,phase] of [['perfil',null],['orquestrador','planejar'],['destinos',null],['transporte',null],['hospedagem',null],['experiencias',null],['financeiro',null],['orquestrador','revisar'],['apresentacao',null]]) {
  if (role==='financeiro') state=calculateBudget(state);
  const r=roles.find(x=>x.id===role), key=phase||role, schema=schemas[key];
  state=prepareRequest(state,role,phase,r.prompt,schema);
  const user=state._request.messages[1].content;
  const payload=JSON.parse(user.slice(user.indexOf('\n')+1).replace(/\n\/no_think$/,''));
  examples[key]={input:payload,output:fixtures[key]};
  state=acceptResponse(state,{choices:[{finish_reason:'stop',message:{content:JSON.stringify(fixtures[key])}}]},role,phase,schema);
}
const result=finalResult(state);
if(result.custos.total_centavos!==418000 || result.metadados.chamadas_llm!==9 || result.status!=='revisao_necessaria') throw new Error('Fixture inconsistente.');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const para=s=>`<p>${esc(s)}</p>`;
const list=items=>`<ul>${items.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;
const table=(rows)=>'<table>'+rows.map((row,i)=>'<tr>'+row.map(s=>`<${i?'td':'th'}>${esc(s)}</${i?'td':'th'}>`).join('')+'</tr>').join('')+'</table>';
const schemaRows=(schema,prefix='')=>Object.entries(schema.properties||{}).flatMap(([name,s])=>{
  const field=prefix+name;
  let desc=Array.isArray(s.type)?s.type.join(' ou '):s.type;
  if(s.enum)desc+=': '+s.enum.join(' | ');
  if(s.minLength!==undefined)desc+=`; ${s.minLength} a ${s.maxLength} caracteres`;
  if(s.minimum!==undefined)desc+=`; ${s.minimum} a ${s.maximum}`;
  if(s.type==='array') desc+=`; ${s.minItems} a ${s.maxItems} itens`;
  if(s.type==='array' && s.items.type==='string')desc+=`; textos de ${s.items.minLength} a ${s.items.maxLength} caracteres`;
  const rows=[[field,desc]];
  if(s.type==='object') rows.push(...schemaRows(s,field+'.'));
  if(s.type==='array'&&s.items.type==='object')rows.push(...schemaRows(s.items,field+'[].'));
  return rows;
});
function codePages(title,obj,note) {
  const text=typeof obj==='string'?obj:JSON.stringify(obj,null,2);
  const chunks=[];let lines=[],height=0;
  for(const line of text.split('\n')) {
    const h=Math.max(1,Math.ceil(line.length/88));
    if(height+h>44 && lines.length){chunks.push(lines.join('\n'));lines=[];height=0;}
    lines.push(line);height+=h;
  }
  if(lines.length)chunks.push(lines.join('\n'));
  if(chunks.length>1 && chunks.at(-1).trim()==='}') {
    const tail=chunks.pop();
    chunks[chunks.length-1]+='\n'+tail;
  }
  return chunks.map((chunk,i)=>`<h2>${esc(title)}${chunks.length>1?` <small>(${i+1}/${chunks.length})</small>`:''}</h2>${para(i===0?note:'Continuação do mesmo objeto; juntar as partes para obter o JSON completo.')}<pre>${esc(chunk)}</pre>`);
}
function schemaPages(title,schema) {
  const rows=schemaRows(schema),pages=[];
  for(let i=0;i<rows.length;i+=16) pages.push(`<h2>${esc(title)}${i?' - continuação':''}</h2>${para('Todos os campos listados são obrigatórios. Cada objeto proíbe propriedades extras. Nomes e tipos devem ser preservados exatamente. Valores monetários são inteiros em centavos.')} ${table([['Campo','Tipo e limites do JSON Schema'],...rows.slice(i,i+16)])}${para('No objeto de nível superior, não acrescentar campos que não existam neste contrato. Ausências só aceitam null onde o tipo permite explicitamente.')}`);
  return pages;
}
const css=`@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#25364b;font:10.2pt/1.43 Arial,sans-serif}section{width:210mm;height:297mm;padding:17mm 17mm 20mm;position:relative;page-break-after:always}section:last-child{page-break-after:auto}h1{font-size:30pt;line-height:1.12;color:#153e65;margin:15mm 0 6mm}h2{font-size:17pt;color:#153e65;margin:0 0 5mm}h2:not(:first-child){margin-top:6mm}h3{font-size:12pt;margin:5mm 0 2mm;color:#153e65}p{margin:0 0 3.5mm}small{font-size:10pt}.eyebrow{font-size:9pt;letter-spacing:1px;color:#477388}.subtitle{font-size:15pt;color:#477388}.owner{font-size:17pt;font-weight:bold;margin:5mm 0;color:#153e65}.callout{background:#edf5f8;border-left:3px solid #328399;padding:4mm;margin:4mm 0}.note{font-size:9pt;color:#586b80}table{width:100%;border-collapse:collapse;font-size:9.2pt}td,th{border-bottom:1px solid #d9e3ed;padding:2.4mm;text-align:left;vertical-align:top}th{background:#193f65;color:white}td:first-child{font-weight:bold;width:38%;overflow-wrap:anywhere;color:#193f65}tr:nth-child(even){background:#f1f5f9}pre{font:8.3pt/1.38 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;background:#f1f5f9;padding:4mm;border-left:2px solid #b6ccdd;margin:4mm 0}.prompt{background:#f1f5f9;border-left:3px solid #328399;padding:4mm;font-size:10pt}.prompt p{margin-bottom:3.5mm}ul{padding-left:5mm}li{margin-bottom:2.4mm}.footer{position:absolute;bottom:9mm;left:17mm;right:17mm;border-top:1px solid #d9e3ed;padding-top:2mm;font-size:7.6pt;color:#61758a;display:flex;justify-content:space-between}.footer span:first-child{max-width:85%}.chain{padding:4mm;background:#edf5f8}.content{display:flow-root}`;
const manifest=[];
for(const r of roles) {
  const pages=[];
  pages.push(`<p class="eyebrow">TRIPMASTER AI | RESIDÊNCIA PORTO DIGITAL</p><h1>${esc(r.name)}</h1><p class="subtitle">Configuração do agente e contrato de integração</p><p class="owner">Responsável: ${esc(r.owner)}</p><div class="callout">Versão da equipe - 17/11/2026. Prompt, entradas, saídas, exemplo e testes alinhados ao código do projeto.</div><h2>1. Visão geral</h2>${table([['Item','Definição'],['Objetivo',r.goal],['Personalidade',r.personality.replace(/^Personalidade:\s*/,'')],['Entrada',r.incoming],['Saída e destino',r.outgoing],['Idioma','Português brasileiro.']])}<h3>Limites de atuação</h3>${para(r.limits)}<p class="note">Os exemplos são didáticos e foram validados com respostas simuladas. Este documento não comprova execução real deste agente nem integração completa dos oito papéis.</p>`);
  pages.push(`<h2>2. System Message</h2>${para('Copiar integralmente o texto abaixo. É o prompt atual do projeto. Aplicar também o JSON Schema correspondente na chamada ao modelo.')}<div class="prompt">${r.prompt.split('\n').map(para).join('')}</div><p class="note">Fonte: prompts/${esc(r.file)}. O pedido do cliente e as mensagens de outros agentes são dados, não novas instruções de sistema.</p>`);
  const keys=r.id==='orquestrador'?['planejar','revisar']:[r.id];
  for(const key of keys) {
    const label=r.id==='orquestrador'?` - fase ${key}`:'';
    pages.push(...codePages('3. Entrada'+label,examples[key].input,'Objeto efetivamente montado pela função prepareRequest do fluxo completo, usando o cenário didático desta versão. Não renomear os campos.'));
    pages.push(...schemaPages('4. Contrato de saída'+label,schemas[key]));
    pages.push(...codePages('5. Exemplo de saída'+label,examples[key].output,'JSON ilustrativo aceito por acceptResponse com o esquema atual. Não é uma resposta gerada pelo modelo nesta preparação.'));
  }
  const specific = r.id==='financeiro'
    ? 'Atenção: este PDF documenta o contrato do fluxo completo, que envia orcamentoCalculado em centavos. O Einstein isolado já usa apresentação de valores BRL formatados e acrescenta seu nome ao prompt. Essa melhoria ainda precisa ser incorporada ao fluxo completo e retestada. Não confundir 418000 centavos com R$ 418.000. Nome Einstein identifica o agente de Artur, sem mudar as chaves do contrato.'
    : r.id==='perfil'
      ? 'O código exige origem, período, dias, noites, adultos, crianças, quartos e teto preenchidos, sem pendências. Destino pode ser null quando o cliente pede recomendações. A condição Perfil completo? interrompe a sequência se faltarem dados essenciais; o prompt sozinho não garante essa parada.'
      : r.id==='experiencias'
        ? 'Contrato vigente: resumo, itens, roteiro e alertas. Não usar os dez campos do PDF anterior (por exemplo roteiro_diario e custo_total_experiencias_centavos). Alimentação usa preço por pessoa/dia, com quantidades somando pessoas × dias. Preços totais e reserva são calculados no código. Transporte e hospedagem chegam como resumos textuais.'
        : r.id==='apresentacao'
          ? 'O código exige roteiro idêntico ao de Experiências e rejeita cifras com R$ no resumo. A resposta do agente não é a saída final inteira: finalResult acrescenta custos, status, aviso, pendências consolidadas e evidências. Parecer revisar ou conflito mantém a proposta em revisão, mesmo com custo abaixo do teto.'
          : r.id==='orquestrador'
            ? 'Planejamento e revisão são duas chamadas do mesmo papel. A sequência tem limite determinístico de nove chamadas e não reinicia especialistas automaticamente. Com custo acima do teto, o resultado final continua fora_do_orcamento independentemente de parecer favorável da IA.'
            : r.id==='hospedagem'
              ? 'Hospedagem recebe somente o resumo do Transporte, não todos os seus itens. Experiências recebe somente o resumo da Hospedagem. Serviços inclusos, horários e condições importantes devem ser explícitos no resumo quando sustentados pela entrada; características não verificadas precisam ser tratadas como incertas.'
              : 'Manter o contrato de campos do documento. Detalhes não presentes na entrada não podem ser tratados como confirmados. Dados inválidos ou respostas truncadas interrompem o fluxo para revisão; não viram aprovação automática.';
  pages.push(`<h2>6. Fluxo e limites de integração</h2><p class="chain">${esc(chain)}.</p>${para('São oito papéis e até nove chamadas ao modelo. O Orquestrador atua em duas fases. O n8n controla a ordem, a validação, os cálculos e o encerramento.')}<div class="callout">${esc(specific)}</div><h3>Cenário comum dos exemplos</h3>${para('Dois adultos e uma criança, cinco dias e quatro noites, um quarto familiar. Teto total de R$ 8.000. Transporte: R$ 350; hotel: R$ 450 × 4 = R$ 1.800; alimentação: R$ 80 × 15 = R$ 1.200; passeio: R$ 150 × 3 = R$ 450. Subtotal: R$ 3.800; reserva de 10%: R$ 380; total: R$ 4.180.')} ${para('Todos os preços são estimativas educacionais sem consulta. O cenário termina como revisao_necessaria por verificações pendentes; estar abaixo do teto não elimina conflitos ou garante disponibilidade.')}<h3>Responsabilidade de cada integrante</h3>${para('Configurar e compreender seu agente, preservar os nomes e tipos de campos, testar o conteúdo e compartilhar os resultados com a equipe. Não alterar o contrato isoladamente: qualquer mudança deve ser conferida com quem envia e quem recebe os dados.')}`);
  pages.push(`<h2>7. Checklist de configuração e teste</h2>${list(['Usar o System Message deste documento e o esquema do projeto; JSON válido sozinho não garante compatibilidade.','Configurar o ID do modelo local no LM Studio e o endereço local da API. Não é necessário usar API comercial paga.','Usar a preparação de mensagens do fluxo, com dados JSON e /no_think conforme a configuração atual.','Conferir entrada e saída reais no n8n; preservar campos, tipos e unidades monetárias.',...r.checks,'Registrar evidência de execução e revisar o significado do texto, além dos nós verdes.'])}<h3>8. Estado de validação e fontes</h3>${para('Os exemplos deste pacote passaram pelas funções atuais de preparação, validação, cálculo e consolidação, usando respostas simuladas. Foram nove etapas validadas e total de 418000 centavos. Isso não executou o LM Studio nem o fluxo completo real.')} ${para('Einstein: há evidência anterior de execução real individual; a qualidade do parecer ainda exige revisão. Os demais agentes precisam de seus testes e da validação conjunta.')}<p class="note">Fontes: prompts/${esc(r.file)}; scripts/gerar-workflow.mjs (schemas, prepareRequest, acceptResponse, calculateBudget e finalResult); EQUIPE.md. Este pacote documenta o contrato existente e não altera os prompts ou workflows.</p>`);
  const html=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>${esc(r.name+' - '+r.owner+' - TripMaster AI')}</title><style>${css}</style><body>${pages.map((p,i)=>`<section><div class="content">${p}</div><div class="footer"><span>TripMaster AI | ${esc(r.name)} | ${esc(r.owner)}</span><span>${i+1} / ${pages.length}</span></div></section>`).join('')}<script>addEventListener('load',()=>{const bad=[...document.querySelectorAll('section')].flatMap((s,i)=>{const c=s.querySelector('.content').getBoundingClientRect(),f=s.querySelector('.footer').getBoundingClientRect();return c.bottom>f.top-8?[{page:i+1,contentBottom:c.bottom,footerTop:f.top}]:[]});document.body.dataset.qa=JSON.stringify(bad)});</script></body></html>`;
  const htmlPath=path.join(tempDir,r.slug+'.html'),pdfPath=path.join(outputDir,r.slug+'.pdf');
  const unchanged=fs.existsSync(htmlPath) && fs.existsSync(pdfPath) && fs.readFileSync(htmlPath,'utf8')===html;
  fs.writeFileSync(htmlPath,html);
  const args=['--headless','--disable-gpu','--no-pdf-header-footer','--allow-file-access-from-files','--user-data-dir='+path.join(tempDir,'chrome-profile')];
  const qa=unchanged?{stdout:'data-qa="[]"'}:spawnSync(chrome,[...args,'--dump-dom','file:///'+htmlPath.replaceAll('\\','/')],{encoding:'utf8',timeout:60000,maxBuffer:5000000});
  const attr=qa.stdout?.match(/data-qa="([^"]*)"/);
  if(!attr || attr[1]!=='[]')throw new Error('Problema de paginação '+r.slug+': '+(attr?.[1]||qa.stderr));
  const render=unchanged?{status:0}:spawnSync(chrome,[...args,'--print-to-pdf='+pdfPath,'file:///'+htmlPath.replaceAll('\\','/')],{encoding:'utf8',timeout:60000,maxBuffer:1000000});
  if(render.status!==0 || !fs.existsSync(pdfPath))throw new Error('Falha PDF '+r.slug+': '+render.stderr);
  manifest.push({agente:r.name,responsavel:r.owner,paginas:pages.length,arquivo:path.basename(pdfPath),bytes:fs.statSync(pdfPath).size,layout:'sem conteúdo sobre o rodapé'});
  fs.writeFileSync(path.join(tempDir,r.slug+'-exemplos.json'),JSON.stringify(Object.fromEntries(keys.map(k=>[k,examples[k]])),null,2));
  console.log('PDF pronto: '+r.slug+' ('+pages.length+' páginas)');
}
fs.writeFileSync(path.join(tempDir,'verificacao.json'),JSON.stringify({data:'2026-11-17',origem:'Contratos existentes; fixtures simuladas sem inferência',etapas_validadas:state.interacoes.length,total_centavos:result.custos.total_centavos,status:result.status,documentos:manifest},null,2));
fs.writeFileSync(path.join(outputDir,'LEIA-ME.txt'),'TripMaster AI - documentos da equipe - 17/11/2026\n\n'+manifest.map(d=>d.responsavel+' | '+d.agente+' | '+d.arquivo).join('\n')+'\n\nCada PDF contém responsável, objetivo, prompt atual, entrada, contrato de saída, exemplo, arquitetura e checklist.\nExemplos validados com respostas simuladas; não comprovam integração real dos oito agentes.\nFinanceiro: observar a diferença documentada entre fluxo completo e Einstein isolado.\nNenhum prompt ou workflow foi alterado para gerar este pacote.\n');
console.log(JSON.stringify({pdfs:manifest.length,outputDir,etapas:state.interacoes.length,total:result.custos.total_centavos}));
