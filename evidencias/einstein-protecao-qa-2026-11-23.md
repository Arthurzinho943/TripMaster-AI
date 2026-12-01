# Einstein isolado — revisão independente das proteções

Quinn, 23/11/2026. Escopo: pontos 1 (fatos/alertas) e 2 (sugestões) autorizados por Arthur, TM-001 AC-05/AC-06. Não é gate da story inteira nem validação dos oito agentes.

Workflow inspecionado: `../workflows/tripmaster-financeiro.n8n.json`, SHA-256 `f77ce301ab26e2801e44bed9fdb70146bd74fd2356e7e604e961f9babe10e18c`. Fonte: `../scripts/gerar-financeiro.mjs`. Harness e regressões: `../scripts/testar-einstein-10.mjs` e `../scripts/testar-einstein-protecao.mjs`. QA não executou o gerador nem alterou implementação.

## Parecer local antes das chamadas reais

**Sem bloqueadores identificados para a bateria real limitada de Root.** A fronteira mudou: a LLM seleciona `alternativa_id`; análise, alertas e texto de sugestão são renderizados pelo código. Isso resolve a possibilidade de prosa inventada da LLM chegar diretamente ao parecer, sem alegar que o modelo passou a fazer análise financeira livre confiável.

- Schema interno exige somente `alternativa_id`, string enumerada entre opções elegíveis, e rejeita propriedades extras.
- O nó 06 recompõe fatos, catálogo e schema a partir de `orcamentoCalculado`; não usa catálogo/schema/conclusão adulterados no pedido enviado ao modelo. A validação existente rejeita JSON inválido, truncamento, erro do envelope, campos extras e formato antigo. `Object.hasOwn` evita lookup de propriedades herdadas. ID inválido não aciona alternativa padrão silenciosa.
- `revisao_humana` é um ID válido que precisa ser selecionado explicitamente. O nó 07 rejeita estado sem seleção validada no caminho normal. Um status financeiro favorável não converte falha do contrato em execução aprovada.
- Análise e alertas dependem dos centavos calculados; igualdade do teto só ocorre com saldo zero. Reserva se refere ao subtotal. Alimentação ausente é distinguida de alimentação com valor zero; os novos alertas não inventam preço unitário ausente, exclusão de refeições ou limites por categoria.
- Inspecionados todos os três textos canônicos: hospedagem equivalente preserva capacidade/quantidades e pede confirmar preço/disponibilidade/recalcular; passeio equivalente preserva participantes/quantidades/preferências e pede confirmação/recalcular; revisão humana preserva viajantes/quantidades/alimentação/reserva e reconhece ausência de economia comprovada. Nenhum sugere excluir pessoas, eliminar atividades, aumentar categoria de hotel como economia, desconto inventado ou expressão incoerente de aluguel.
- Categorias de hospedagem/passeio com subtotal zero não tornam suas alternativas elegíveis. Descrições livres dos itens não entram no pedido ao modelo. O resultado e as notas explicam seleção da IA versus texto/fatos do código, mantendo rastreio da seleção real em `interacoes` e `protecao`.

## Verificação independente executada

1. `node scripts/testar-einstein-protecao.mjs`: **27/27 PASS**, nós Code serializados do JSON. Evidência gerada pelo próprio script em `einstein-protecao-regressoes-2026-11-23.json`, com hash acima. Inclui respostas antigas, campos extras, catálogo adulterado, IDs desconhecidos/herdados, IDs inaplicáveis, erro/truncamento/JSON inválido, presença versus ausência de alimentação, instrução hostil na descrição e bloqueio de saída sem seleção.
2. `node scripts/testar-einstein-10.mjs` sem `--executar`: **10/10 oráculos financeiros PASS**, sem inferência.
3. Verificação QA adicional, sem modificar arquivos de implementação: **131/131 casos de propriedade PASS** nos nós serializados. Usados subtotais de 1, 2, 3, 9, 10, 29, 99, 100, 101, 333 e 10001 centavos; percentuais 0, 1, 10 e 30; tetos `total-1`, `total`, `total+1`, descartando teto zero. Reserva conferida por BigInt `(subtotal * percentual + 99) / 100`, independente da função financeira. Conferidos total/saldo/status, alerta de igualdade exclusivamente no saldo zero e preservação dos itens/quantidades até saída final.

Essas contagens são verificações locais com respostas simuladas, não chamadas reais do modelo nem execuções do motor n8n. QA não fez inferência.

## Limites da conclusão

O orçamento calculado em código é a fronteira confiável do fluxo isolado. A revisão não garante integridade contra alguém que reescreva manualmente os nós ou adultere esse próprio estado confiável. O catálogo usa dados limitados de categorias/custos; não comprova que a alternativa selecionada é ótima, comercialmente viável ou apropriada a um perfil completo. Condições equivalentes e preservação de quantidade são requisitos da pesquisa proposta, não disponibilidade confirmada.

O validador compartilhado rejeita thinking inserido no `content`; um campo separado `reasoning_content` não vazio não é rejeitado explicitamente. Esse campo não alimenta os três textos públicos nem vira instrução executada. Não bloqueia esta proteção de fatos/sugestões; não afirmar que sua ausência foi validada genericamente.

Falhas antigas permanecem falhas históricas; a nova arquitetura não reaprova seus textos retroativamente.

## Cinco chamadas reais — regressões selecionadas

Fonte preservada: `einstein-10-2026-11-23T13-10-48-314Z.json`, concluída em `2026-11-23T13:12:54.459Z`, mesmo hash do workflow inspecionado acima. São chamadas reais ao LM Studio usando os Code nodes exportados, não cinco execuções do motor n8n.

Todas retornaram HTTP 200, `finish_reason: stop`, contrato aceito, cálculos/status corretos e fatos renderizados conferidos, sem erro registrado. A LLM selecionou `comparar_hospedagem_equivalente` nos cinco casos; a sugestão final é o texto canônico revisado, gerado pelo código após validação do ID.

| Caso | Tempo | Resultado verificado e comparação histórica |
|---|---:|---|
| E02 | 28,600 s | Total R$ 4.180 acima do teto R$ 4.000, excesso R$ 180 e reserva R$ 380 sobre subtotal R$ 3.800 corretos. Não há sugestão incoerente de alugar veículo próprio nem retirada de pessoas/passeios. |
| E05 | 18,377 s | Total R$ 4.180 abaixo do teto R$ 4.180,01, saldo R$ 0,01 também no alerta. **Regressão prioritária corrigida nesta execução:** sem falso saldo zero, teto atingido ou sugestão de hotel superior. |
| E06 | 17,750 s | Total R$ 460,68, saldo R$ 39,32, subtotal R$ 418,80 e reserva R$ 41,88 corretos. Nenhum alerta falso de preço unitário da alimentação ausente nem percentual esperado de passeio inventado. |
| E09 | 30,658 s | Total R$ 51.278,39, teto R$ 50.000, excesso R$ 1.278,39 e reserva arredondada R$ 4.661,68 corretos. Sem expressão incoerente de alugar alimentação ou reduzir duração. |
| E10 | 30,722 s | Total R$ 1,91, teto R$ 2, saldo R$ 0,09 também no alerta; reserva de R$ 0,18 sobre subtotal R$ 1,73. Não afirma teto atingido nem orçamento excedido com saldo positivo. |

**PASS local nos pontos 1 e 2 para as cinco saídas observadas:** fatos/alertas coerentes e sugestão elegível com preservação do grupo/quantidades, pesquisa/recalcular e economia não garantida. A fonte real da prosa é o código, não um novo acerto de geração livre da LLM.

A mesma seleção em cinco casos não demonstra escolha ótima, raciocínio adaptativo, superioridade de hospedagem como economia ou consistência geral do modelo. Todas as entradas mantêm hospedagem positiva e o catálogo é reduzido; sem perfil e cotações, a adequação continua pendente de revisão humana. Os valores minúsculos de E10 são um teste financeiro artificial, não preços realistas para recomendar hospedagem.

## Execução da cópia protegida no motor n8n

Fonte preservada: `einstein-n8n-protegido-execucao-2026-11-23T13-13-09-191Z.json`, workflow `0fa529ae5980bfdf`. Execução real pelo CLI do motor n8n, concluída em `2026-11-23T13:13:52.842Z`, exit code 0, sete etapas `success`. Processo completo de **43,640 s**, nó HTTP de **12,374 s**, intervalo interno n8n de aproximadamente **14,8 s**. Tempos têm escopos diferentes e não comprovam ganho isolado de inferência.

Resposta real do modelo: `{"alternativa_id":"comparar_hospedagem_equivalente"}`, `finish_reason: stop`. Seleção validada e renderizada no catálogo local. Subtotal R$ 3.800, reserva R$ 380 sobre subtotal, total R$ 4.180, teto R$ 4.000, excesso R$ 180 e status `fora_do_orcamento` corretos. Alertas e análise preservam esses fatos. Sugestão exige pesquisar hospedagem equivalente, preservar capacidade/quantidades, confirmar preço/disponibilidade e recalcular, sem economia garantida. Metadados `protecao` e `autoridade` identificam fatos do código, ID escolhido pela IA e adequação humana pendente.

**PASS no escopo local de fatos/alertas e sugestões controladas também no motor n8n.** Não há sugestão de remover viajantes, prazo ou custos essenciais nem cifra nova. A mesma opção escolhida novamente não comprova melhor alternativa; as limitações de contexto e catálogo acima continuam aplicáveis.

## Parecer final deste escopo

**Pontos 1 e 2 aprovados para a versão isolada inspecionada, dentro do contrato restrito e das evidências desta sessão.** Conferidos 27 testes de regressão, dez oráculos de custo e 131 propriedades monetárias locais; cinco chamadas reais no harness e uma execução real da cópia no motor n8n concluídas com fatos/alertas coerentes e sugestão renderizada do catálogo elegível. E05 preservou saldo de um centavo na análise e no alerta, eliminando a contradição reproduzida anteriormente neste caso.

Aprovação significa impedir texto livre não validado da LLM de gerar os fatos/alertas/sugestões públicos e demonstrar o caminho restrito funcionando. **Não aprova escolha ótima, adequação comercial, economia comprovada, estabilidade geral da IA, story completa ou integração dos oito agentes.** A autoria da prosa agora é determinística; o papel efetivo da IA é selecionar ID. Nenhuma chamada adicional ou ajuste foi iniciado por QA; evidências antigas e atuais brutas preservadas. Revisão encerrada.
