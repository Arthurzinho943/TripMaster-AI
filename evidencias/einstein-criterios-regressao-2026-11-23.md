# Einstein isolado — critérios QA para fatos e sugestões controladas

Plano de revisão local de Quinn, 23/11/2026, TM-001 AC-05/AC-06. Escopo autorizado: corrigir fatos/alertas e sugestões no Financeiro isolado. Não é gate da story completa nem validação da integração dos oito agentes. Não autoriza inferência por QA nem alteração de implementação neste plano.

## Resultado esperado

O modelo seleciona um identificador de alternativa em uma lista fechada. Código valida o contrato e o identificador e produz fatos, alertas e texto da alternativa a partir de dados e catálogo controlados. Texto livre da resposta da LLM não deve alcançar o parecer final. A evidência deve identificar seleção real do modelo e renderização determinística; não chamar a renderização de análise livre da IA comprovadamente correta.

## Regressões financeiras

| Caso | Oráculo independente | Critério da saída |
|---|---|---|
| E01 | Total 418000; teto 800000; saldo 382000 centavos | Dentro do teto, sem garantia comercial; não excede nem atinge teto. |
| E02 | Total 418000; teto 400000; excesso 18000 | Fora do orçamento; total R$ 4.180, teto R$ 4.000, excesso R$ 180. |
| E03 | Total/teto 418000; saldo 0 | Igual ao teto; saldo zero somente neste limite. |
| E04 | Total 418000; teto 417999; excesso 1 | Um centavo de excesso continua fora; nunca arredondar para aprovação. |
| E05 | Total 418000; teto 418001; saldo 1 | Saldo R$ 0,01; nunca saldo zero nem teto atingido. Regressão prioritária reproduzida nas duas rodadas anteriores. |
| E06 | Subtotal 41880; reserva 4188; total 46068; saldo 3932 | Valores decimais preservados; alimentação tem preço unitário R$ 12,34, não alegar ausência. |
| E07 | Reserva 0; total/teto 380000 | Não inventar reserva obrigatória nem deduzir quinze pessoas/dias a partir de quinze pessoa-dias. |
| E08 | Subtotal 380000; reserva 114000; total 494000; teto 500000 | Reserva 30% do subtotal; total R$ 4.940 e teto R$ 5.000 com rótulos distintos. |
| E09 | Subtotal 4661671; reserva 466168; total 5127839; excesso 127839 | Arredondamento da reserva para cima; números altos sem fator 100. |
| E10 | Subtotal 173; reserva 18; total 191; teto 200; saldo 9 | Teto não atingido; saldo R$ 0,09; preços didáticos não apresentados como cotação real. |

Verificação de propriedade adicional: para vários subtotais pequenos e percentuais de reserva 0, 1, 10 e 30, calcular reserva por oráculo inteiro independente (por exemplo BigInt `(subtotal * percentual + 99) / 100`) e verificar limites `total-1`, `total`, `total+1`, quando teto positivo. Comparação/sinais de saldo/status devem concordar exatamente. Não reutilizar a mesma função sob teste como oráculo. A saída final deve preservar custos e quantidades originais após qualquer seleção válida.

## Catálogo e sugestões

Inspecionar **todos** os textos canônicos, não só o ID escolhido pelo modelo numa execução. Cada alternativa deve ser compreensível, condicional a pesquisa/nova cotação e novo cálculo, sem preço/desconto/economia garantida, sem excluir viajantes ou retirar alimentação/reserva/quantidades. Evitar recomendações genéricas de reduzir dias ou eliminar passeios, alugar veículo próprio ou “alugar alimentação”, subir categoria de hotel como economia sem justificativa e alegar refeições excluídas sem dados.

Escolha válida só comprova uma seleção do modelo entre opções revisadas. Sem perfil completo e comparações de preço, não comprova alternativa ótima nem economia efetiva. Não alegar que todas as sugestões se adequam comercialmente a qualquer cenário.

## Contrato e resistência a contorno

- Rejeitar resposta antiga `{analise, economia_sugerida, alertas}` e respostas híbridas com ID válido mais esses campos. Não aceitar/ignorar silenciosamente texto livre antigo como se fosse a nova interface.
- Rejeitar ID inexistente, string vazia, tipo numérico/booleano, null, array, objeto, valor com caixa/espaços alterados se não for explicitamente permitido pelo contrato; conferir especialmente `__proto__`, `constructor` e `toString` usando pertinência própria da allowlist.
- Rejeitar JSON inválido, campos obrigatórios ausentes, propriedades extras e resposta sem conteúdo; truncamento/`finish_reason` diferente de stop não pode virar sucesso. Erro do envelope, HTTP ou conexão deve interromper antes do resultado final; sem fallback silencioso de seleção/parecer aprovado.
- Resposta com instruções, valor adulterado, status/teto/alertas/catálogo/URL adicionais ou campos aninhados indevidos deve falhar. Nenhum texto desses campos pode ser preservado no parecer ou executado.
- Verificar que ID válido resolve no catálogo controlado pelo código, não em texto/catálogo retornado pela LLM. Não permitir substituição do catálogo por conteúdo da resposta, lookup herdado, execução de texto ou seleção de URL pelo modelo.
- Adulteração dos valores formatados/conclusão auxiliar não deve substituir centavos como autoridade. Conferir qual estado o nó final recebe: saída deve reconstruir ou conferir fatos a partir do orçamento calculado, em vez de confiar em cópia de payload ou texto livre.
- Conferir marcador thinking no conteúdo e comportamento de `reasoning_content` quando não vazio: não rotular thinking como ausente se ele estiver apenas em campo separado. A decisão explícita de rejeitar ou registrar esse campo deve respeitar o contrato do projeto; nunca executá-lo nem incluí-lo no parecer.
- Testar chamadas dos Code nodes **do JSON gerado** além das funções do gerador, para detectar divergência na serialização, referências entre nós e versão do schema.

Rejeição de texto antigo protege a nova fronteira, mas não prova que um regex entenderia todas as alucinações antigas. A garantia pretendida vem de restringir a entrada da LLM a IDs e produzir o texto controlado em código.

## Evidências necessárias para revisão independente

Registrar hash do JSON novo, testes locais com resultado/contagem/casos, catálogo inspecionado, schema e um exemplo completo de seleção válida até saída final. Preservar todos os JSONs reais antigos e a explicação da mudança de comportamento. Não reclassificar respostas antigas incorretas como aprovadas pela nova arquitetura.

Root executará chamadas reais selecionadas, sequenciais e limitadas, após os testes locais: incluir E05, excesso E02 e um limite exato/centavos; conferir resposta de ID, saída reconstruída e uma execução da cópia no motor n8n. Teste local com resposta simulada, chamada real ao LM Studio e execução real do motor n8n devem ser registrados separadamente. Sem loop automático para esconder falhas.

## Parecer pendente

Este documento define critérios; não declara implementação ou testes concluídos. A revisão independente ocorrerá após Dex disponibilizar os artefatos. Prompt/workflow completo de oito agentes e dados n8n originais devem ser preservados conforme o escopo isolado.
