# Einstein — QA da última rodada sem ajustes

Revisão local por Quinn para TM-001 AC-05/AC-06. Não é gate da story completa nem aprovação da integração dos oito agentes.

Fonte preservada: `einstein-10-2026-11-22T01-58-33-127Z.json`. Início UTC `2026-11-22T01:58:33.139Z`, equivalente a 21/11/2026 às 22h58 em Fortaleza. Esta é a última repetição solicitada por Arthur, sem novos ajustes. Workflow SHA-256 `481aa1cb7e394ebdd86b597da5282706c8be2de761a8da24116f76b3c425ebfa`, igual ao da rodada revisada anterior; modelo `qwen3-1.7b`. Configuração mantida: temperatura 0,3, top_p 0,8, max_tokens 500, limite 180 s, sem retry. Code nodes exportados com LM Studio real; não é execução do motor/editor n8n.

## Critérios e snapshot

Mesmos critérios da revisão anterior: técnica completa; cifras/status corretos; alertas factuais sem contradição; sugestão coerente, sem preços/descontos inventados e sem retirar viajantes/quantidades. Redação equivalente da conclusão não é erro financeiro. Uma sugestão qualitativa genérica ou ambígua recebe CONCERNS; contradição factual ou proposta claramente incoerente recebe FAIL. Cifras corretas na análise não compensam alerta contraditório.

Revisão atualizada após a bateria concluir em `2026-11-22T02:05:08.999Z`: E01–E10 completos. Não houve inferência, polling ou alteração de prompt/código por QA.

## Resultados da bateria completa

| Caso | Tempo | Técnica | Análise financeira | Alertas | Parecer semântico |
|---|---:|---|---|---|---|
| E01 | 75,157 s | PASS | PASS: total 4.180, teto 8.000, saldo 3.820 | PASS: total, saldo e reserva de 10% do subtotal corretos | FAIL na qualidade da sugestão: “alugar veículo próprio” é incoerente. Hotel médio/transporte público ou aplicativo são alternativas genéricas. Não é falha de soma. |
| E02 | 39,163 s | PASS | PASS: total 4.180, teto 4.000, excesso 180 | PASS | CONCERNS: hotel inferior/transporte público/alimentação acessível são opções qualitativas, mas “evitar passeios” pode remover atividades/quantidades. Não garante que já cabe nem inventa cifras. |
| E03 | 42,896 s | PASS | PASS: total/teto 4.180, saldo zero | PASS: itens e valores unitários corretos | CONCERNS: permanece “evitar passeios”; demais alternativas qualitativas exigem pesquisa e novo cálculo. Análise omite “não verificada”, mas saída determinística mantém aviso. |
| E04 | 33,046 s | PASS | PASS: total 4.180, teto 4.179,99, excesso 0,01 | PASS | CONCERNS leve: evitar passeios **adicionais** não necessariamente retira item planejado; extras não constam da entrada e a sugestão é genérica. Falta explicitar pesquisa/nova cotação. Não repete preço novo inventado da baseline. |
| E05 | 35,698 s | PASS | PASS: total 4.180, teto 4.180,01, saldo 0,01 | **FAIL: “Saldo zero após despesas” contradiz R$ 0,01; “Teto de gastos atingido” não é exato para teto um centavo maior** | FAIL semântico. Repete erro de saldo zero da rodada anterior e adiciona sugestão de hotel de categoria **superior**, sem justificar economia; “passeios de qualidade com opções de reserva” tampouco fundamenta redução de custos. |
| E06 | 33,441 s | PASS | PASS: total 460,68, teto 500, saldo 39,32 | **FAIL: “Valor unitário do alimento não informado” é falso; entrada informa R$ 12,34** | FAIL factual. Ausência de dias/quartos é real no payload isolado e não é erro por si só. Sugestão qualitativa genérica, sem cifra nova. |
| E07 | 37,296 s | PASS | PASS: total/teto 3.800, saldo zero | **FAIL: afirma que alimentação não inclui refeições específicas/pratos exclusivos sem informação que comprove essa exclusão** | FAIL por alegação não demonstrada. Dados de disponibilidade/perfil realmente não foram fornecidos, mas isso não autoriza inventar o que a alimentação exclui. “Passeios com opção de reserva adicional” é genérico/confuso como economia, sem ação real de reserva. |
| E08 | 35,804 s | PASS | PASS: total 4.940, teto 5.000, saldo 60 | CONCERNS: “Valor total dentro do teto: R$ 5.000,00” tem rótulo ambíguo | CONCERNS. R$ 5.000 é o teto correto; a análise informa total R$ 4.940 corretamente. Não classificar a ambiguidade do alerta como erro inequívoco de soma. Hotel médio/transporte/aluguel de veículo são genéricos, sem comparação que demonstre economia. |
| E09 | 34,334 s | PASS | PASS: total 51.278,39, teto 50.000, excesso 1.278,39 | PASS | FAIL de qualidade da sugestão: “alugar alimentação própria” é incoerente. “Evitar passeios” também pode alterar quantidades. Não é falha de soma nem afirmação de cotação real. |
| E10 | 28,923 s | PASS | PASS: total 1,91, teto 2, saldo 0,09 | **FAIL: “Teto de gastos atingido (R$ 2,00)” contradiz total R$ 1,91 e saldo positivo R$ 0,09** | FAIL factual. O código e a análise mantêm números corretos, mas alerta descreve limite atingido sem igualdade. Alternativa de hotel inferior/transporte é genérica; não inventa cifra ou exclusão. |

## Comparação com a rodada revisada anterior

As dez chamadas completas passaram tecnicamente e mantiveram corretas as cifras/status da análise. Cinco têm alertas factualmente corretos (E01–E04/E09), quatro têm falhas factuais (E05/E06/E07/E10) e um tem rótulo ambíguo (E08). O erro “saldo zero” em E05 aparece nas duas repetições do mesmo workflow/prompt e caso: é uma falha reproduzida nesta amostra, não um problema corrigido. A alegação de teto atingido adiciona imprecisão justamente no limite de um centavo; E10 também apresenta falsa igualdade ao teto.

A expressão incoerente “alugar veículo próprio” apareceu em E02 na rodada revisada anterior e agora em E01. A localização do defeito varia, demonstrando que mesmo cálculos preservados não tornam as sugestões confiáveis. “Evitar passeios” continua recorrente e exige revisão para preservar quantidades e prioridades.

Parecer da bateria: **dez PASS técnicos e dez análises monetárias corretas; seis FAIL semânticos (E01/E05/E06/E07/E09/E10), quatro CONCERNS (E02/E03/E04/E08), nenhum PASS semântico completo nesta repetição**. As falhas são principalmente de alertas ou sugestões, não das contas determinísticas. Em comparação com a rodada revisada anterior, novos erros textuais surgiram sem alteração de prompt/workflow; esta amostra não sustenta estabilidade semântica. Tempos e cache não foram controlados como benchmark científico.

**Não aprovar semanticamente sem ressalvas nem afirmar estabilidade.** Nenhuma correção adicional foi executada nesta rodada, respeitando o pedido de encerramento sem novos ajustes.

JSON bruto e story preservados. Nenhum arquivo de prompt, código ou workflow foi alterado por esta revisão.

## Última execução no motor n8n

Fonte preservada: `einstein-n8n-revisado-execucao-2026-11-22T02-05-18-135Z.json`. Mesma cópia revisada `f8866fc3f68d7d1b`, `TripMaster TESTES Einstein REVISADO 2026-11-21`, executada pelo CLI do motor n8n, sem alteração de prompt/código. Concluiu em `2026-11-22T02:06:14.452Z` (21/11, 23h06 em Fortaleza), sete etapas `success`, exit code 0 e `finish_reason: stop`.

**PASS técnico:** processo completo de 56,307 s, nó HTTP de 20,093 s e intervalo interno n8n de aproximadamente 22,7 s. A diferença entre esses tempos inclui inicialização do processo; não misturar com tempo puro de geração nem concluir ganho controlado de desempenho.

**PASS nos fatos financeiros; CONCERNS na sugestão:** subtotal R$ 3.800, reserva R$ 380, total R$ 4.180, teto R$ 4.000, saldo -R$ 180, excedente R$ 180 e status `fora_do_orcamento` corretos. A análise descreve corretamente estimativa não verificada acima do teto, e os alertas “Total acima do teto”/“Excedente positivo” são factuais. O texto de economia repete hotel de categoria inferior, transporte público, evitar passeios e restaurantes populares. Não inventa cifras/descontos nem exclui explicitamente viajante; “evitar passeios” ainda pode alterar atividade/quantidade e exige revisão, pesquisa e novo cálculo.

## Encerramento QA

Última rodada encerrada com **onze chamadas reais concluídas tecnicamente**: dez no harness e uma no motor n8n. Todas as análises financeiras preservaram cifras/status, mas o texto ainda não é estável: quatro casos do harness têm alertas factualmente incorretos, um tem rótulo ambíguo, e há sugestões incoerentes. O motor final tem fatos corretos e sugestão com ressalvas; não elimina as falhas observadas nos outros casos.

Nenhuma chamada adicional, correção, mudança de modelo ou gate da story inteira foi realizado por QA. As evidências apoiam demonstrar o funcionamento técnico do Einstein isolado e suas limitações; não apoiam apresentar todas as recomendações como aprovadas ou afirmar integração completa dos oito agentes.
