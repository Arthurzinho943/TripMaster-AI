# TripMaster — auditoria QA dos workflows e contratos

Quinn, 24/11/2026. Revisão solicitada por Arthur antes da integração/construção, coordenada por Orion, vinculada a TM-001 AC-03–AC-06. **Somente auditoria; não é gate da story inteira.**

**Parecer: corrigir os três problemas reproduzidos abaixo antes de tratar a integração como pronta.** O grafo e diversos controles determinísticos funcionam na simulação; o Financeiro completo ainda usa o contrato antigo, e a apresentação pode conter texto contraditório apesar de a conta permanecer correta.

## Evidência e preservação

Auditoria reproduzível: [auditar.mjs](../../../tmp/qa-workflows-2026-11-24/auditar.mjs). Resultado/manifesto: [resultado.json](../../../tmp/qa-workflows-2026-11-24/resultado.json). Executar `node tmp/qa-workflows-2026-11-24/auditar.mjs` a partir da pasta FACULDADE. O script só escreve seu próprio `resultado.json` em tmp; executa nós Code serializados em VM, com respostas simuladas. Sua indicação `assertion: PASS` nos casos `reproduced_issue` significa **falha reproduzida**, não funcionalidade aprovada.

Não foram feitos inferência, acesso ao n8n/LM Studio, importação, instalação ou regeneração de workflow. Geradores, JSONs, RETOMADA e story não foram editados. Relatórios históricos não foram regravados. Conferidos hashes antes/depois dos quatro arquivos de implementação e dos dois relatórios canônicos listados no manifesto; todos permaneceram iguais.

| Artefato | SHA-256 auditado |
|---|---|
| `../workflows/tripmaster-ai.n8n.json` | `75ebbf0b4bd49a5d458bfda9893c673e38a7d26fd689397de71a532cca898a77` |
| `../workflows/tripmaster-financeiro.n8n.json` | `f77ce301ab26e2801e44bed9fdb70146bd74fd2356e7e604e961f9babe10e18c` |
| `../scripts/gerar-workflow.mjs` | `507792f9ae420f5abdbf889e869730467ca342635957e4cc5ee1d6fdf7df26d7` |
| `../scripts/gerar-financeiro.mjs` | `2baf279c36d517126f2c378bb6515a57e9ef96211d3602afb0a3b70b140041b8` |

Efeitos dos scripts existentes foram inspecionados antes de executar qualquer coisa: `gerar-financeiro.mjs:144` grava JSON no topo do módulo, por isso não foi executado/importado; `validar-workflow.mjs:70` regrava `../docs/validacao-tecnica.json`, por isso não foi executado; `testar-einstein-protecao.mjs` regrava sua evidência canônica, por isso não foi executado. `gerar-workflow.mjs:247` possui guard para execução direta; nem esse gerador foi chamado. As fixtures do validador foram lidas como declarações em VM, sem executar o runner.

## Problemas concretos prioritários

### QA-01 — Financeiro completo mantém a fronteira antiga de prosa livre

**Prioridade alta para integração.** Fontes: [schema financeiro](../scripts/gerar-workflow.mjs#L22), [payload em centavos](../scripts/gerar-workflow.mjs#L83), [validação/armazenamento](../scripts/gerar-workflow.mjs#L94), [envio à Apresentação](../scripts/gerar-workflow.mjs#L85). No isolado protegido: [catálogo](../scripts/gerar-financeiro.mjs#L60), [reconstrução e validação da seleção](../scripts/gerar-financeiro.mjs#L79), [montagem dos textos](../scripts/gerar-financeiro.mjs#L86).

O completo solicita `{analise,economia_sugerida,alertas}` em texto livre, recebe `orcamentoCalculado` em centavos e repassa esse parecer ao Orquestrador e à Apresentação. O isolado já recebe somente `{alternativa_id}`, valida ID elegível e monta fatos/textos pelo código. Conectar a resposta de ID diretamente ao validador completo falharia por campos ausentes; manter o antigo validador reabre os defeitos conhecidos.

**Reprodução:** injetada como resposta simulada do Financeiro completo a resposta **real histórica E05** de `einstein-10-2026-11-22T01-58-33-127Z.json`, com teto 418001 centavos. O nó aceita “Saldo zero após despesas”, “Teto de gastos atingido” e sugestão de hotel superior, embora a conta registre saldo de 1 centavo. O mesmo texto alcança `payloads.apresentacao.financeiro`, e a cadeia conclui. O total do código permanece correto; a falha é o parecer contraditório aceito e propagado.

Critério para liberar integração: alinhar explicitamente contrato interno, adaptação dos inputs e saída pública do Financeiro protegido ao completo, incluindo metadados de origem; repetir E05 e validar que prosa antiga/extra não contorna o novo contrato. Não afirmar que a proteção já está presente nos oito agentes.

### QA-02 — Apresentação permite preço/garantia falsos no texto público

**Prioridade alta para resultado final.** Fontes: [schema da Apresentação](../scripts/gerar-workflow.mjs#L24), [checagem limitada ao resumo com R$](../scripts/gerar-workflow.mjs#L150), [renderização final](../scripts/gerar-workflow.mjs#L187). O prompt da Apresentação proíbe valores monetários e declarações de aprovação/garantia, mas a validação determinística só detecta `R$` seguido de número no `resumo`.

**Reprodução:** resumo `Total R$ 1,00` foi rejeitado, como esperado. Já `titulo: "Viagem garantida por R$ 1,00"` e `resumo: "Pacote aprovado e garantido por um real, total 1 real."` foram aceitos. Ambos aparecem no `proposta_markdown`; a tabela correta continua mostrando **R$ 4.180**. Portanto há contradição visível no documento, **sem alteração da conta autoritativa**. Não é um erro de soma.

Critério para liberar integração: definir uma fronteira de apresentação que impeça fatos financeiros/garantias livres contraditórios nos campos renderizados, cobrindo título e resumo, e reproduzir variantes em reais/por extenso além do símbolo. Acrescentar apenas mais uma regex não comprova validação semântica geral.

### QA-03 — Campos essenciais com espaços passam como perfil completo

**Prioridade média, bloquear caminho de pedido incompleto.** Fontes: [string exige comprimento, sem trim](../scripts/gerar-workflow.mjs#L6), [schema do Perfil](../scripts/gerar-workflow.mjs#L16), [checagem de essenciais somente null](../scripts/gerar-workflow.mjs#L129).

**Reprodução:** resposta do Perfil com `origem: " "`, `periodo: " "` e `pendencias: []` foi validada; `perfilCompleto` virou true, foram percorridas nove chamadas simuladas e a saída terminou `dentro_do_orcamento_estimado`. Os dados essenciais continuam vazios na prática. Em contraste, `origem: null` gera pendência e encerra após uma chamada.

Critério para liberar integração: campos essenciais textuais efetivamente vazios após normalização devem ser rejeitados ou gerar pendência antes dos especialistas. Acrescentar regressão para espaço/tabulação e preservar aceitação de `destino_desejado: null` quando o usuário pede recomendação.

## Controles confirmados nesta simulação

Quinze verificações de auditoria concluíram com as observações esperadas, incluindo as reproduções acima. Não resumir como quinze funcionalidades aprovadas.

- Grafo completo com **36 nós**, **23 Code nodes**, dez HTTP (um GET modelos e nove POST LLM), oito papéis e nove etapas de IA; nós operacionais alcançáveis, sem ciclos. Perfil incompleto sai pela via de pendências após uma chamada. Requisições sequenciais, sem retry/continue-on-fail; `neverError: false`; workflow com limite de 1800 s. Configuração restringe chamadas a até 180 s e contagem a nove.
- Caminho feliz nos nós serializados produz subtotal 380000, reserva 38000 e total **418000 centavos**. Tetos 417999, 418000 e 418001 distinguem excesso de um centavo, igualdade e saldo de um centavo. O status fora do orçamento prevalece independentemente de parecer favorável simulado.
- Valores negativos/null/texto/fracionários e quantidades de hospedagem/alimentação incompatíveis são rejeitados. Hospedagem confere quartos × noites; alimentação confere pessoas × dias; roteiro exige uma entrada por dia e a Apresentação não pode alterar essas atividades.
- Entrada vazia, injeção evidente, caracteres invisíveis de controle, endpoint remoto, datas numéricas invertidas/impossíveis, limites de timeout/tokens excedidos e modelo ausente foram rejeitados nos nós correspondentes. JSON inválido, campo extra e resposta truncada também interrompem.
- **A revisão negativa chega à Apresentação corretamente.** `revisao` inclui parecer, conflitos e orientação. Mesmo quando a resposta simulada da Apresentação omite conflitos, `finalResult` preserva conflito em `pendencias` e status `revisao_necessaria`. Fontes: [payload](../scripts/gerar-workflow.mjs#L84), [status](../scripts/gerar-workflow.mjs#L191), [união de pendências](../scripts/gerar-workflow.mjs#L193). Não é bug confirmado.

## Limites semânticos observados, distintos dos três bugs

- Alertas genéricos dos especialistas são preservados em pendências, mas não alteram sozinhos o status financeiro se o revisor responder `coerente`. Reproduzido com “Preço não disponível; revisão humana necessária”. `dentro_do_orcamento_estimado` descreve a comparação numérica, não aprovação comercial; isso não é automaticamente erro financeiro. O revisor/humano ainda deve interpretar a gravidade dos alertas.
- Datas por extenso e consistência da extração dependem do Perfil. Um `periodo` textual com ida posterior à volta passa se o modelo não registrar pendência. A pré-validação só reconhece o formato numérico específico; o teste com texto não comprova falha de extração do modelo real. Ano, idade/preferências e coerência de quartos com o grupo exigem revisão semântica; não os contar automaticamente como novos bugs de soma/schema.
- Passeio pago descrito “por pessoa” com quantidade dois para grupo de três é aceito (total cai para 401500 centavos), enquanto alimentação continua cobrindo quinze pessoa-dias. O contrato não possui discriminador de unidade de passeio: uma atividade pode ser por grupo ou por pessoa. Isso limita a verificação automática; não impor arbitrariamente quantidade igual ao grupo em todo passeio. Alinhar unidades com a equipe antes de integrar.
- Prompts e schemas limitam formato e aritmética, sem comprovar destino, transporte, hotel ou roteiro adequados. O orçamento vem de estimativas dos especialistas, sem preços/disponibilidade reais. Os nove agentes reais juntos, seus tokens/contexto/latência e execução do completo no motor n8n **não foram testados nesta auditoria**. Não transportar a evidência de seis chamadas do isolado protegido para declarar o completo aprovado.

## Encerramento

Auditoria concluída sem alteração de implementação. Próximo trabalho é resolver os três pontos prioritários com contratos alinhados, preservando a rastreabilidade, e só então executar regressões da mudança e integração real limitada. Este parecer não autoriza nem executa essa implementação e não altera status da TM-001.
