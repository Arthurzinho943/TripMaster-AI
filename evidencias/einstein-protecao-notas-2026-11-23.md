# Einstein protegido — implementação de 23/11/2026

Escopo autorizado: TM-001 AC-04–AC-06, Einstein isolado. Arquitetura de Aria, implementação de Dex, revisão de Quinn e execução real controlada por Orion. Integração dos oito agentes permanece fora deste ajuste.

A versão de 21/11 melhorou cifras na análise, mas ainda permitiu alerta “Saldo zero” com saldo de um centavo e sugestões incoerentes. Nesta versão, a IA escolhe apenas um `alternativa_id`; código local constrói a análise, os alertas e o texto da sugestão. Não é geração de parecer livre pela IA nem comprovação de economia.

## Contrato e origem dos dados

O nó 04 formata o orçamento calculado, gera conclusão e alertas factuais e oferece IDs elegíveis por categoria com subtotal positivo: `comparar_hospedagem_equivalente`, `comparar_passeio_equivalente` e `revisao_humana` (sempre elegível). Transporte não é alternativa desta versão: o isolado não possui preferência/meio confirmados. Descrições livres dos itens não entram no prompt.

O contrato interno exige exatamente `{"alternativa_id":"ID_PERMITIDO"}`, com enum dinâmico e sem propriedades adicionais. O nó 06 reconstrói o catálogo a partir de `orcamentoCalculado`, valida a resposta e confirma propriedade própria do ID; não confia em catálogo ou schema devolvido pela IA. IDs desconhecidos, herdados ou inaplicáveis, prosa antiga, campos extras, JSON inválido, tags thinking com conteúdo no campo `content` ou truncamento interrompem a execução. O campo separado `reasoning_content` não é bloqueado por esse controle e não alimenta a prosa pública. Não existe fallback que aprove resposta inválida. `revisao_humana` é uma escolha explícita possível da IA.

O objeto público `parecer_ia` preserva somente `analise`, `economia_sugerida` e `alertas`. Sua análise e alertas são escritos em código; a sugestão vem do catálogo local após seleção válida. O metadado `protecao` informa a origem e o limite de adequação. A interação preserva a resposta real `{alternativa_id}` do modelo, seu uso e duração, identificada como `financeiro_selecao`.

Saldo positivo, zero e negativo têm alertas distintos por comparação de centavos inteiros. Reserva usa percentual do subtotal, incluindo arredondamento para cima; reserva zero recebe alerta factual de ausência. Existência de item com preço zero não equivale à ausência da categoria. Não se deduzem pessoas, dias, quartos ou duplicações a partir das quantidades isoladas.

## Arquivos e isolamento

- Alterados: `../scripts/gerar-financeiro.mjs`, `../workflows/tripmaster-financeiro.n8n.json`, `../scripts/testar-einstein-10.mjs` e File List/registro de implementação de `../stories/TM-001.md`.
- Novos: `../scripts/testar-einstein-protecao.mjs`, `../scripts/preparar-einstein-n8n-protegido.mjs`, `../scripts/executar-einstein-n8n-protegido.mjs` e artefatos de preparação/regressão nesta pasta.
- Backup anterior: `antes-protecao-2026-11-23`, com gerador, workflow e harness de 21/11. Evidências brutas anteriores preservadas.
- Nova cópia manual inativa: `TripMaster TESTES Einstein PROTEGIDO 2026-11-23`, ID `0fa529ae5980bfdf`, teto R$ 4.000. As versões n8n anteriores e o fluxo completo não foram sobrescritos.
- Workflow protegido SHA256: `f77ce301ab26e2801e44bed9fdb70146bd74fd2356e7e604e961f9babe10e18c`. Hash da cópia com teto R$ 4.000 em `einstein-n8n-protegido-preparacao-2026-11-23.json`.

## Verificação e comandos

Smoke do gerador e dez oráculos de custos passaram. As 27 regressões locais nos Code nodes serializados passaram, cobrindo E03/E04/E05/E06/E07/E09/E10, cada ID permitido, cálculos com oráculo BigInt, catálogo inaplicável, preço zero versus ausência, descrição hostil, prosa antiga, IDs herdados e adulteração de dados enviados. Resultado: `einstein-protecao-regressoes-2026-11-23.json`. São simulações locais; não equivalem a respostas do modelo ou execução no motor n8n.

```powershell
node scripts/gerar-financeiro.mjs
node scripts/testar-einstein-protecao.mjs
node scripts/testar-einstein-10.mjs --casos E02,E05,E06,E09,E10
```

Os comandos acima não inferem. Inferências reais requerem autorização e `--executar`, uma chamada por vez:

```powershell
node scripts/testar-einstein-10.mjs --casos E02,E05,E06,E09,E10 --executar
node scripts/executar-einstein-n8n-protegido.mjs --executar
```

O primeiro usa os Code nodes exportados e a API real do LM Studio; o segundo usa o motor n8n na cópia protegida, com broker 5681 só no processo filho e limite geral de 300 segundos. O helper salva evidência sanitizada e metadados de autoria, sem log bruto ou token de retomada. Dex não disparou inferências; os resultados reais são registrados separadamente por Orion.

## Limites

Catálogo restrito evita as classes de prosa inventada observadas, mas não garante que a escolha da IA seja a melhor para o viajante. A seleção é validada estruturalmente; adequação requer revisão humana. Todos os preços são estimativas didáticas, não há pesquisa ao vivo, disponibilidade comprovada, reserva ou economia garantida. O catálogo não otimiza preços e não cobre todo cenário de viagem. Falhas de conexão/modelo continuam possíveis e não viram sucesso. Esta nota não declara aprovação final da story, do projeto ou da integração completa.
