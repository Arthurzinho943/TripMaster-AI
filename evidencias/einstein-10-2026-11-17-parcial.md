# Testes reais Einstein — resultado parcial de 17/11/2026

Story: TM-001, AC-05 e AC-06. Dez casos preparados e conferidos em código contra totais esperados explícitos. Isso não é aprovação de dez respostas da IA.

## Procedimento

`../scripts/testar-einstein-10.mjs` executa os Code nodes exatos do workflow isolado exportado, fazendo a chamada real ao LM Studio. Não representa dez execuções no motor/editor n8n. Prompt, modelo e workflow não foram alterados. Nenhuma API paga foi usada.

## Preparação real

- Aplicativo aberto, porém servidor parado e nenhum modelo carregado na primeira verificação (`lms ps --json`: `[]`; `lms server status`: parado).
- Modelo Qwen3-1.7B Q4_K_M existente, sem download. Carregado com contexto 4096, identificador `qwen3-1.7b`, TTL 1800; aproximadamente 2 min 27 s de carga.
- Servidor iniciado em `127.0.0.1:1234`. A configuração carregada informa `parallel: 4`, mas o script envia apenas uma chamada por vez.

## E01 — orçamento suficiente

Entrada: teto R$ 8.000, subtotal R$ 3.800, reserva R$ 380, total R$ 4.180. Cálculo e status conferidos antes da chamada.

**Resultado: timeout; nenhuma resposta completa coletada.** Uma inferência foi iniciada e cancelada pelo limite operacional de 180 segundos (duração observada: 182.955 ms). Os outros nove casos não foram enviados por esse processo. Não avaliar o texto parcial como resposta concluída.

Evidência bruta: `einstein-10-2026-11-17T18-30-23-280Z.json`.

## Diagnóstico de lentidão

O log local do LM Studio mostra processamento do prompt entre 15:30:29 e 15:32:45 (136 s). Após desconexão, registrou somente um começo de análise, sem JSON completo. A consulta ao sistema reportou aproximadamente 780 MB de RAM livre, de cerca de 7,6 GB disponíveis ao Windows. Esse retrato sugere pressão de recursos, sem provar sozinho a causa de toda lentidão.

Outra chamada, externa ao processo de teste, apareceu no servidor às 15:34:26. O teste permaneceu interrompido para evitar concorrência. Nessa chamada, o cache reduziu o processamento inicial para cerca de 22 s; a geração observada ficou entre 1,35 e 1,57 tokens/s. Não atribuir essa chamada ao script nem usá-la para completar a contagem dos dez casos sem verificar sua origem.

## Estado

Arthur confirmou a origem da chamada externa: ele havia executado o n8n. Depois de aguardar o modelo ficar idle, E02 foi enviado com o mesmo payload/prompt/schema e timeout diagnóstico explicitamente ampliado para 600 s. Essa alteração não muda o limite real de 180 s do workflow.

**E02: conexão caiu com `fetch failed` após 330.686 ms, sem resposta completa.** Evidência: `einstein-10-2026-11-17T18-47-14-639Z.json`. O processo interrompeu a bateria; E03–E10 não foram enviados. Não avaliar a queda como acerto ou erro de conteúdo.

Total: duas tentativas, nenhuma resposta completa, oito casos não enviados. Arthur pediu parar para reunião e resolver depois; nenhuma nova inferência deve ser iniciada automaticamente. Prompt e workflow preservados.
