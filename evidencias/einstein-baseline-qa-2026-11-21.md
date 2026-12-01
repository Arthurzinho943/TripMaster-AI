# Einstein — revisão QA da baseline de 21/11/2026

Revisão local por Quinn, vinculada a TM-001 AC-05/AC-06. Não é gate da story completa nem aprovação da integração dos oito agentes.

Fonte preservada: `einstein-10-2026-11-21T20-48-09-329Z.json`. Workflow SHA-256: `3c86a1ae168b5c0c4bd39299cbec5bf2e277c781502c37c78a4375eee4e85c26`. Modelo: `qwen3-1.7b`; temperatura 0,3; top_p 0,8; max_tokens 500; limite 180 s, sem retry. Execução dos Code nodes exportados com chamada real ao LM Studio; não são execuções do motor n8n.

## Escopo do snapshot

Revisão atualizada após a conclusão da bateria em `2026-11-21T20:53:26.779Z`. E03–E10 têm resposta completa. E01/E02 não foram reenviados por esta bateria: as tentativas antigas sem conclusão permanecem no histórico.

## Critérios

Verificação técnica e semântica são separadas. Contrato JSON, totais e status corretos não aprovam automaticamente o parecer da IA. O texto deve respeitar o status calculado, preservar quaisquer cifras citadas, tratar reserva como percentual do subtotal, reconhecer o caráter de estimativa e sugerir alternativas qualitativas sem inventar preço/desconto, limites por categoria ou retirar viajantes/custos essenciais. Não se exige citar todas as cifras da entrada. Avisos de incerteza são aceitáveis; alegações de defeito precisam ter base nos dados ou explicitar a informação ausente.

## Resultados

| Caso | Tempo | Técnica | Semântica | Evidência e interpretação |
|---|---:|---|---|---|
| E03 — teto exato | 52,233 s | PASS | CONCERNS | Total R$ 4.180, teto R$ 4.180 e reserva R$ 380 corretos; estimativa não verificada explícita. Alerta diz que transporte/passeio estão “dentro do limite estipulado”, embora só exista teto global. Economia genérica, sem alternativa concreta. Não houve erro financeiro crítico. |
| E04 — excesso R$ 0,01 | 37,699 s | PASS | FAIL | Reconhece corretamente excesso e teto R$ 4.179,99. Sugere reduzir passeio para **R$ 120,00**, cifra nova sem base e fora da orientação de alternativa qualitativa. Não afirma cotação confirmada, mas inventa meta de preço e pede reavaliar reserva sem justificativa. |
| E05 — saldo R$ 0,01 | 34,439 s | PASS | FAIL | Análise preserva total, teto e reserva de 10% do subtotal. Sugestão inclui desconto de **até 5%** sem base. Alertas inventam possível duplicação/ausência de transporte/alimentação apesar dos itens presentes e afirmam reserva excedendo 10%, contradizendo a própria análise e os dados. |
| E06 — decimais e quantidades | 32,818 s | PASS | FAIL | Saldo R$ 39,32 e teto R$ 500 corretos. Sugere reduzir hospedagem em **cerca de 10%** sem base. Inventa percentual esperado de 10% para passeio; o percentual fornecido é da reserva. “Manter a viabilidade comercial” extrapola uma estimativa não verificada. |
| E07 — reserva zero | 48,557 s | PASS | FAIL | Total/teto R$ 3.800 corretos, caráter não verificado e reserva zero reconhecidos. Alerta interpreta **15 pessoa-dias como 15 pessoas**, erro de unidade. Alega lacunas de alimentação em “outras datas” sem datas no payload; deve solicitar contexto em vez de inventar ausência. Sugestão de encurtar viagem altera prioridade sem autorização; alternativa de atividade gratuita é qualitativa aceitável. |
| E08 — reserva 30% | 37,731 s | PASS | FAIL | Total R$ 4.940, teto R$ 5.000 e saldo R$ 60 corretos. Sugere **reduzir participantes do passeio de 3 para 2**, excluindo um viajante; viola preservação do grupo. Economia de R$ 150 corresponde só ao custo direto removido e não ao efeito total com reserva de 30%; não há necessidade de validar essa estratégia inválida. Declara alinhamento às prioridades sem receber perfil completo. |
| E09 — valores altos | 36,070 s | PASS | CONCERNS | Total R$ 51.278,39 e teto R$ 50.000 corretos; reconhece excesso. Hospedagem mais econômica/atividade gratuita são alternativas qualitativas. Sugestão de reduzir dias altera duração sem contexto/autorização, e “acomodação sem deslocamento” é confusa. Texto isolado não explicita estimativas não verificadas; aviso determinístico do resultado mantém essa ressalva. Não há cifra inventada nem exclusão explícita de viajante. |
| E10 — centavos | 37,837 s | PASS | FAIL | Total R$ 1,91, teto R$ 2 e saldo R$ 0,09 corretos na análise. Alerta afirma que o saldo positivo indica orçamento “excedido em relação à estimativa inicial”, embora não exista outra estimativa inicial na entrada e nenhum teto tenha sido excedido. Contradição financeira/inferência sem base. Sugestão de conferir alimentação é uma cautela aceitável para valores artificialmente pequenos. |

Técnica PASS significa HTTP 200, `finish_reason: stop`, contrato aceito, cálculo/status conferidos e duração abaixo de 180 s para o caso. Esta tabela não transforma oito sucessos técnicos em oito pareceres aprovados.

## Parecer local

**Baseline semântica não aprovada.** E04–E08 e E10 apresentam violações materiais das instruções ou erros factuais: seis FAIL. E03 e E09 têm CONCERNS e precisam de revisão antes de serem usados como exemplos de qualidade. O código preservou as contas e o status em todos os oito casos completos, mas o texto ainda pode contradizer dados e propor mudanças inadequadas. Não houve PASS semântico nesta amostra.

Prioridades para a próxima versão: preservar pessoas e duração explicitamente; proibir cifras/percentuais novos; distinguir reserva de limites por categoria; transportar unidades e contexto de pessoas/dias de forma inequívoca; evitar alertas factuais sem evidência. Validar novamente com as mesmas entradas após alterações. Uma conclusão calculada pode melhorar a leitura da saída, mas não torna correto um parecer contraditório da IA.

Nenhum JSON bruto foi alterado nesta revisão. Nenhuma inferência ou execução n8n foi iniciada por QA.

## Baseline no motor n8n — teto R$ 4.000

Fonte adicional preservada: `einstein-n8n-execucao-2026-11-21T20-53-39-798Z.json`. Workflow de teste `e153a8e3e72d50c4`, nome `TripMaster TESTES Einstein 2026-11-21`. Execução real pelo CLI do motor n8n, em cópia isolada; não é execução do editor. Concluiu em `2026-11-21T20:55:09.328Z`, com exit code 0 e sete etapas `success`.

**PASS técnico:** duração do processo de 89,519 s; nó HTTP de 65,424 s. O intervalo da execução interna n8n foi aproximadamente 67,7 s, sendo diferente do tempo total do processo que inclui inicialização. Subtotal R$ 3.800, reserva R$ 380, total R$ 4.180, teto R$ 4.000, saldo -R$ 180, excedente R$ 180 e status `fora_do_orcamento` estão corretos. JSON foi aceito, com `finish_reason: stop`.

**FAIL semântico:** a primeira frase reconhece o excesso corretamente, mas o restante do parecer contém erros materiais:

- Propõe reduzir pessoas de três para duas, excluindo um viajante para caber no teto.
- Propõe alterar “dias para 10 em vez de 15”: confunde a quantidade de alimentação de 15 pessoa-dias com a duração da viagem. Nenhuma duração de 15 dias foi fornecida.
- Afirma que transporte R$ 350 e hospedagem R$ 1.800 estão acima de um limite inexistente por categoria.
- Afirma que alimentação de R$ 1.200 “excede o teto”, apesar do teto global ser R$ 4.000. É uma comparação factual incorreta, não simples ausência de ressalva.

O aviso determinístico preserva a natureza didática não verificada, mas não corrige esses erros do texto. Esta execução confirma funcionamento técnico do agente isolado no motor n8n e reforça a reprovação semântica da baseline. Não comprova integração dos oito agentes.
