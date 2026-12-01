# Einstein — testes autônomos de 21/11/2026

Atualização posterior: Arthur pediu uma última rodada, concluída com onze chamadas adicionais e sem alterações de configuração. Ver [ULTIMA-RODADA-EINSTEIN-2026-11-21.md](ULTIMA-RODADA-EINSTEIN-2026-11-21.md). O relatório abaixo preserva os resultados das vinte chamadas da primeira sessão.

Arthur autorizou testes autônomos no projeto da residência. Coordenação Orion; revisão de QA Quinn; proposta de prompt Aria; implementação local Dex. Escopo: TM-001 AC-05/AC-06, Financeiro isolado.

## Resultado

**20 chamadas reais concluídas, sem timeout nesta sessão. O parecer completo ainda não está aprovado.** Os cálculos e status permaneceram corretos; a IA ainda produz sugestões inadequadas e, em um caso revisado, um alerta contraditório.

| Etapa | Execuções reais | Resultado técnico | Resultado de conteúdo |
|---|---:|---|---|
| Baseline E03–E10 | 8, Code nodes exportados + LM Studio | 8/8, aproximadamente 33–52 s por chamada | 6 FAIL e 2 CONCERNS de QA |
| Baseline teto R$ 4.000 no motor n8n | 1 | 7 etapas success; processo 89,519 s; HTTP 65,424 s | FAIL: exclui viajante, confunde pessoa-dias e inventa limites por categoria |
| Revisado E01–E10 | 10, Code nodes exportados + LM Studio | 10/10, aproximadamente 33–67 s por chamada | Análise monetária correta 10/10; alertas corretos 9/10; 2 PASS com limitações, 6 CONCERNS e 2 FAIL no parecer geral |
| Revisado teto R$ 4.000 no motor n8n | 1 | 7 etapas success; processo 110,255 s; HTTP 63,679 s | Total R$ 4.180, teto R$ 4.000, excesso R$ 180 e alertas corretos; sugestões ainda exigem revisão |

As dezoito chamadas do harness usam os Code nodes do JSON com API local real; não são dezoito execuções do motor n8n. As outras duas executaram de verdade o motor n8n via CLI em cópias importadas, sem operação no editor. Os 15 testes simulados de `validar-workflow.mjs` também passaram, mas são evidência separada. As duas tentativas interrompidas em 17/11 continuam registradas como falhas técnicas históricas, sem serem apagadas por estes resultados.

## Correção realizada

O demonstrador isolado reutilizava um prompt que pedia auditoria de pessoas, dias e quartos, embora sua entrada não contivesse esse perfil. Foi criado um prompt próprio no gerador isolado e acrescentada `conclusao_calculada`, produzida pelo código em BRL, para orientar a análise factual.

Modelo, schema, temperatura, top_p, limite de tokens e timeout foram preservados. Modelo: Qwen3-1.7B Q4_K_M, identificador `qwen3-1.7b`, contexto 4096, API `127.0.0.1:1234`, uma requisição por vez. Nenhum modelo foi baixado ou serviço pago usado. O fluxo completo de oito agentes e seu prompt Financeiro não receberam esta correção.

Gerador e JSON local isolado agora contêm a revisão. O workflow original salvo no n8n foi preservado. Backup anterior: `../../../evidencias/antes-correcao-2026-11-21`; hashes: `../../../evidencias/einstein-correcao-hashes-2026-11-21.json`.

## Limitações encontradas após a correção

- E02: a sugestão “alugar veículos próprios” é incoerente.
- E05: análise informa saldo R$ 0,01, mas um alerta diz “Saldo zero”. O schema aceita essa contradição textual.
- Vários casos sugerem evitar passeios ou alternativas genéricas sem explicitar preservação do roteiro e nova cotação. Não são economias comprovadas.
- Nem toda análise reproduz literalmente a conclusão calculada. As cifras e classificações principais foram preservadas nos dez casos, mas isso não garante obediência a todas as instruções.
- Uma amostra por cenário não comprova estabilidade. O servidor/modelo responder nesta sessão não elimina o histórico de lentidão.

Próximo trabalho recomendado: validar deterministicamente as afirmações factuais e alertas, e restringir sugestões ao contexto efetivamente disponível. Preservar a falha E05 como regressão e comparar os mesmos casos. Não ampliar a integração dos oito agentes com alegação de qualidade já aprovada.

## Abrir e reproduzir

- Original: `http://localhost:5678/workflow/HOZyA6vw6w7JX1v6`.
- Cópia baseline inativa, teto R$ 4.000: `http://localhost:5678/workflow/e153a8e3e72d50c4`.
- Cópia revisada inativa, teto R$ 4.000: `http://localhost:5678/workflow/f8866fc3f68d7d1b`.

Conferir servidor e carga antes de executar. Não iniciar chamadas simultâneas pelo editor e pelo script.

```powershell
node scripts/preparar-ambiente.mjs
node scripts/testar-einstein-10.mjs
node scripts/testar-einstein-10.mjs --casos E04,E05 --executar
node scripts/executar-einstein-n8n-revisado.mjs --executar
```

Os dois primeiros comandos não inferem. Os helpers do motor usam o CLI já instalado e a porta de broker 5681 apenas no processo filho; não alteram a configuração persistente do n8n principal. Não repetir importações para abrir cópias já existentes.

## Evidências

- Baseline direta: `../../../evidencias/einstein-10-2026-11-21T20-48-09-329Z.json`.
- Baseline motor: `../../../evidencias/einstein-n8n-execucao-2026-11-21T20-53-39-798Z.json`.
- Revisado direto: `../../../evidencias/einstein-10-2026-11-21T20-55-20-480Z.json`.
- Revisado motor: `../../../evidencias/einstein-n8n-revisado-execucao-2026-11-21T21-03-00-096Z.json`.
- Pareceres separados: `../../../evidencias/einstein-baseline-qa-2026-11-21.md` e `../../../evidencias/einstein-revisado-qa-2026-11-21.md`.
- Implementação: `../../../evidencias/einstein-correcao-notas-2026-11-21.md`.

Os JSONs de execução do motor são sanitizados; não preservam os logs brutos ou tokens de retomada. Nada foi publicado ou enviado à equipe. Os oito agentes completos não foram executados nesta sessão.

Estado ao encerrar as chamadas: n8n e LM Studio HTTP 200; modelo idle, fila zero, TTL 1800 s. Os serviços foram mantidos disponíveis. Este estado é uma observação datada, não garantia para a próxima abertura.
