# Einstein protegido — fatos e sugestões controladas

Arthur autorizou corrigir os pontos 1 (alertas contraditórios) e 2 (sugestões incoerentes). A alteração foi feita no Financeiro isolado, sob TM-001 AC-04–AC-06. Coordenação Orion, arquitetura Aria, implementação Dex e revisão independente Quinn.

## O que mudou

O código agora escreve a análise financeira e os alertas a partir do orçamento calculado em centavos. Saldo positivo, saldo zero e excesso têm mensagens distintas. A reserva continua sendo calculada sobre o subtotal. O modelo não recebe autoridade para criar ou alterar esses textos.

A IA recebe um catálogo de alternativas permitidas e retorna somente `alternativa_id`. O código verifica a seleção e monta a sugestão com texto local revisado. As opções são pesquisar hospedagem equivalente, pesquisar passeio equivalente ou encaminhar revisão humana. Opções de categoria sem custo positivo não são oferecidas. Não há sugestão automática de cortar pessoas, alimentação ou reserva, inventar desconto ou alugar veículo próprio.

As sugestões preservam as quantidades e propõem pesquisa, confirmação de preço/disponibilidade e novo cálculo. Não afirmam economia comprovada. A IA ainda participa selecionando o ID; o texto público não é uma análise livre gerada pelo modelo. Essa origem está registrada nas interações e no metadado `protecao`.

Respostas antigas com prosa, campos extras, ID desconhecido/inaplicável, JSON inválido ou resposta truncada interrompem o fluxo. Não são substituídas silenciosamente por uma proposta aprovada. O contrato público mantém `analise`, `economia_sugerida` e `alertas`.

## Verificação realizada

| Evidência | Resultado | Limite |
|---|---|---|
| Regressões nos nós serializados | 27/27 passaram | Simulações locais de respostas e falhas |
| Oráculos financeiros existentes | 10/10 passaram | Cálculos locais, sem inferência |
| Propriedades independentes de QA | 131/131 passaram | Fronteiras de centavos/reserva e preservação dos itens; sem inferência |
| LM Studio real — E02, E05, E06, E09, E10 | 5/5 concluídos, contratos/cálculos/fatos conferidos | Nós exportados + API real; não são cinco execuções do motor n8n |
| Motor n8n — cópia protegida teto R$ 4.000 | Sete etapas success | Uma execução real pelo CLI, processo 43,640 s; HTTP 12,374 s |

No E05, total R$ 4.180 e teto R$ 4.180,01 geraram análise e alerta de saldo **R$ 0,01**, sem o falso saldo zero. No E06 não houve alegação de preço da alimentação ausente. No E10, saldo R$ 0,09 não foi descrito como teto atingido. E02 e E09 informaram os excessos corretos, sem as sugestões incoerentes anteriores.

As cinco chamadas diretas levaram respectivamente 28,600 s, 18,377 s, 17,750 s, 30,658 s e 30,722 s. A IA selecionou hospedagem equivalente nas cinco; o mesmo ID foi escolhido no motor. Isso não comprova que essa é a melhor alternativa. Todos os textos do catálogo também foram revisados e exercitados localmente, não apenas o selecionado pelo modelo.

No motor: total R$ 4.180, teto R$ 4.000, excesso R$ 180, `fora_do_orcamento`. Reserva R$ 380, equivalente a 10% do subtotal R$ 3.800. Sem timeout ou retry nas seis chamadas reais.

## Abrir a versão atual

**Use a cópia protegida:** `http://localhost:5678/workflow/0fa529ae5980bfdf`.

Nome: `TripMaster TESTES Einstein PROTEGIDO 2026-11-23`. Manual e inativa, teto de teste R$ 4.000. Entrada no nó 02; saída no nó 07. O n8n e o LM Studio precisam estar funcionando e o Qwen carregado. A nova proteção já está no JSON local `../workflows/tripmaster-financeiro.n8n.json`; versões anteriores no banco foram preservadas.

O prompt isolado mudou para seleção de alternativas; o contrato interno do modelo mudou de três textos livres para um ID. Ao integrar futuramente, usar prompt, schema e validação compatíveis, preservando o contrato público. O fluxo completo de oito agentes e seu prompt financeiro não receberam esta alteração.

## Evidências e arquivos

- Chamadas reais: `../evidencias/einstein-10-2026-11-23T13-10-48-314Z.json`.
- Motor sanitizado: `../evidencias/einstein-n8n-protegido-execucao-2026-11-23T13-13-09-191Z.json`.
- Regressões: `../evidencias/einstein-protecao-regressoes-2026-11-23.json`.
- Parecer independente e propriedades adicionais: `../evidencias/einstein-protecao-qa-2026-11-23.md`.
- Implementação e comandos: `../evidencias/einstein-protecao-notas-2026-11-23.md`.
- Backup anterior: `../evidencias/antes-protecao-2026-11-23`.
- Workflow local SHA256: `f77ce301ab26e2801e44bed9fdb70146bd74fd2356e7e604e961f9babe10e18c`.

## Limites e encerramento

As proteções removem as classes de prosa livre problemática observadas no isolado. Não garantem escolha ótima, economia, disponibilidade nem compatibilidade com preferências ainda não recebidas. O catálogo é restrito e não faz pesquisa de preços. Adequação da alternativa requer revisão humana e novas cotações. Não há aprovação da integração dos oito agentes ou da story inteira.

Tags thinking com conteúdo no campo `content` são rejeitadas; um `reasoning_content` separado não é explicitamente bloqueado pelo validador compartilhado e não alimenta os textos públicos. Esta proteção não deve ser descrita como comprovação genérica de ausência de raciocínio interno.

As seis chamadas desta correção foram encerradas. n8n e LM Studio responderam HTTP 200; modelo idle, fila zero na verificação final. Nada foi publicado, enviado à equipe ou deixado em inferência. Os pedidos anteriores de última rodada foram respeitados até esta nova autorização explícita de correção e validação.
