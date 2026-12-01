# Teste real isolado do Financeiro — 16/11/2026

**Resultado: falhou na fidelidade dos valores.** A conexão e a saída estruturada funcionaram, mas o modelo confundiu centavos com reais nas duas respostas completas. Não considerar o Financeiro aprovado para apresentação de conteúdo sem correção e novo teste autorizado.

Modelo informado pelo coordenador: `qwen3-1.7b`, Q4_K_M, contexto 4096, LM Studio local `127.0.0.1:1234`. Prompt atual de `../prompts/06-financeiro.md`, schema atual `schemas.financeiro`, temperatura 0,7, top_p 0,8, saída máxima 550 tokens, `/no_think`, timeout 120 s. Nenhum prompt, modelo ou workflow foi alterado neste teste. Nenhuma chamada paga ou paralela.

Os custos enviados eram fixtures didáticas, não preços consultados: transporte R$350 + hospedagem R$1.800 + passeios R$450 + alimentação R$1.200 = R$3.800; reserva de 10% R$380; total **R$4.180,00**, calculado em código.

| Caso | HTTP / JSON / contrato | Tempo | Avaliação semântica |
|---|---|---|---|
| F01: total 418000 centavos, teto 800000 centavos | 200 / válido / aceito | 75,586 s | Falhou. Escreveu **R$418.000** e **R$800.000**, em vez de R$4.180 e R$8.000. Identificou corretamente a relação dentro do teto, mas inventou falta de transporte apesar do item presente. Sugeriu acrescentar passeio como economia. |
| F02: mesmo total, teto 400000 centavos | 200 / válido / aceito | 55,246 s | Falhou. Identificou que excede o teto, mas escreveu **R$418.000**, **R$400.000** e excedente de **R$18.000**, em vez de R$4.180, R$4.000 e R$180. Também questionou a reserva apesar de ela constar na entrada. |
| F03: alimentação ausente | Sem resposta coletada | Não apurado | O script já havia iniciado a chamada quando chegou a ordem de interromper após F02. O processo foi cancelado com Ctrl+C; não houve resultado coletado ou repetição. Não avaliar como sucesso ou falha de conteúdo. |

Foram **duas respostas completas** e **uma terceira chamada iniciada/cancelada**. Não afirmar que F03 nunca foi enviada. Não houve tentativa adicional após a interrupção. O teste da ausência de alimentação continua sem avaliação.

## O que estes resultados comprovam

- A API local respondeu às duas primeiras chamadas com JSON aceito pelo validador atual.
- O modelo preservou a comparação relativa dentro/fora, mas apresentou valores monetários **100 vezes maiores**.
- O schema protege estrutura e tipos; não verifica que um número escrito em texto corresponde aos centavos da entrada.
- Os cálculos determinísticos de custo continuam corretos neste teste; a análise textual do Financeiro é que divergiu. O teste não executou a integração completa nem importou o workflow no n8n.

## Limitação factual anterior

Antes desta rodada, o coordenador relatou um smoke test real com a pergunta “Qual e a capital de Pernambuco? /no_think”, ao qual o modelo respondeu **“São Paulo”**, em 4,412 s, com término normal. A resposta correta é Recife. Esse resultado não foi repetido nem observado diretamente por este script; fica registrado como evidência relatada pelo coordenador, distinta dos dois casos Financeiros coletados aqui.

## Próxima correção proposta, ainda não aplicada

Fornecer também valores BRL formatados deterministicamente ou impedir reprodução de dinheiro na análise textual, preservando a tabela autoritativa do código. Depois, repetir somente os casos afetados com autorização e avaliar o conteúdo, não apenas o JSON. Isso é hipótese de correção; não há evidência de que já resolva o erro. A escolha do modelo continua provisória.

Os envelopes, requests, entradas e respostas brutas estão em [teste-financeiro-real.json](teste-financeiro-real.json). O procedimento executado está em [testar-financeiro-real.mjs](../scripts/testar-financeiro-real.mjs). Uma amostra pequena e sem repetição não mede confiabilidade geral.
