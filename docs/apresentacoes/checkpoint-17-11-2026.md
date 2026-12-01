# TripMaster AI
## Checkpoint 1 | 17 de novembro de 2026
**Residência Tecnológica - Porto Digital**

**Guia da apresentadora:** andamento e planejamento nas páginas 1 e 2; fala de até cinco minutos nas páginas 3 e 4; prompt de slides na página 5.

## O que estamos construindo
Protótipo com oito papéis de IA que busca transformar um pedido em português em um plano com perfil, destino, transporte, hospedagem, experiências e orçamento. Os valores são estimativas didáticas, sem preços ao vivo, compras ou reservas.

## Como o trabalho está organizado
| Integrante | Responsabilidade definida |
| --- | --- |
| Artur Fernandes | Financeiro, chamado Einstein |
| Maria Paula | Perfil do Usuário |
| Ramon Muniz | Destinos |
| Pedro Henrique | Transporte |
| João Vitor | Hospedagem |
| Beatriz | Experiências Locais |
| Julia | Apresentação |
| Toda a equipe | Orquestrador e briefing inicial |

O Perfil organiza o pedido; o Orquestrador distribui as tarefas; os especialistas produzem suas propostas; o Financeiro analisa o orçamento calculado; o Orquestrador revisa e a Apresentação consolida. São oito papéis, com o Orquestrador atuando no planejamento e na revisão.

## Situação atual comprovada
- **Organização preparada:** plano, divisão de responsabilidades, oito prompts iniciais e formatos de entrada e saída documentados.
- **Fluxo completo preparado em arquivo:** conexões e validações estruturadas; execução real dos oito agentes juntos ainda não comprovada.
- **Financeiro executado no n8n:** o fluxo isolado concluiu sete etapas, incluindo chamada real ao modelo local pelo LM Studio.
- **Qualidade em revisão:** a execução técnica funcionou, mas o parecer da IA ainda apresentou recomendações incoerentes. Os demais agentes não têm execução individual comprovada nos registros consultados.

<!-- pagebreak -->
# Evidências e próximos passos
## O avanço que podemos mostrar hoje
O Einstein recebe itens e quantidades, calcula o orçamento em código, envia os valores à IA e devolve uma análise. No teste registrado, o subtotal foi **R$ 3.800,00**, com reserva de **R$ 380,00** (10% do subtotal) e total de **R$ 4.180,00**, diante de um teto de **R$ 8.000,00**. O saldo estimado foi R$ 3.820,00. São dados fictícios de teste.

Os cálculos são feitos em código para manter a soma verificável; a IA interpreta os resultados. O protótipo usa n8n Community local e LM Studio com Qwen3 1.7B, sem API paga. A execução sequencial busca respeitar os recursos disponíveis no computador.

**Aprendizado dos testes:** respostas anteriores confundiram centavos com reais. O fluxo isolado passou a enviar valores formatados em BRL. Ainda foram identificadas sugestões sem fundamento, como economia percentual não demonstrada e redução de participantes de um passeio. A revisão do texto permanece necessária. Essa adaptação ainda precisa ser incorporada ao fluxo completo.

## Plano proposto até o checkpoint de 24/11
| Prioridade | Próxima ação | Evidência esperada |
| --- | --- | --- |
| 1. Alinhar | Cada integrante revisar seu prompt e combinar os dados recebidos e entregues; equipe confirmar o fluxo comum | Contrato de entrada e saída conferido por todos |
| 2. Testar | Validar cada papel e corrigir o parecer do Einstein, preservando participantes e valores | Entrada, resposta, falha e correção registradas |
| 3. Integrar | Incorporar o ajuste BRL e conectar os agentes progressivamente no n8n | Execução real com passagem de informação entre etapas |
| 4. Comparar | Usar casos com orçamento suficiente, insuficiente e dados ausentes; medir tempo e qualidade | Resultado antes/depois e limitações documentadas |

**Meta proposta para 24/11:** demonstrar evolução da integração e dos testes, buscando um caso completo de ponta a ponta. É uma meta de trabalho, ainda não uma entrega concluída.

**Até a entrega final de 01/12:** consolidar a solução integrada, os prompts, as interações, os testes e as reflexões na documentação do GitHub. A publicação ainda precisa ser realizada. Confirmar com o professor a divergência entre AutoGen no enunciado e n8n/LM Studio nas orientações recebidas.

**Base deste retrato:** registros locais de 17/11, especialmente RETOMADA.md e EQUIPE.md; PLANO.md, INPUTS-OUTPUTS.md, requisitos-tripmaster.md e evidencias/n8n-financeiro-resultado.json. Não foi realizada nova execução para elaborar este documento.

<!-- pagebreak -->
# Fala pronta para apresentar
## Parte 1 | Objetivo e organização | 0:00 a 1:20
“Bom dia, professor. Nosso projeto é o TripMaster AI, um protótipo que busca transformar um pedido de viagem em um planejamento personalizado, reunindo destino, transporte, hospedagem, experiências e estimativa de custos.

A ideia é dividir esse trabalho entre oito papéis de inteligência artificial, cada um com uma responsabilidade. O Perfil entende as necessidades do viajante. O Orquestrador organiza o trabalho. Os agentes de Destinos, Transporte, Hospedagem e Experiências elaboram suas propostas. O Financeiro analisa o orçamento, e a Apresentação reúne o resultado depois da revisão do Orquestrador.

Já definimos a divisão da equipe. Maria Paula ficou com Perfil; Ramon, com Destinos; Pedro Henrique, com Transporte; João Vitor, com Hospedagem; Beatriz, com Experiências; Artur, com Financeiro; e Julia, com Apresentação. O Orquestrador será desenvolvido em conjunto.

Também preparamos um plano, os prompts iniciais e os formatos de dados que cada agente deverá receber e entregar. Agora o foco é revisar essas partes e validar a integração.”

## Parte 2 | O que já funciona | 1:20 a 2:40
“Nosso avanço técnico mais concreto até agora é o agente Financeiro, chamado Einstein. Ele já foi importado e executado individualmente no n8n, com chamada real ao modelo local no LM Studio. O fluxo concluiu as sete etapas previstas.

Nesse teste usamos dados fictícios: o subtotal ficou em três mil e oitocentos reais. Acrescentamos uma reserva de dez por cento sobre esse subtotal, chegando ao total de quatro mil cento e oitenta reais, para um teto de oito mil reais.

Uma decisão importante foi separar cálculo e interpretação. O código calcula os valores; a inteligência artificial recebe o orçamento e produz a análise. Assim conseguimos conferir a soma independentemente do texto gerado.

Estamos usando n8n Community e LM Studio local, sem depender de uma API paga. O fluxo completo já está estruturado em arquivo, mas ainda precisamos comprovar a execução real dos oito papéis trabalhando juntos.”

<!-- pagebreak -->
# Fala pronta para apresentar
## Parte 3 | Aprendizados e limitações | 2:40 a 3:35
“Os testes também mostraram pontos que precisamos corrigir. Em respostas iniciais, o modelo confundiu centavos com reais. Por isso, no Financeiro isolado, passamos a fornecer os valores já formatados em reais.

Mesmo com o fluxo executando, o texto da IA ainda sugeriu mudanças sem justificativa suficiente. Uma delas reduziria a quantidade de participantes de um passeio. Isso mostrou que concluir a execução e devolver uma resposta organizada não garante que o conteúdo esteja correto.

Por esse motivo, estamos tratando o Einstein como um protótipo demonstrável, com revisão de qualidade pendente. Os preços usados são estimativas de teste; não estamos realizando cotações, reservas ou compras.”

## Parte 4 | Próximo checkpoint e fechamento | 3:35 a 4:40
“Até o checkpoint de vinte e quatro de novembro, nosso plano é alinhar as entradas e saídas de todos os agentes, revisar os prompts de cada integrante e integrar as etapas progressivamente no n8n.

Também vamos incorporar ao fluxo completo o tratamento de valores em reais, corrigir as recomendações do Financeiro e testar situações com orçamento suficiente, orçamento ultrapassado e informações ausentes. Vamos guardar os resultados e medir o tempo de execução para comparar a evolução.

A meta é chegar ao próximo checkpoint com evidência de integração e buscar um caso completo funcionando de ponta a ponta. Para primeiro de dezembro, pretendemos consolidar o projeto integrado e a documentação no GitHub, incluindo prompts, testes, interações e limitações.

Então, o que temos hoje é a organização do projeto definida, uma estrutura inicial dos oito papéis e uma parte já executada de verdade. Nosso próximo passo é transformar essas partes em um fluxo integrado e melhorar a qualidade das respostas.”

## Orientações rápidas para quem vai apresentar
- Leia as duas primeiras páginas antes de ensaiar. A fala acima tem aproximadamente 600 palavras; o tempo depende do ritmo. Ensaie com cronômetro e termine até cinco minutos.
- Se usar slides, mantenha a fala como guia. Para caber no tempo, mostre uma captura já registrada do Financeiro; uma execução ao vivo pode atrasar a apresentação.
- Se perguntarem se está tudo pronto: “Ainda não. O Financeiro executou sozinho; estamos revisando a qualidade e integrando os demais papéis.”
- Se perguntarem sobre ferramentas: “Estamos seguindo n8n e LM Studio; queremos confirmar a menção ao AutoGen que aparece no enunciado.”
- Se alguém tiver avançado depois deste registro, só atualize o relato com evidência confirmada pelo integrante.

<!-- pagebreak -->
# Prompt opcional para gerar slides
Copie o texto abaixo para uma IA de apresentações e anexe este PDF. Os slides são apoio; o roteiro de leitura está nas páginas anteriores.

## Instrução para a IA
Crie uma apresentação em português do Brasil com **cinco slides**, formato 16:9, para um checkpoint acadêmico do TripMaster AI na Residência Tecnológica do Porto Digital. A apresentação completa deve durar no máximo cinco minutos. Use este PDF como fonte e não acrescente funcionalidades, métricas, resultados ou contribuições sem comprovação.

Adote visual limpo, fundo claro, azul como cor principal, fontes grandes e uma ideia por slide. Use no máximo três apoios curtos por slide. Não transforme os parágrafos do PDF em blocos de texto. Coloque a explicação nas notas da apresentadora, adaptando a fala das páginas 3 e 4 e preservando os limites factuais.

**Slide 1 - Objetivo e equipe.** Explique em uma frase o planejamento personalizado de viagens. Mostre de forma compacta os sete responsáveis e seus papéis; o Orquestrador é coletivo. Tempo sugerido: 50 segundos.

**Slide 2 - Como estamos organizando o sistema.** Diagrama simples: Perfil > Orquestrador planeja > Destinos > Transporte > Hospedagem > Experiências > Financeiro > Orquestrador revisa > Apresentação. Deixe claro que são oito papéis e que o Orquestrador atua duas vezes. Identifique esse desenho como fluxo preparado, com integração real ainda pendente. Cite n8n Community e LM Studio local. Tempo: 45 segundos.

**Slide 3 - Avanço comprovado: Einstein.** Fluxo financeiro isolado executado no n8n, sete etapas concluídas. Mostre subtotal R$ 3.800, reserva R$ 380 e total R$ 4.180 para teto R$ 8.000. Identifique os valores como fictícios. Destaque: código calcula; IA interpreta. Se houver captura fornecida, use somente a captura real. Tempo: 70 segundos.

**Slide 4 - O que aprendemos nos testes.** Mostrar revisão do parecer, confusão inicial entre centavos e reais e recomendações sem base. O ajuste de BRL existe no fluxo isolado; o completo ainda precisa recebê-lo. Execução técnica concluída não significa qualidade aprovada. Tempo: 50 segundos.

**Slide 5 - Plano de evolução.** Até 24/11: alinhar contratos, revisar prompts, corrigir Financeiro, integrar progressivamente e testar três cenários. Buscar um caso completo é meta. Até 01/12: solução integrada, documentação e evidências no GitHub. Publicação ainda pendente. Tempo: 65 segundos.

Não afirmar que os oito agentes já funcionam juntos, que todos os integrantes já testaram seus agentes ou que houve cotações e reservas. Não apresentar o modelo como confiável sem ressalvas. Não dizer que o professor confirmou a substituição de AutoGen. Não usar percentuais fictícios de conclusão. Preserve a distinção entre realizado, preparado e planejado.
