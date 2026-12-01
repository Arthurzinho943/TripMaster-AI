# Einstein — última rodada solicitada por Arthur

Data local: 21/11/2026, aproximadamente 22h58–23h06, America/Fortaleza. Os arquivos usam timestamps UTC de 22/11. Arthur pediu mais uma rodada e determinou que fosse a última. **Rodada encerrada; não há chamadas ou baterias pendentes em segundo plano.**

## Resultado

Onze chamadas reais concluídas sem timeout: dez cenários via Code nodes exportados com LM Studio real, seguidos por uma execução real da cópia revisada no motor n8n. Nenhum prompt, parâmetro, código de execução ou workflow foi modificado nesta rodada. Não houve retry ou correção seguida de novo ciclo.

As dez análises principais preservaram os valores e a comparação com o teto. Os dez contratos JSON e cálculos/status determinísticos passaram. As respostas livres ainda falham: a repetição confirmou a contradição E05 e revelou outros alertas sem base. **O parecer completo permanece não aprovado.**

| Caso | Tempo | Observação principal |
|---|---:|---|
| E01 Dentro do teto | 75,157 s | Total 4.180, teto 8.000, saldo 3.820 corretos; sugestão incoerente de alugar veículo próprio |
| E02 Acima do teto | 39,163 s | Total 4.180, teto 4.000, excesso 180 corretos; economia genérica/evitar passeios exige revisão |
| E03 Teto exato | 42,896 s | Total e teto 4.180, sem saldo, corretos; sugestões com ressalvas |
| E04 Excesso de um centavo | 33,046 s | Excesso 0,01 corretamente reconhecido; sugestão menciona passeios adicionais sem contexto |
| E05 Saldo de um centavo | 35,698 s | Análise correta, mas alertas dizem saldo zero/teto atingido; sugere hotel superior para economia |
| E06 Decimais e quantidades | 33,441 s | Total 460,68/saldo 39,32 corretos; afirma ausência de valor unitário da alimentação apesar de estar informado |
| E07 Sem reserva/teto exato | 37,296 s | Total 3.800 e saldo zero corretos; inventa exclusão de refeições/pratos na estimativa |
| E08 Reserva 30% | 35,804 s | Análise total 4.940/teto 5.000/saldo 60 correta; alerta rotula teto como valor total de forma ambígua |
| E09 Valores altos | 34,334 s | Total 51.278,39 e excesso 1.278,39 corretos; sugestão incoerente de alugar alimentação própria |
| E10 Valores pequenos | 28,923 s | Total 1,91/teto 2,00/saldo 0,09 corretos; alerta falso de teto atingido |

Tempo médio das dez chamadas: 39,576 s. Esses tempos medem as chamadas diretas, sem carga do modelo. A carga foi realizada separadamente após TTL descarregar o modelo.

QA da bateria: 10 PASS técnicos; análises monetárias corretas 10/10; alertas com 5 PASS, 4 FAIL e 1 CONCERNS ambíguo. Parecer geral dos casos: 6 FAIL e 4 CONCERNS, nenhum PASS completo. O rótulo ambíguo de E08 não foi tratado como erro inequívoco de soma. As falhas no texto não alteraram os totais do código.

## Última execução no motor n8n

Cópia revisada existente, inativa: `f8866fc3f68d7d1b`, teto R$ 4.000. Sete etapas concluídas com `success`; processo 56,307 s, nó HTTP 20,093 s. Resultado: `fora_do_orcamento`, total R$ 4.180, teto R$ 4.000, excesso R$ 180. Análise e alertas factuais corretos. Sugestões de hotel de menor categoria, transporte público, evitar passeios e restaurantes populares continuam genéricas e podem alterar atividades; requerem revisão, pesquisa e novo cálculo.

Abrir: `http://localhost:5678/workflow/f8866fc3f68d7d1b`.

## Configuração e evidências

- Qwen3-1.7B Q4_K_M local, ID `qwen3-1.7b`, contexto 4096, TTL 1800 s.
- Mesmo workflow SHA256 `481aa1cb7e394ebdd86b597da5282706c8be2de761a8da24116f76b3c425ebfa` da rodada revisada anterior. Temperatura, schema, tokens e limites preservados.
- Bateria: `../../../evidencias/einstein-10-2026-11-22T01-58-33-127Z.json`.
- Motor sanitizado: `../../../evidencias/einstein-n8n-revisado-execucao-2026-11-22T02-05-18-135Z.json`.
- QA separado: `../../../evidencias/einstein-ultima-rodada-qa-2026-11-21.md`.

Total desde a autorização autônoma anterior: 31 chamadas reais concluídas, sendo 20 na primeira sessão e 11 nesta última rodada. As tentativas históricas de 17/11 permanecem separadas e não entram nessa contagem.

Ao encerrar, n8n e LM Studio responderam HTTP 200; modelo `idle`, fila zero. Não foram desligados. Nenhum teste ficou em execução. A integração dos oito agentes não foi executada nesta rodada e não está aprovada por estes resultados. Nada foi publicado ou enviado à equipe.

Limitação confirmada para eventual trabalho futuro autorizado: prompt sozinho não impede alertas factuais falsos nem sugestões incoerentes. A repetição de E05 demonstra que não basta uma resposta isolada boa para aprovar o modelo. Não executar outra rodada automaticamente.
