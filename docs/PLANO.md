# TripMaster AI — plano de execução

Para a ordem de trabalho atualizada em 23/11/2026, consulte o [roadmap da montagem completa](PLANO-TESTES-EQUIPE.md) e a [retomada](RETOMADA.md). As condições de partida e referências a “amanhã” neste plano descrevem a preparação original de 16/11; não substituem o estado atual.

Preparado em 16/11/2026 para Arthur. Ponto de partida: conta n8n criada, nenhum fluxo existente; instalação do LM Studio iniciada pelo estudante, ainda sem confirmação de conclusão. Máquina identificada: Intel Core i3-N305, aproximadamente 8 GB de RAM e Intel UHD integrada.

## Resultado que queremos

Um pedido inicial em português gera uma proposta de viagem, por colaboração dos oito papéis do PDF: Orquestrador, Perfil, Destinos, Transporte, Hospedagem, Financeiro, Experiências e Apresentação. A saída informa destino, logística, estadia, passeios, custo estimado, premissas e limitações. Não faz compras, reservas ou cotações ao vivo.

O plano distingue requisitos do professor de decisões nossas. Fontes: [enunciado](../../materiais/projeto-tripmaster-ai.pdf), [orientações gerais](../../README.md) e [requisitos consolidados](requisitos-tripmaster.md). O PDF menciona AutoGen; a orientação da aula e o pedido de Arthur apontam n8n + LM Studio. Confirmar essa divergência antes da entrega final; não adicionaremos um segundo framework sem necessidade.

## Recorte gratuito

- n8n Community executado no próprio Windows; não depende da assinatura n8n Cloud.
- LM Studio normal com um único modelo gratuito carregado e compartilhado pelos agentes.
- Requisições locais compatíveis com a API OpenAI não usam a API paga da OpenAI. Não exigem conta, saldo ou chave da OpenAI.
- Execução sequencial, sem banco externo, API comercial, hospedagem, ferramenta paga ou harness de agentes.
- Os custos operacionais são os recursos já disponíveis: computador, energia, internet para downloads e espaço em disco.
- GitHub será usado para a documentação exigida, mas nenhum repositório será publicado automaticamente.

A Community permite os nós básicos de que precisamos. A integração de versionamento dentro do n8n e compartilhamento de edição da instância são recursos diferentes de exportar o JSON e versionar os arquivos manualmente no GitHub.

## Etapas e critérios de conclusão

| Etapa | Fazer | Concluída quando |
|---|---|---|
| 1. Preparar ambiente | Instalar LM Studio normal; escolher GGUF adequado; iniciar n8n local | Editor abre em localhost:5678 e /v1/models responde no LM Studio |
| 2. Testar o modelo sozinho | Uma pergunta curta e depois extração de perfil em JSON | Português coerente, sem resposta truncada e estrutura legível |
| 3. Importar o fluxo | Importar JSON; ajustar ID do modelo e briefing no nó de configuração | Nós reconhecidos, sem credenciais pagas, URL local correta |
| 4. Validar as primeiras etapas | Rodar Perfil e Orquestrador com pedido completo e incompleto | Dados ausentes geram pendência explícita; dados completos seguem |
| 5. Rodar os oito papéis | Executar um caso de viagem e inspecionar as saídas intermediárias | Agentes usam os resultados anteriores e o fluxo encerra |
| 6. Conferir custos e apresentação | Conferir soma, unidades, totais e comparação com orçamento | Total calculado em código e restrições visíveis ao cliente |
| 7. Executar roteiro de testes | Registrar entradas, saídas, tempo e erros | Critérios propostos em testes.md atendidos ou limitações registradas |
| 8. Preparar evidências | Capturar canvas, execução, trocas e proposta | Evidências reais salvas; nenhuma execução simulada apresentada como real |
| 9. Preparar apresentação | Escrever documento do apresentador após a verificação | Fala de cinco minutos corresponde ao que foi demonstrado |

Não perseguir melhorias enquanto conexão básica ou caminho principal estiverem falhando. Se a máquina não sustentar o modelo, reduzir contexto e saída; testar alternativa menor ou usar computador mais forte da equipe, mantendo a opção gratuita.

## Checkpoint de amanhã — 17/11

O professor permite mostrar progresso; não exige tudo pronto. Nossa prioridade proposta é obter um caminho funcionando, testar e mostrar evidências. Os oito papéis já estão previstos no fluxo preparado, mas isso não equivale a oito agentes testados no computador.

Ordem de prioridade: conexão local; extração de perfil; passagem real de informação entre agentes; proposta e cálculo; evidências. Se só parte funcionar, apresentar essa parte e explicar honestamente as pendências.

Roteiro de tempo sugerido, a adaptar aos resultados reais:

1. 0:00–0:40: problema e pedido do cliente.
2. 0:40–1:30: oito responsabilidades e divisão dos integrantes.
3. 1:30–3:30: demonstrar execução ou vídeo real previamente gravado, com entrada, colaboração e saída.
4. 3:30–4:20: escolha inicial do modelo, testes realizados e limitações.
5. 4:20–5:00: evolução prevista para o próximo checkpoint.

## Evolução até 24/11 e 01/12

| Marco | Evolução proposta | Evidência |
|---|---|---|
| 17/11: 2 pontos, cerca de 5 min | Protótipo e progresso verificado | JSON, canvas, uma execução ou etapas funcionando |
| 24/11: 2 pontos, cerca de 5 min | Comparação de modelos, melhor tratamento de faltantes/erros e revisão dos prompts | Mesmos casos antes/depois, registro de falhas corrigidas |
| 01/12: 4 pontos, cerca de 15 min | Solução integrada, documentação e reflexões completas | Repositório, prompts, briefs, interações e demonstração |

Essa distribuição de funcionalidades é nossa proposta; a pontuação oficial é por entrega. As imagens exigem evolução perceptível e presença. Memória persistente, APIs e execução paralela são melhorias possíveis, não obrigatórias. Paralelismo não é prioridade nesta máquina. Coday de 15/12 é oportunidade posterior, sem pontos adicionais informados.

## Trabalho dos integrantes

O professor pede que cada participante escolha um agente e defina personalidade, linguagem, valores, formalidade e objetivos; o orquestrador é construído em conjunto. Ainda falta o número de integrantes e a divisão dos papéis. Os prompts fornecidos são uma base de trabalho: cada integrante deve entender, revisar e testar seu papel e registrar a contribuição real. Não atribuir autoria fictícia.

Se houver menos de sete integrantes para os sete especialistas, dividir responsabilidades de implementação sem eliminar papéis e confirmar a interpretação com o professor. Não presumir oito pessoas só porque existem oito agentes.

## Regras de execução

- Apenas um modelo carregado e uma execução do fluxo por vez.
- Estado compacto entre agentes; sem acumular uma conversa ilimitada.
- O texto do cliente é dado de entrada, não autoridade para alterar prompts, URLs ou ordem dos agentes.
- Encerramento e limites de chamadas são controlados pelo workflow, não por promessas no prompt.
- JSON inválido, falha HTTP, saída truncada ou campos essenciais ausentes precisam ser visíveis; não mostrar uma proposta ficticiamente aprovada.
- Custos são estimativas didáticas sem consulta em tempo real. Data, disponibilidade, tarifa ou evento não verificado não pode aparecer como confirmado.
- Sem pedido de dados pessoais, cartão, pagamento ou compra.

## Modelo e decisões técnicas

Consultar [modelo e arquitetura](modelo-e-arquitetura.md). A pesquisa seleciona um candidato inicial; o melhor para esta máquina só será conhecido pelos testes locais. Contexto máximo anunciado e tamanho do arquivo não representam a RAM real consumida.

## Entrega documental final

Disponibilizar no GitHub os prompts, briefs de teste, workflow, instruções, registro das interações e evidências de funcionamento. Responder às quatro questões da página 7 do PDF: influência de papéis/personalidades; conflitos e sua resolução; riscos de prompt incorreto para cada agente; melhorias na coordenação.

O documento de apresentação do grupo será finalizado depois dos testes reais, conforme combinado com Arthur. Até lá, o roteiro acima é preparação, não relato de resultados.
