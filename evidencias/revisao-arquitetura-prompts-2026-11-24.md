# Revisão de arquitetura dos oito prompts — 24/11/2026

Responsável: Aria, revisão solicitada por Orion a pedido de Arthur. Escopo: TM-001, AC-01/AC-03/AC-04/AC-05/AC-06. **Somente revisão:** leitura dos artefatos e reproduções locais em memória, sem modelo, rede, importação, instalação ou alteração da implementação. Este parecer não é um gate de QA nem uma aprovação de integração.

## Conclusão

A base preserva oito papéis, nove chamadas sequenciais, contratos JSON fechados, soma em centavos e parada finita. Entretanto, não se deve conectar e demonstrar o conjunto como se as proteções atuais do Einstein já estivessem nele. O Financeiro completo ainda aceita prosa livre; a revisão do Orquestrador perde o próprio plano; lacunas de custos não têm classificação estrutural; e há uma divergência explícita entre a instrução do roteiro e o validador.

As divergências abaixo são reproduções de contratos ou riscos fundamentados no código. **Não são resultados de inferência dos oito agentes nem reprovação do candidato 4B**, que continua não testado neste recorte.

Fontes de requisitos: síntese local `../docs/requisitos-tripmaster.md:7`, `:13`, `:24`, `:28` e `:37`, produzida anteriormente a partir do enunciado. Não houve nova leitura do PDF nesta revisão. O enunciado pede papéis, personalidade, condução do Orquestrador e roteiro textual das interações; não exige reservas, APIs de preços ou interface. A divergência AutoGen versus n8n permanece aberta. Não se presume autoria ou teste dos colegas.

## Matriz por agente

| Agente | Alinhamento encontrado | Divergência, risco ou decisão antes de integrar |
|---|---|---|
| Perfil | Briefing único; 12 campos; orçamento total em centavos; null/pendências; preservação de idades, mobilidade e alimentação em preferências. Prompt `02-perfil.md:8–12`; schema e bloqueio `gerar-workflow.mjs:16`, `:128–132`. | A extração é a única passagem do pedido original para os demais. O código verifica presença/tipos, não fidelidade semântica, data natural ou retenção de cada restrição. Testar explicitamente grupo, orçamento por pessoa, cidade versus região, crianças e acessibilidade antes de ampliar. Risco de compressão, não bug provado do modelo. |
| Orquestrador | Planejamento real com instruções para seis especialistas; segunda chamada revisa; sequência/encerramento ficam no n8n. Prompt `01-orquestrador.md:11–12`; gerador `:220–230`. | **P1: revisão não recebe objetivo, instruções nem restrições do próprio planejamento.** Cada chamada HTTP contém somente system + payload atual; não existe memória implícita. Incluir plano compacto/rastreável ou limitar formalmente o escopo da revisão. A ordem fixa é decisão documentada da V1; não dizer que a IA escolhe dinamicamente a sequência. |
| Destinos | Preserva cidade explícita; pode recomendar cidade dentro de região; alternativa e cautelas sem pesquisa externa. Prompt `03-destinos.md:8–11`; payload `:79`. | Schema permite qualquer string em `destino_escolhido`; preservação da cidade específica depende da IA/revisão. Não há tipo distinguindo cidade de região. Risco: um bloqueio ingênuo de igualdade impediria a recomendação legítima para região ampla. Definir contrato/localidade antes de automatizar essa verificação. |
| Transporte | Uma opção principal; grupo versus pessoa; carro próprio não vira aluguel; ida/volta e deslocamentos sem duplicação. Prompt `04-transporte.md:10–11`. | **P1: uma estimativa positiva basta para validar a categoria**, mesmo com alerta explícito de trecho essencial sem estimativa. `:134` não verifica cobertura de ida/volta/mobilidade nem quantidade por pessoa. Não afirmar que a validação estrutural garante logística completa. Necessário distinguir pendência bloqueante de cautela geral. |
| Hospedagem | Diária por quarto e soma das quantidades = quartos × noites; zero noites admite itens vazios. Prompt `05-hospedagem.md:10–11`; código `:135–138`. | Correto no caminho nominal. Recebe só o resumo do Transporte, sem seus alertas (`:81`); restrição relevante descrita apenas em alerta não chega a este especialista. Não adicionar alimentação incluída às cegas: contrato atual atribui alimentação a Experiências, exigindo alinhamento se colegas mudarem essa premissa. |
| Experiências | Alimentação por pessoa/dia; categorias fechadas; roteiro curto; sem hotel/transporte/reserva. Prompt `07-experiencias.md:10–11`; código `:140–145`. | **Bug de contrato P1:** prompt diz “no máximo uma entrada por dia”, permitindo menos dias; validador exige exatamente `perfil.dias` entradas distintas cobrindo todos os dias. Alinhar instrução para exatamente uma entrada por dia. Recebe resumos anteriores sem alertas, com o mesmo risco de perda de pendências. |
| Financeiro | Totais/status vêm de código; prompt proíbe mudar custos; comparação qualitativa. `06-financeiro.md:8–11`; `gerar-workflow.mjs:83`, `:161–179`. | **P1: o completo ainda usa schema/prosa livres em centavos e não o Einstein protegido.** Recebe itens calculados e perfil, mas não propostas/resumos nem alertas anteriores apesar de o prompt falar em propostas/auditoria. Planejar a integração deliberada do guard/catálogo, preservando requisitos e contexto; não colar só o prompt do seletor em um nó que espera outro contrato. |
| Apresentação | Resumo até 700 caracteres; roteiro idêntico ao recebido; conflitos e pendências; tabela/status finais em código. `08-apresentacao.md:10–11`; código `:147–150`, `:187–196`. | **P1: a proibição monetária no texto é mais ampla que a validação.** Só `resumo` com padrão `R$` é barrado; título com cifra falsa e resumo com “reais” passam. Totais oficiais permanecem corretos, mas a narrativa pode contradizê-los. Valores e afirmações finais precisam de contrato de apresentação que evite nova autoridade factual da prosa. |

As referências sem prefixo da tabela apontam para `../scripts/gerar-workflow.mjs`; os arquivos de prompt estão em `../prompts`.

## Achados transversais

### A1 — Integração do Financeiro protegido ainda é decisão P1

O Einstein isolado foi transformado em seletor de ID: `scripts/gerar-financeiro.mjs:42–64` produz fatos/catálogo/schema, `:79–88` valida a escolha e renderiza os três campos públicos, `:101–104` define o prompt restrito. Código e metadados explicam a origem da análise, dos alertas e do texto da sugestão. Ele não é uma prova de que o modelo pode escrever um parecer financeiro livre confiável.

O completo permanece em `schemas.financeiro` (`gerar-workflow.mjs:22`), prompt livre `06-financeiro.md` e `acceptResponse` sem validação semântica para Financeiro. A reprodução local aceitou:

```json
{"analise":"Total confirmado R$ 418.000,00; aprovado.","economia_sugerida":"Reduzir participantes.","alertas":["Saldo zero."]}
```

Isso só demonstra a lacuna da fronteira contratual. Não significa que uma nova inferência produziu esse texto. A conta autoritativa continua intacta.

Decisão mínima: aplicar no completo fatos/alertas determinísticos e seleção restrita com saída pública compatível; revisar o contexto de preferências para que a adequação de alternativas continue explicitamente humana. Não reutilizar prosa livre como se fosse um ID nem chamar texto renderizado de análise livre da IA aprovada.

### A2 — Revisão do Orquestrador perde plano e responsabilidades P1

`prepareRequest:84` envia perfil, destino, resumos, roteiro, financeiro, custos e alertas, mas omite `state.orquestracao.planejar`. `:90` cria uma chamada sem histórico. O Orquestrador pode conferir o perfil recebido, mas não comparar diretamente execução com suas instruções/restrições anteriores.

Reprodução local com marcador `RESTRICAO_PLANEJADA` no plano: `tem_plano=false`, `tem_restricoes=false`, `tem_financeiro=true` no payload de revisão. Corrigir a passagem de contexto ou documentar uma revisão mais estreita; não presumir memória pelo nome idêntico do agente.

### A3 — Lacuna financeira conhecida não tem severidade estrutural P1

Transporte com um item positivo e alerta “Trecho de volta ainda sem estimativa” é aceito por `:134`. `finalResult:191` considera somente excesso, parecer `revisar` e conflitos; alertas entram em pendências em `:193`, sem necessariamente mudar status. Com revisão simulada `coerente`, o resultado foi:

```json
{"status":"dentro_do_orcamento_estimado","pendencias":["transporte: Trecho de volta ainda sem estimativa"]}
```

A ressalva não é ocultada; o problema é que a classificação financeira pode ser lida como estimativa completa quando há item essencial não estimado. Não tornar todo alerta bloqueante: avisos universais de estimativa também são alertas. Definir pendência/bloqueio estruturado para custos essenciais e distinguir caber matematicamente de estar completo. A atuação da revisão da IA não substitui esse contrato.

### A4 — Alertas anteriores não chegam aos especialistas dependentes P2

`prepareRequest:81–83` transfere resumos e custos, mas não alertas anteriores; só a revisão e a Apresentação recebem `state.alertas` (`:84–85`). Um resumo de hospedagem pode ser neutro enquanto seu alerta contém uma condição importante de acesso. O perfil continua carregando restrições explícitas do usuário; a perda descrita se refere a ressalvas novas geradas nas etapas anteriores.

Decisão: transmitir apenas pendências relevantes e identificadas por origem, mantendo payload compacto. Não enviar todo histórico indiscriminadamente; contexto 4096 é um orçamento a medir, não licença para omitir condições necessárias.

### A5 — Personalidades declaradas fora do bloco executável P2

Todos os prompts descrevem `Personalidade` e `Valor` na linha 3, mas o gerador extrai somente o bloco `text` (`:201–205`). Reprodução: nenhum dos nove nós de preparação incorpora o cabeçalho `Personalidade:`. Algumas qualidades reaparecem no System Message, especialmente no Orquestrador, mas isso não garante a inclusão de todas as vozes/valores declarados dos oito papéis.

Como a personalidade é requisito do trabalho (`requisitos-tripmaster.md:24`), revisar o conteúdo efetivamente enviado e inserir no bloco executável as características acordadas que precisarem influenciar a decisão. Não inventar quais integrantes já revisaram seus prompts. Evitar aumentar formalidade/verbosidade a ponto de romper schemas curtos.

### A6 — Evidências preservam saídas, mas não entradas de cada diálogo P2

`acceptResponse:155` registra agente/fase/saída/duração/usage; não captura payload/prompt ou referência à entrada daquela chamada. O estado final inclui perfil e saídas principais; o JSON do workflow permite recuperar o prompt da versão, mas não representa sozinho a transcrição completa do que cada agente recebeu naquela execução.

O enunciado pede roteiro textual das interações e condução do Orquestrador (`requisitos-tripmaster.md:31`). Definir como a evidência fará o vínculo entre request, versão/hash do prompt, resposta e etapa, sem guardar credenciais. Não é necessário criar memória conversacional persistente para isso. Relatório/visualização da trilha é melhoria da evidência; inventar falas ou reuniões não ocorridas seria incorreto.

### A7 — Configuração de modelo e interface: riscos e decisões, não falhas de inferência

- O default do completo ainda é `qwen3-1.7b` com `noThink=true` e limite comum (`:27–36`); a nota de instalação referencia 2.47.7 (`:243`). Isso não valida o candidato 4B nem equivale a reprovação dele. Escolha de backend, ID, controle de thinking, RAM, contexto e versões precisa ser fechada e medida antes de testes reais. Esta revisão não acionou modelos ou APIs.
- O grafo usa `manualTrigger` (`:213`), com briefing fixado no nó de configuração. A escolha nova de Arthur de uma tela com chat e resultado ainda requer contrato de entrada/saída e integração. **Não é requisito oficial ausente do desenho original**, que foi preparado para pedido único. Não implementar agora nem reescrever os oito prompts como bate-papo. Decidir se o chat apenas submete um briefing completo ou também coleta pendências, como correlacionar uma execução e como mostrar erro/resultado; preservar a via CLI/manual verificável.
- Antes de transporte da solução, confirmar a configuração realmente instalada. Nenhuma instalação, importação ou comparação de latência decorre deste parecer.

### A8 — Evidência adicional recebida da revisão de QA

Orion comunicou os achados de Quinn em 24/11: texto de origem/período composto somente por espaços foi aceito como Perfil completo nos nós completos; a Apresentação também aceitou expressões como “um real/aprovado/garantido”; uma revisão negativa continuou preservada no payload, status e conflitos finais mesmo quando a Apresentação omitiu ressalvas. São constatações comunicadas por QA, **não reproduções adicionais executadas por Aria**. Referências da lacuna de espaços: schema `:6`, `:16`, validação de comprimento `:101` e completude `:128–132`; o contrato exige conteúdo significativo, mas o comprimento não aplica trim. Prioridade P1 antes de gastar as nove chamadas com um perfil aparentemente completo.

A preservação determinística de revisão negativa e de conflitos é um controle existente útil, não um defeito a ser removido. Não confundir essa proteção com validação semântica completa da narrativa. Orion consolidará o parecer de QA com esta revisão; não houve novo ciclo de testes após a comunicação.

## Reproduções locais realizadas

Comando: `node --input-type=module`, importando somente exports de `../scripts/gerar-workflow.mjs`, sem executar o gerador como programa principal. As fixtures ficaram em memória. `generateWorkflow()` apenas leu os oito prompts e montou o objeto, sem gravar o JSON.

| Reprodução | Resultado observado | Alcance |
|---|---|---|
| Preparar revisão com plano marcado e Financeiro preenchido | Revisão contém Financeiro; não contém plano/restrições planejadas | Perda de contexto confirmada no payload |
| Financeiro livre com cifra/status/sugestão falsos, envelope `finish_reason=stop` | Aceito pelo schema | Lacuna de validação semântica; nenhuma nova resposta real |
| Roteiro de 1 dia com perfil de 5 dias e alimentação 15 pessoa-dias | Rejeitado: “Roteiro deve ter uma entrada para cada dia...” | Divergência com a expressão “no máximo” do prompt |
| Transporte com custo positivo e alerta de volta não estimada; revisão simulada coerente | Validação aceita; status final dentro do teto com pendência preservada | Ausência de classificação estrutural da lacuna |
| Título “Total confirmado R$ 1,00” e resumo com “saldo 9000 reais”, roteiro preservado | Aceito em Apresentação | Validação monetária é parcial; não altera total oficial |
| Montagem somente em memória do workflow | Manual Trigger; nove POST; cabeçalhos de personalidade fora do conteúdo extraído | Sem execução de n8n ou LLM |

## Ordem recomendada antes da integração

1. **Fechar os contratos P1:** Perfil com conteúdo significativo; roteiro exatamente por dia; passagem do plano à revisão; distinção de lacuna essencial; estratégia do Financeiro protegido e da narrativa final. Tratar isso como especificação revisável antes de alterar nós.
2. **Alinhar contexto e personalidade P2:** alertas relevantes, limites de texto/schema e voz efetivamente enviada. Atualizar `../docs/INPUTS-OUTPUTS.md` na implementação futura: hoje ele descreve o Financeiro antigo (`:25–60`) e não um contrato de seleção de ID.
3. **Conferir contribuições reais e backend:** confrontar os arquivos efetivamente usados pelos colegas com os contratos, sem presumir aderência pelo PDF de orientação. Decidir modelo local ou outro backend dentro da autorização atual e das orientações do professor.
4. **Depois validar incrementalmente:** casos locais de contrato, Perfil completo/incompleto, Orquestrador, passagens dos especialistas, integração financeira e revisão/apresentação. Separar mock, API real e motor n8n nas evidências; repetir os casos afetados por mudança.
5. **Definir a interface escolhida por Arthur:** entrada, correlação e exibição de pendências/erros/resultado, sem confundir chat com chamadas autônomas ilimitadas. Implementá-la somente na etapa autorizada, após contrato estável do núcleo.

Não há motivo arquitetural para substituir o conjunto por um prompt único fingindo oito especialistas. Também não há evidência nesta revisão para declarar o fluxo completo pronto, modelo aprovado, AutoGen dispensado ou contribuições da equipe concluídas.
