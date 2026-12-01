# Plano de testes e próximos passos da equipe

## Revisão prévia — 24/11/2026

Arthur pediu uma revisão antes de construir o fluxo para evitar retrabalho. A [revisão dos agentes](REVISAO-AGENTES-2026-11-24.md) encontrou problemas reproduzidos no Perfil, Financeiro completo antigo e narrativa da Apresentação, além de ajustes de contexto do Orquestrador e roteiro de Experiências. Esses contratos devem ser alinhados antes de liberar a integração. O roadmap abaixo permanece como sequência geral; esta revisão não iniciou correções, instalações ou inferências.

A interface escolhida por Arthur é uma tela própria com chat e resultado separado. Seu contrato de entrada, acompanhamento e retorno entra no planejamento, mantendo validação independente do núcleo; o item de interface adiada do histórico de 18/11 descreve uma decisão anterior.

## Roadmap atual — 23/11/2026

Arthur vai conduzir a montagem do fluxo completo no próprio computador e preparar a transferência para quem apresentar. Vamos avançar por etapas: primeiro demonstrar que o modelo cabe e responde adequadamente nesta máquina; depois conectar os agentes; por fim validar e transportar o conjunto. A próxima ação é a etapa 1, não a execução dos oito agentes de uma vez.

| Ordem | Fase | Resultado para avançar |
|---|---|---|
| 1 | Preparar ambiente e memória | Versão, servidor e recursos conferidos |
| 2 | Testar modelo em Perfil e Orquestrador | Dados e contratos corretos, sem travamento ou truncamento |
| 3 | Fechar contratos com a equipe | Entrada e saída de cada papel compatíveis |
| 4 | Conectar etapas até os custos | Passagens conferidas e cálculo consistente |
| 5 | Integrar Einstein protegido e proposta | Proteções preservadas na revisão e apresentação |
| 6 | Testar o conjunto | Caminho completo e falhas com evidências reais |
| 7 | Transferir e ensaiar | Apresentador executa e explica na máquina final |

**Próximo passo concreto:** Arthur e Orion conferem a versão do n8n em uso e a memória disponível, preparam uma janela com um modelo por vez e registram a configuração. Se houver pouca memória, travamento, resposta inválida ou timeout, parar na etapa afetada e resolver a causa antes de ampliar o fluxo.

### De onde estamos partindo

- [x] Base do fluxo completo e prompts iniciais dos oito papéis preparados. Isso ainda não comprova integração real.
- [x] Einstein isolado protegido validado no escopo de fatos/alertas e sugestões controladas: 27 regressões, dez oráculos e 131 propriedades locais; cinco chamadas reais à API e uma execução real no motor n8n. A proteção ainda precisa ser incorporada ao fluxo completo.
- [ ] Modelo para o conjunto validado. O Qwen3-4B-Instruct-2507 Q4_K_M é apenas um candidato experimental para o PC atual; não foi baixado ou aprovado nesta etapa de planejamento.
- [ ] Computador e pessoa da apresentação confirmados.

Máquina atual: i3-N305, Intel UHD integrada e 8 GB de RAM, com aproximadamente 1 GB livre na medição da conversa. O n8n 2.47.7 foi identificado anteriormente; Arthur recebeu o comando da 2.48.8, mas a atualização efetiva ainda precisa ser conferida. Essas observações não substituem uma verificação antes do próximo teste.

### Ordem de execução

**1. Preparar uma janela de teste no computador de Arthur**

Responsáveis: Arthur, acompanhado por Orion. Não depende de outra etapa.

Confirmar a versão em uso do n8n, o servidor local do LM Studio, a memória disponível e se já existe algum modelo carregado. Arthur fecha programas e abas dispensáveis; manter um modelo e uma chamada por vez. Registrar versões e configuração em uso antes de comparar resultados. Esta etapa não exige que o candidato 4B já esteja disponível.

Pronto quando: editor n8n acessível, API local disponível e memória observada sem travamento, com a situação do modelo atual registrada. Se faltar RAM ou houver outra inferência ativa, resolver isso antes de iniciar o teste. Não abrir uma instância duplicada do n8n.

**2. Validar o candidato de modelo com Perfil e Orquestrador**

Responsáveis: Arthur e Orion; Aria avalia a configuração técnica, Quinn confere os resultados. Depende da etapa 1.

Depois de liberar memória, obter e carregar o candidato Qwen3-4B-Instruct-2507 Q4_K_M, que ainda não foi baixado. Usar um único modelo carregado, contexto inicial de 4096 tokens e parâmetros conforme a ficha do modelo, na configuração sem thinking própria desta variante. Conferir a carga antes da primeira chamada.

Testar primeiro uma entrada de Perfil com dados completos e outra com dados ausentes; depois testar o planejamento do Orquestrador com uma saída de Perfil válida. Usar os contratos reais, registrar ID/quantização/configuração do modelo, entrada, resposta, tempo e memória. O candidato 4B não vira escolha final apenas por carregar.

Pronto quando: respostas completas no formato esperado, dados do pedido preservados, pendências essenciais identificadas e planejamento compatível com o perfil, dentro dos limites finitos de execução. Se falhar, localizar a causa (memória, contexto, prompt ou contrato), corrigir o ponto afetado e comparar os mesmos casos. Se a máquina ou o modelo não sustentarem a tarefa, reavaliar a alternativa técnica com Aria; não declarar aprovado por falta de opção.

**3. Fechar as entradas e saídas dos agentes**

Responsáveis: Arthur e os responsáveis de [EQUIPE.md](EQUIPE.md), com apoio de Aria para compatibilidade. Pode ocorrer em paralelo às etapas 1 e 2; precisa estar concluída antes da etapa 4.

Revisar os prompts-base e incorporar o material efetivamente produzido pelos integrantes. Para cada agente, registrar os campos recebidos e devolvidos, tipos, unidades e um exemplo. Preservar valores monetários em centavos na troca entre etapas e distinguir pessoas, noites, quartos e pessoa-dias. O Orquestrador continua sendo construído em conjunto. Registrar contribuições reais, sem presumir autoria ou testes dos colegas.

Pronto quando: a saída de cada etapa tem um destino e um consumidor definidos, e os nomes/tipos/unidades são compatíveis. Se houver mudança de campo, alinhar produtor, consumidor, prompt e validação antes de conectar.

**4. Integrar progressivamente o caminho até os custos**

Responsáveis: Arthur na montagem, Dex na implementação e Orion na coordenação; cada integrante revisa seu papel. Depende das etapas 2 e 3.

Trabalhar em uma cópia de integração, preservando o Einstein protegido e as evidências anteriores. Conectar e conferir cada passagem nesta ordem: Perfil → Orquestrador planeja → Destinos → Transporte → Hospedagem → Experiências → cálculo em código. Começar com um briefing completo fixo, sem trocar simultaneamente modelo, prompt e entrada.

Pronto quando: cada etapa recebe os dados anteriores necessários, produz saída validada e encerra; quantidades de hospedagem e alimentação e soma dos custos são conferidas. Se falhar uma passagem, parar no primeiro nó incorreto e corrigir essa interface antes de continuar. Nós verdes não substituem a leitura das entradas e saídas.

**5. Incorporar o Einstein protegido e fechar a proposta**

Responsáveis: Arthur e Dex, com revisão de Quinn e alinhamento técnico de Aria. Depende da etapa 4.

Adaptar o orçamento do fluxo completo à proteção atual do Einstein. Preservar fatos e alertas em código, seleção interna de `alternativa_id` e catálogo validado, sem voltar à prosa livre antiga. A saída pública continua `analise`, `economia_sugerida` e `alertas`. Em seguida conectar Orquestrador revisa → Apresentação.

Pronto quando: o Financeiro recebe os custos reais dos especialistas, o Orquestrador recebe o parecer e os conflitos, e a Apresentação preserva roteiro, total e pendências. Se aparecer divergência ou resposta inválida, interromper ou encaminhar revisão; não transformar falha em aprovação nem esconder excesso de orçamento.

**6. Validar o fluxo completo e guardar evidências**

Responsáveis: Arthur e Quinn; integrantes ajudam a conferir as decisões de seus agentes. Depende das etapas 4 e 5.

Executar pedido completo, orçamento insuficiente e briefing incompleto; depois os testes de erro pertinentes de [testes.md](testes.md). Conferir a trilha entre agentes, valores, preservação do pedido e encerramento. Guardar modelo/configuração, entrada, saídas intermediárias, resultado, duração e falhas. Separar simulação, API real e motor n8n.

Pronto quando: o caminho completo encerra com dados coerentes, os casos negativos param ou indicam revisão sem falso sucesso e as evidências sustentam o comportamento apresentado. Se houver erro, corrigir a primeira causa e repetir o caso afetado e o caminho correspondente. Integração com falhas críticas permanece identificada como protótipo.

**7. Transferir e ensaiar no computador da apresentação**

Responsáveis: Arthur e a pessoa que apresentar, ainda a definir. Identificar apresentador e hardware pode começar agora; o ensaio final depende da etapa 6.

Preparar pacote com JSON do workflow, prompts, configurações e identificação dos modelos, exemplos, evidências e guia de abertura. Na máquina final, importar o JSON, disponibilizar os modelos e configurar IDs/servidor local. Não levar senhas ou tokens embutidos. Executar ao menos um pedido completo e um caso de erro nessa máquina, medir o tempo e ensaiar a explicação. A cópia do arquivo não comprova funcionamento no destino.

Pronto quando: o apresentador consegue abrir, executar e explicar o projeto usando o pacote recebido; a demonstração corresponde à versão testada naquela máquina. Se o modelo não couber ou a execução for lenta, reavaliar configuração e repetir o ensaio. Uma execução salva ou vídeo deve ser identificado como gravado, sem fingir inferência ao vivo.

### Prioridades das entregas

- **24/11 — segundo checkpoint:** mostrar a evolução já comprovada do Einstein, seus erros antes/depois e evidências reais; acrescentar o que as etapas acima efetivamente tiverem concluído. Meta imediata de trabalho: viabilidade do modelo e primeiras passagens, sem prometer integração completa para amanhã. A avaliação é de evolução, não uma rubrica inventada de funcionalidades.
- **01/12 — entrega final:** buscar o caminho dos oito papéis integrado e testado, documentação/reflexões exigidas e pacote ensaiado na máquina final. É o objetivo do roadmap, não garantia de conclusão antecipada.

Durante este recorte, a interface continua adiada. Não ampliar para APIs de preços, reservas, execução paralela ou modelos adicionais enquanto o caminho principal estiver pendente. A documentação para o GitHub será preparada com as contribuições reais; publicação depende da autorização correspondente.

Fontes do estado atual: [retomada](RETOMADA.md), [proteções do Einstein em 23/11](PROTECOES-EINSTEIN-2026-11-23.md), [plano de execução](PLANO.md), [divisão da equipe](EQUIPE.md) e [requisitos consolidados](requisitos-tripmaster.md), mais a medição de hardware e a decisão de Arthur registradas nesta conversa. Esta atualização é planejamento; não executou instalação, diagnóstico, download ou inferência.

---

## Histórico — plano salvo em 18/11/2026

O conteúdo abaixo preserva o ponto de parada e as propostas daquela data. As pendências ali descritas devem ser lidas como histórico; o roadmap de 23/11 acima é a ordem atual de trabalho.

Atualizado em 18/11/2026, 11h27 (Fortaleza), a pedido de Arthur.

## Ponto de parada

Arthur decidiu focar no Tourista e pediu apenas salvar este plano e a retomada. Não iniciar diagnóstico, serviços, inferências, bateria de testes ou desenvolvimento nesta pausa.

Próximo passo individual proposto nesta conversa: testar o Einstein no n8n com teto de R$ 4.000, mantendo os custos de exemplo. Arthur informou que não fará esse teste agora. **Nenhuma nova execução desse caso foi feita nesta conversa.** Isso não apaga os testes financeiros anteriores nem a bateria interrompida de 17/11.

Há histórico de duas tentativas reais sem resposta completa na bateria de dez testes em 17/11, com oito casos não enviados. Ler a seção correspondente de RETOMADA.md e suas evidências antes de retomar; não repetir chamadas ou declarar a bateria concluída. A lentidão e a pressão de memória precisam ser consideradas antes de novos testes.

## 1. Retomada do Einstein por Arthur

Executar somente quando Arthur pedir para continuar:

1. Conferir o estado atual da máquina, n8n e LM Studio antes de assumir que continuam ativos. Não repetir instalação nem iniciar instância duplicada.
2. Se houver lentidão ou chamada em andamento, investigar antes de enviar outra inferência. Uma execução por vez.
3. Abrir o workflow Einstein existente: `http://localhost:5678/workflow/HOZyA6vw6w7JX1v6`.
4. No nó **02 - Configurar Financeiro**, mudar apenas `tetoReais` de `"8000.00"` para `"4000.00"`, caso o cenário atual ainda corresponda aos custos abaixo. Conferir antes de sobrescrever mudanças feitas fora desta conversa.
5. Executar o workflow uma vez e observar o resultado.
6. Abrir **07 - Resultado Financeiro > OUTPUT > JSON**.
7. Conferir cálculo e conteúdo separadamente:

| Verificação | Esperado para o exemplo |
|---|---|
| Transporte | R$ 350 |
| Hospedagem | R$ 450 × 4 = R$ 1.800 |
| Passeio | R$ 150 × 3 = R$ 450 |
| Alimentação | R$ 80 × 15 = R$ 1.200 |
| Subtotal | R$ 3.800 |
| Reserva | 10% do subtotal = R$ 380 |
| Total | R$ 4.180 |
| Teto | R$ 4.000 |
| Excedente | R$ 180 |
| Saldo | -R$ 180 |
| Status do código | `fora_do_orcamento` |
| Parecer da IA | Reconhecer excesso sem confundir unidades, inventar desconto ou excluir viajantes |

8. Guardar entrada, saída JSON, modelo/ID/configuração, duração e captura. Se falhar por timeout, registrar falha técnica; não atribuir conteúdo a resposta incompleta.
9. Rever sugestões incoerentes já observadas (reduzir participantes de passeio, percentual de economia sem base) e corrigir/testar de maneira controlada.
10. Antes da integração, alinhar a melhoria de apresentação BRL do Einstein isolado ao Financeiro do fluxo completo. A melhoria ainda não foi incorporada ao completo por este plano.

## 2. Responsabilidades e casos individuais

Usar o PDF atualizado com o nome de cada integrante. Todos devem preservar nomes, tipos e unidades do contrato. Qualquer alteração precisa ser alinhada com os agentes que enviam e recebem os dados.

| Responsável / agente | Casos e critérios principais |
|---|---|
| Maria Paula / Perfil | Briefing completo; ausência de teto e noites gera null e pendências; orçamentos conflitantes geram ambiguidade. Manter os 12 campos. No n8n, pendências essenciais impedem o avanço. |
| Ramon Muniz / Destinos | Preservar cidade específica; com destino_desejado null, recomendar e justificar. Usar destino_escolhido, justificativa, alternativa, alertas; não alegar consulta externa. |
| Pedro Henrique / Transporte | Carro próprio sem aluguel/passagens indevidas; alternativa aérea após ajustar preferência e instrução. Conferir unidades, cobertura do grupo e ausência de duplicação entre ida e volta. |
| João Vitor / Hospedagem | Um quarto × quatro noites = 4 diárias; dois quartos × quatro noites = 8. Sem multiplicar por pessoas novamente; sem prometer hotel/disponibilidade confirmados. |
| Beatriz / Experiências | Três pessoas × cinco dias = 15 pessoa-dias; quatro pessoas × cinco dias = 20. Cinco dias de roteiro, todos os viajantes contemplados. Saída exata: resumo, itens, roteiro, alertas. |
| Artur Fernandes / Financeiro | Teto 8000: total 4180, saldo 3820. Teto 4000: total 4180, excesso 180. Conferir análise e economia sugerida, sem remover pessoas nem inventar descontos. |
| Julia / Apresentação | Copiar roteiro exatamente; preservar conflitos de revisão e pendências; não inserir valores monetários no resumo nem inventar reservas. |
| Equipe / Orquestrador | Planejar com instruções dos seis especialistas; revisar com custos e propostas. Excesso exige revisar; sequência e parada ficam no n8n, sem loops autônomos. |

### Procedimento comum

1. Ler objetivo, limites, System Message, entrada e saída do PDF do integrante.
2. Conferir ambiente e pesquisar modelo compatível com tarefa e hardware.
3. Configurar o System Message no LM Studio e testar a entrada do documento em conversa nova.
4. Conferir campos, tipos, português, conteúdo, restrições e valores; guardar entrada e resposta.
5. Repetir os casos específicos em novas conversas, preservando o mesmo prompt para comparação.
6. Registrar falhas e correções, com modelo/quantização/ID/configurações e duração. Não repetir chamadas indefinidamente para esconder falhas.
7. Configurar no n8n o contrato real, incluindo JSON Schema e validação em código. Teste no Chat não comprova passagem de dados ou compatibilidade efetiva no n8n.
8. Compartilhar evidências com a equipe e explicar a contribuição e limitações.

## 3. Escolha de modelos

- O Qwen3 1.7B é referência já utilizada, não modelo aprovado para todos os papéis. Mais parâmetros não garantem melhores resultados.
- Cada integrante deve pesquisar modelo adequado à tarefa e à máquina, consultando fontes oficiais e documentação do modelo. Comparar nas mesmas entradas: qualidade, aderência ao JSON, memória e tempo.
- É possível usar modelos diferentes, mas o fluxo atual usa configuração de modelo compartilhada. Roteamento por agente e carga/troca de modelos ainda não foram implementados nem validados.
- Escolher modelo final considerando a máquina da apresentação. A máquina de Arthur tem cerca de 8 GB de RAM; não planejar múltiplos modelos carregados sem medir recursos.
- Preservar solução gratuita e local. Não recomendar API paga ou trial como dependência.

## 4. Integração em equipe

1. Reunir prompts efetivamente usados, esquemas, entradas/saídas e resultados dos integrantes.
2. Conferir compatibilidade com os contratos do gerador antes de conectar. Não pressupor configuração correta pelo PDF sozinho.
3. Conferir/importar o fluxo completo no n8n sem duplicar workflows ou sobrescrever alterações não revisadas.
4. Executar um briefing completo e inspecionar saída de cada agente e entrada do seguinte.
5. Corrigir divergências localizando a primeira etapa incorreta e repetir o caso afetado.
6. Testar orçamento insuficiente e briefing incompleto; verificar bloqueio e ausência de falso sucesso.
7. Guardar execução completa, tempo, interações, resultado final e limitações. Usar também o roteiro detalhado existente em testes.md, sem declarar testes pendentes como concluídos.

## 5. Metas de apresentação e escopo

- **24/11:** avaliação oficial de evolução, cerca de 5 minutos. Meta da equipe: agentes testados, modelos justificados, primeira execução integrada e correções demonstráveis. Esta é uma meta de trabalho, não uma lista obrigatória de recursos da rubrica.
- **01/12:** projeto completo, cerca de 15 minutos. Demonstrar os oito papéis colaborando e uma proposta final coerente. Preparar GitHub com documentação, prompts, entradas, roteiro textual das interações, evidências e reflexões sobre personalidades, conflitos, riscos e melhorias.
- Mostrar falhas e pendências honestamente. Execução salva ou vídeo deve ser identificado como tal.
- **Tela/interface adiada explicitamente por Arthur.** Não implementar nesta etapa. Prioridade: agentes e integração.

## 6. Arquivos para a equipe

- PDFs individuais: `../../output/pdf/TripMaster-AI-Equipe-2026-11-17/`.
- Cópias para envio: `C:/Users/arthu/Downloads/TripMaster-AI-Equipe-2026-11-17/`.
- ZIP é apenas conveniência: os oito PDFs também existem separados, com nomes dos responsáveis.
- Divisão oficial da equipe: EQUIPE.md. Estado e histórico: RETOMADA.md. Testes detalhados: testes.md.

Nenhum teste foi executado para salvar este documento. Nenhuma configuração de modelo, prompt ou workflow foi alterada.
