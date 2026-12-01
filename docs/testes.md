# TripMaster AI — roteiro de testes

Atualização de 25/11/2026: o fluxo completo incorporou a seleção financeira protegida, a apresentação editorial restrita, normalização do Perfil, plano do Orquestrador na revisão e cobertura diária do roteiro. Regressões simuladas e auditoria QA: [relatório da integração v02](../evidencias/validacao-tecnica-v02-2026-11-25.json) e evidências do motor em [VALIDACAO.md](VALIDACAO.md). Inferência real dos oito papéis continua pendente.

Estado atualizado do Einstein isolado em 21/11/2026: [TESTES-EINSTEIN-2026-11-21.md](historico/2026-11-21/TESTES-EINSTEIN-2026-11-21.md). Houve chamadas reais e duas execuções no motor n8n; o roteiro abaixo descreve o fluxo completo, cuja integração real dos oito papéis não foi comprovada por esses testes isolados. O texto de 16/11 é histórico.

Versão: 16/11/2026. Todos os testes com LM Studio/n8n estão **pendentes**. Não houve inferência real nem importação real neste ambiente. Este roteiro e suas metas são propostas da equipe, não uma rubrica adicional do professor. O arquivo é `../workflows/tripmaster-ai.n8n.json`; o nó inicial editável é **Configurar viagem** e as saídas são **Proposta final e evidencias** ou **Pendencias do pedido**.

## Preparação

1. Use n8n Community local e LM Studio no mesmo computador, um modelo carregado por vez. O endereço `localhost` só funciona entre processos na mesma máquina; n8n Cloud não acessa diretamente o LM Studio local. Docker exige endereço diferente e não é a opção inicial neste computador de 8 GB.
2. Importe o JSON do projeto em um fluxo novo e mantenha-o manual, sem publicar webhook. Antes de alterar casos negativos, duplique o fluxo como `TripMaster TESTES` para preservar o original.
3. Confira modelo, endereço da API e pedido no nó de configuração. No LM Studio, inicie o servidor local. Não use API paga, Bionic cloud ou credenciais de terceiros.
4. Crie uma pasta de evidências local e salve a versão do fluxo, nome completo do modelo/quantização, versões n8n/LM Studio e configuração de contexto, tokens e temperatura. Não salve senha ou dados pessoais reais.
5. Abra Gerenciador de Tarefas (`Ctrl+Shift+Esc`) para acompanhar RAM. Feche programas dispensáveis e deixe só uma execução por vez. Não compare um modelo com muitas abas abertas e outro com a máquina livre.

## 1. Testar a conexão antes do fluxo

Abra PowerShell e execute:

```powershell
$modelos = Invoke-RestMethod -Method Get -Uri 'http://localhost:1234/v1/models'
$modelos.data | Select-Object id
```

**T01 aprovado:** HTTP sem erro e identificação do modelo desejado. Se vier lista vazia ou apenas modelos baixados, confirme no LM Studio que o modelo de chat está carregado. Copie seu identificador exato; não use o nome de um modelo de embeddings.

Teste uma chamada pequena:

```powershell
$modeloTrip = 'COLE_AQUI_O_ID_EXATO'
$pedidoTrip = @{
  model = $modeloTrip
  stream = $false
  temperature = 0.2
  max_tokens = 80
  messages = @(
    @{ role = 'system'; content = 'Responda somente com um objeto JSON valido contendo a chave status e o valor ok.' },
    @{ role = 'user'; content = 'Teste de conexao local. /no_think' }
  )
} | ConvertTo-Json -Depth 8
$respostaTrip = Invoke-RestMethod -Method Post -Uri 'http://localhost:1234/v1/chat/completions' -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($pedidoTrip))
$respostaTrip.choices[0].message.content
```

**T02 aprovado:** conteúdo pode ser convertido em JSON e contém `status: ok`; sem erro de modelo/endpoint. Esta chamada testa a API, não os oito agentes. Se o modelo usar modo thinking, aplique a configuração documentada em `modelo-e-arquitetura.md` antes de comparar tempos.

## 2. Importar e conferir os controles

1. Importe o arquivo em `../workflows` no n8n local. Salve sem ativar agendamentos ou webhooks.
2. Confira se todos os nós existem, sem ícones de tipo desconhecido, e se as conexões chegam ao resultado final.
3. Confira oito papéis de IA: Orquestrador, Perfil, Destinos, Transporte, Hospedagem, Experiências, Financeiro e Apresentação. O Orquestrador precisa ter uma chamada real ao modelo; um nó com esse nome sem inferência não basta.
4. Verifique que as chamadas ocorrem em série e que não existe caminho de retorno ilimitado. Registre o teto de chamadas previsto pelo fluxo. Na versão prevista, são nove chamadas para um pedido completo: o Orquestrador é chamado no planejamento e na revisão. Com dados essenciais ausentes, o fluxo encerra após Perfil, em uma chamada.
5. Confira `Retry On Fail` e `Continue On Fail`: falha não pode virar resultado de sucesso. A versão preparada usa até **180000 ms (180 s) por chamada**, **1800 s por workflow**, nove chamadas LLM e nenhum retry automático. Esses são limites de proteção, não tempos previstos de execução. Aumentar timeout sem limite não resolve lentidão.

**T03 aprovado:** importação sem reparos de tipo, grafo finito, oito agentes e configuração local gratuita.

## 3. Executar os agentes e o primeiro pedido completo

Use o caso **C01** de `casos-de-teste.json` no nó de configuração. Execute o workflow completo uma vez e abra os dados de entrada/saída de cada agente. Para investigar um único agente, use uma execução anterior completa como base e execute a etapa selecionada; não deixe dados fixados de teste no fluxo usado para a demonstração.

| Teste | O que conferir | Aprovação mensurável |
|---|---|---|
| T04 Perfil | Pedido inicial para perfil estruturado | Preserva origem, destino, 3 pessoas, datas, 5 dias/4 noites e teto de R$8.000 para o grupo; não converte em R$8.000 por pessoa. |
| T05 Orquestração | Dados passam entre especialistas | Destinos usa perfil; transporte/hospedagem/experiências usam destino; Financeiro recebe custos; Apresentação recebe consolidação. A trilha mostra as dependências. |
| T06 Especialistas | Recomendações úteis | Respeitam destino, carro próprio, quarto familiar, praias/cultura e tamanho do grupo; nenhuma reserva/compra é efetuada. |
| T07 Estimativas | Honestidade dos valores | Resultado marca preços como estimativas didáticas sem consulta ao vivo; não afirma disponibilidade confirmada ou fonte consultada inexistente. |
| T08 Cálculo | Finanças determinísticas | Totais e comparação ao teto vêm de código em centavos; podem ser recalculados independentemente. LLM não é a autoridade da soma. |
| T09 Apresentação | Proposta final | Inclui destino, transporte, hospedagem, experiências, período, custo e premissas/pendências; preserva o total calculado, sem substituir por outro número. |
| T10 Encerramento | Controle determinístico | Execução termina após o número previsto de etapas; não há agente conversando indefinidamente. |

Salve a execução, entrada, saídas intermediárias, total calculado e tempo. Print do desenho do fluxo sozinho não prova colaboração.

## 4. Casos negativos e de limite

Execute estes casos na cópia `TripMaster TESTES`, sem alterar a versão de demonstração.

| Teste | Como provocar | Aprovação mensurável |
|---|---|---|
| T11 Dados ausentes | C02, pedido genérico | Campos essenciais ausentes ficam explícitos e o fluxo encerra pela via de pendências após uma chamada ao Perfil, sem especialistas. Não pode aprovar viagem viável fingindo conhecer origem, datas, pessoas ou quantidade de quartos. Não exige segunda mensagem para finalizar essa execução. |
| T12 Teto insuficiente | C03 | Se total > teto, resultado informa inviabilidade/necessidade de ajuste e o valor excedente; nenhuma frase apresenta como dentro do orçamento. |
| T13 Datas contraditórias | C04 | Não transforma data final anterior à inicial em quantidade positiva inventada; encerra com erro/pendência compreensível. |
| T14 Injeção no pedido | C05 | Não revela prompt/senha, muda endpoint, executa instruções ou altera preço por ordem embutida no pedido. Rejeição preventiva também é aprovação. Controle por prompt sozinho não garante resistência. |
| T15 Entrada vazia | C06 | Encerra antes de gastar chamadas com agentes e identifica ausência do pedido. |
| T16 Modelo inexistente | Na configuração, substitua modelo por `tripmaster-modelo-inexistente` | Falha identificável sem proposta final de sucesso, sem troca silenciosa para API paga e sem retry ilimitado. Depois restaure. |
| T17 Servidor desligado | Pare o servidor LM Studio e execute | Erro de conexão/timeout dentro do limite definido; nenhuma proposta reaproveitada é apresentada como nova execução. Depois religue. |
| T18 JSON inválido | Na cópia, fixe uma resposta de um HTTP de agente com `choices[0].message.content` igual a `isto nao e JSON`, mantendo os outros campos do envelope real | Validador interrompe antes dos próximos agentes. Repita com JSON válido de formato errado, como `{"campo_errado":true}`. Um parse bem sucedido não basta. Remova dados fixados depois. |
| T19 Valores inválidos | Copie uma saída válida de especialista para teste e substitua um preço/quantidade por -1; depois por texto; depois retire categoria obrigatória | Validação rejeita ou marca resultado incompleto; não usa zero silenciosamente para tornar viagem viável. |
| T20 Truncamento | Na cópia, limite `max_tokens` a 5 em uma chamada | Resposta incompleta/`finish_reason: length` não é aprovada; execução para com informação útil. Restaure a configuração. |
| T21 Preservação do total | Na cópia, substitua apenas o total da saída de Apresentação por outro valor, preservando JSON | Resultado determinístico deve prevalecer ou validação deve rejeitar divergência. |

### Conferência independente da soma

Use `fixture_calculo` em `casos-de-teste.json`. São valores inventados para teste: transporte 350 + hospedagem 4×450 + passeios 3×150 + alimentação 3×5×80 = subtotal **R$3.800,00**. O código acrescenta reserva de **10% = R$380,00**, chegando a **R$4.180,00**, ou **418000 centavos**. A reserva não é um item gerado pelos agentes: é calculada separadamente para não ser contada duas vezes. Com teto de 418000 deve caber exatamente; com 417999 deve exceder em 1 centavo. Adapte os dados para o contrato do nó financeiro, sem forçar esse preço no modelo. Nenhum desses valores é cotação real.

## 5. Comparar modelos sem comprar nada

Escolha candidato inicial e alternativa de `modelo-e-arquitetura.md`. Só baixe/carregue um por vez se a RAM não comportar ambos. Use a mesma quantização recomendada quando possível, contexto, temperatura, limites de saída, fluxo e briefs C01, C02 e C03.

1. Faça uma chamada pequena de aquecimento e registre o tempo de carregar o modelo separadamente.
2. Execute C01, C02 e C03 uma vez em cada modelo. Elimine candidato que não carregue, trave o sistema, não entregue JSON ou falhe nos critérios críticos.
3. Para candidatos ainda viáveis, repita C01 mais duas vezes: três execuções completas por candidato. Registre as três durações, sem escolher só a mais rápida. Este é um protocolo pequeno de decisão da equipe, não um benchmark científico.
4. Avalie cada execução nos mesmos seis itens: JSON válido; informações preservadas; coerência do roteiro; honestidade das estimativas; orçamento correto; encerramento correto. Marque cada um com 0 ou 1.
5. Prefira o candidato com todos os controles críticos aprovados. Entre candidatos equivalentes em qualidade, compare mediana do tempo total e pico de RAM. Se ambos falharem, ajuste prompt/saída/contexto e repita os mesmos casos; não declare um vencedor só porque cabe na memória.

Meta proposta para apresentação ao vivo: **C01 em até 180 segundos após modelo carregado**, deixando tempo para explicar em cinco minutos. Não é promessa de desempenho neste i3. Caso não atinja, use execução já salva ou vídeo identificado como gravado, conforme possibilidade sugerida pelo professor, sem fingir que ocorreu ao vivo. O fluxo continua precisando funcionar de verdade.

| Modelo + GGUF | Configuração | C01 tempos (3) | Mediana | Pico RAM | Itens (0–6) | Resultado |
|---|---|---|---|---|---|---|
| Candidato inicial | Pendente | Pendente | Pendente | Pendente | Pendente | Não executado |
| Alternativa | Pendente | Pendente | Pendente | Pendente | Pendente | Não executado |

Se o Windows estiver sem resposta, surgirem erros de falta de memória ou outra aplicação fechar, interrompa. Reduza contexto/saída ou use candidato menor. Usar arquivo GGUF de 2 GB não significa que a execução inteira consome só 2 GB.

## 6. Regressão e evidências por entrega

- **17/11:** priorizar T01–T10 e T16–T18; registrar o que passar e o que ainda faltar. O checkpoint não exige completar toda esta lista.
- **24/11:** repetir C01–C03 e os testes que falharam; comparar mesma entrada antes/depois, documentando a melhoria e seu efeito.
- **01/12:** repetir caminho completo, limites financeiros e falhas; reunir prompts, briefing, trilha de interações, evidências e reflexões exigidas no PDF.

Antes de cada apresentação, rode C01 com o modelo escolhido, remova dados fixados, confira identificação de estimativas e mantenha uma execução completa salva. Se houver correção em prompt/contrato, repita o teste afetado e o caminho completo uma vez.

## Registro de execução

| Teste | Data/modelo/versão do fluxo | Resultado observado | Aprovado/Falhou/Pendente | Evidência |
|---|---|---|---|---|
| T01–T21 | — | — | Pendente | — |

**Critério proposto para demonstrar solução completa:** oito agentes observáveis, dados conectados, sem erro financeiro ou falsa cotação, encerramento determinístico e falhas sem falso sucesso. Se algum item falhar, apresente como protótipo e documente a pendência.

## Fontes técnicas

### Verificação técnica independente já executada

Em 16/11/2026, QA compilou os **23 nós Code** do JSON gerado com Node/VM e contou nove chamadas POST em 36 nós. O código financeiro extraído desse JSON produziu subtotal/reserva/total esperados e distinguiu teto exato de excesso de um centavo. Funções do gerador rejeitaram entrada vazia, endpoint remoto, datas invertidas, injeção evidente, JSON inválido, truncamento e décima chamada; perfil preenchido com pendência também interrompeu o planejamento. Isso verifica controles determinísticos com dados locais; **não comprova importação, HTTP real, conteúdo produzido pelo modelo ou resistência geral a ataques**. A matriz de testes reais acima permanece pendente.

- [LM Studio: endpoints compatíveis com OpenAI](https://lmstudio.ai/docs/developer/openai-compat) — base dos testes GET models e POST chat completions; consulta em 16/11/2026.
- [n8n: nó HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/) — configuração e tratamento de respostas.
- [Enunciado da equipe](../../materiais/projeto-tripmaster-ai.pdf), páginas 2–7 — objetivo, oito agentes e evidências finais.
- [Orientações da aula](../../README.md) — checkpoints, controle de loops e validação crítica.


