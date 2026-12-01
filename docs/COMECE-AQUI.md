# Retomar o TripMaster AI

**Antes de começar:** leia [onde paramos](RETOMADA.md) e [o estado da validação](VALIDACAO.md). Atualização de 01/12/2026: o JSON Webhook atualizado foi incorporado a `workflows/tripmaster-ai-webhook.n8n.json` e ao gerador. Ele ainda precisa ser importado no editor n8n e testado com inferência real.

O fluxo completo dos oito agentes continua sem validação real ponta a ponta com LM Studio. O diagnóstico desta retomada observou n8n e LM Studio desligados. O modelo e a máquina de demonstração precisam ser conferidos com a equipe antes da inferência.

## Acesso rápido

- [Guia do grupo em texto simples](GUIA-DO-GRUPO-TRIPMASTER.txt).
- [Pacote v03 para Julia](../entregas/TripMaster-para-Julia-2026-11-26-v03.zip) e [instruções da transferência](../entregas/TripMaster-para-Julia-2026-11-26-v03/LEIA-PRIMEIRO.md): tela funcional, proxy local, workflow manual, simulação e exportação Webhook.
- [Workflow integrado à tela](../workflows/tripmaster-ai-webhook.n8n.json); é o fluxo a importar para testar a interface. Preserve o workflow manual abaixo para diagnóstico.
- [Guia para ligar tela, n8n e LM Studio](GUIA-CONEXAO-TELA-N8N-LMSTUDIO.md).
- [Einstein protegido: funcionamento, testes e link no n8n](PROTECOES-EINSTEIN-2026-11-23.md).
- [JSON atual do Einstein isolado](../workflows/tripmaster-financeiro.n8n.json).
- [JSON do fluxo completo](../workflows/tripmaster-ai.n8n.json). Consulte [VALIDACAO.md](VALIDACAO.md) para a revisão atual; a aprovação do Einstein isolado não aprova o conjunto com IA real.
- [Histórico das rodadas anteriores](historico/README.md).

## O que já está preparado

- [Preparar o ambiente com um comando](AMBIENTE.md): diagnóstico rápido e inicialização opcional, respeitando a escolha de manter o terminal aberto.

- [Inputs e outputs já configurados](INPUTS-OUTPUTS.md), incluindo exemplos do Financeiro de Arthur.
- [Divisão dos agentes pela equipe](EQUIPE.md).

- [Plano e prioridades](PLANO.md).
- [Pesquisa de modelo e arquitetura](modelo-e-arquitetura.md).
- [Prompts dos oito agentes](../prompts).
- [Workflow para teste pela tela](../workflows/tripmaster-ai-webhook.n8n.json).
- [Workflow com gatilho manual](../workflows/tripmaster-ai.n8n.json), para diagnóstico isolado.
- [Passo a passo dos testes](testes.md) e [entradas de teste](casos-de-teste.json).
- Skill de retomada em [`skill/tripmaster-ai/SKILL.md`](../skill/tripmaster-ai/SKILL.md). Para retomar com Codex, peça: **Use $tripmaster-ai e me acompanhe a partir do COMECE-AQUI; vamos instalar o ambiente, importar o fluxo e executar os testes reais.**

O fluxo usa os mesmos oito papéis exigidos pelo professor. São instruções distintas e requisições reais separadas ao modelo; não exige oito modelos nem oito processos.

## 1. LM Studio normal

1. Instale a versão normal para Windows no [site oficial](https://lmstudio.ai/download). A versão Bionic não é necessária para este projeto.
2. Para reproduzir o Einstein isolado já testado, procure **Qwen3 1.7B GGUF**, variante **Q4_K_M** da LM Studio Community. Confira nome, autor e quantização: 1.7B não é 17B. Essa configuração não aprova o modelo para todos os papéis; cada integrante deve registrar seus testes para a escolha final da equipe.
3. Leia [a pesquisa](modelo-e-arquitetura.md) antes de baixar uma alternativa. Não baixar vários modelos ao mesmo tempo.
4. Carregue só esse modelo. Comece com contexto de **4096 tokens**, se a interface permitir. Evite o contexto máximo anunciado, que consome mais memória. Feche programas desnecessários.
5. Faça uma pergunta curta em português. Se não carregar ou travar, anote o erro antes de alterar várias opções.
6. Abra **Developer** e inicie o servidor local. Use a porta **1234** e acesso por `127.0.0.1`/`localhost`; mantenha **Serve on Local Network desativado** neste cenário.
7. Abra no navegador `http://127.0.0.1:1234/v1/models`, ou rode no PowerShell:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:1234/v1/models'
```

8. Copie o `id` exato do modelo retornado. O nome mostrado na busca e o ID da API podem ser diferentes.

Se ativar autenticação no LM Studio, configure a credencial equivalente no HTTP Request do n8n; não publique tokens no JSON ou nas capturas. O pacote inicial assume servidor acessível apenas localmente sem autenticação. Não precisa de chave da OpenAI.

O contexto 4096 e a escolha do modelo são configurações iniciais para teste, não garantia de RAM ou desempenho. A cada mudança, use os mesmos casos para comparar resultados.

## 2. Iniciar o n8n gratuito no computador

Sua conta do site é separada da instalação local. Para evitar depender do prazo do trial e para acessar o LM Studio pelo endereço local, a proposta é usar **n8n Community no mesmo Windows**, sem Docker nesta primeira versão.

Node.js **v24.18.0** e npm **11.16.0** já foram encontrados na máquina. A documentação consultada aceita Node 20.19 a 24.x. npm foi marcado como depreciado a partir do n8n 3.0; por isso este guia fixa **n8n 2.47.7**, versão estável identificada na pesquisa, em vez de usar latest sem controle. A disponibilidade dessa versão no registro foi verificada; a instalação e execução ainda precisam ocorrer no seu computador.

Abra PowerShell e rode, uma linha por vez:

```powershell
$env:N8N_LISTEN_ADDRESS = '127.0.0.1'
$env:N8N_HOST = 'localhost'
$env:N8N_PORT = '5678'
npx --yes n8n@2.47.7
```

Esse comando baixa dependências na primeira execução e pode demorar. Não cobra assinatura. Se o PowerShell impedir `npx.ps1`, use o executável Windows `npx.cmd --yes n8n@2.47.7` no lugar da última linha. Não desative políticas de execução do sistema inteiro.

Depois:

1. Abra `http://localhost:5678`.
2. Crie o usuário proprietário **local** solicitado pelo n8n. Isso não é contratar o Cloud.
3. Mantenha o terminal aberto enquanto estiver usando o fluxo. Para encerrar o n8n, use Ctrl+C nesse terminal.

Não estamos configurando serviço de inicialização, servidor público, túnel ou hospedagem. Também não estamos alterando nem cancelando sua conta Cloud.

Fontes: [instalação npm](https://docs.n8n.io/hosting/installation/npm/), [Community](https://docs.n8n.io/hosting/community-edition-features/). Se a versão fixada deixar de ser viável, revisar o guia antes de trocar para a versão mais recente.

## 3. Importar e configurar o fluxo

1. No editor local, crie um workflow.
2. No menu de três pontos do workflow, escolha **Import from File**.
3. Para testar a interface, selecione `../workflows/tripmaster-ai-webhook.n8n.json`. Importe o fluxo com gatilho manual apenas para diagnóstico.
4. No nó **Configurar viagem**, confira o valor de `modelo` contra o **ID exato** encontrado em `/v1/models` e ajuste se estiver diferente. Mantenha `baseUrl` como `http://127.0.0.1:1234/v1`.
5. Confira a URL base local. Os caminhos `/v1` e `/chat/completions` já são definidos pelo fluxo: não duplique trechos da URL. Veja o campo que veio no JSON antes de editar.
6. Comece com o briefing completo que veio como exemplo. Depois substitua pelo caso que deseja executar.
7. Salve. Não precisa publicar ou ativar um gatilho público: o protótipo começa manualmente.

Fonte para o menu: [importação de JSON no n8n](https://docs.n8n.io/workflows/export-import/).

O mesmo endereço `localhost` aponta para computadores diferentes quando n8n está na nuvem e LM Studio no seu Windows. **Importar este JSON no Cloud não torna seu LM Studio acessível automaticamente.** O pacote foi preparado para execução local; usar Cloud exigiria outra configuração de rede, não necessária aqui.

## 4. Executar com evidência

1. Siga o roteiro em [testes.md](testes.md), começando pela conexão e um agente, antes de executar tudo.
2. Rode uma execução de cada vez. Uma única execução completa pode exigir nove chamadas: o Orquestrador aparece no planejamento e na revisão.
3. Observe as saídas intermediárias. Não trate todo nó verde como prova de que o conteúdo está correto.
4. Confira se os dados do cliente foram respeitados, se os custos foram somados e se a proposta avisa quando é inviável ou incompleta.
5. Registre o tempo real. Não prometer uma demonstração inteira ao vivo dentro de cinco minutos sem medir antes.
6. Se funcionar, salve capturas do canvas, entrada, passagens entre agentes, revisão de custos e proposta. Grave um vídeo curto real se a geração for lenta.

Não precisamos que todos os casos passem de primeira. Precisamos identificar o que funciona, corrigir os erros prioritários e apresentar limitações reais.

## 5. Quando algo falhar

| Sintoma | Verificar primeiro |
|---|---|
| Conexão recusada na porta 1234 | Servidor do LM Studio iniciado, porta, endereço e modelo carregado |
| Modelo não encontrado | ID copiado de `/v1/models`; não usar só o nome comercial |
| Erro 401 | Autenticação do LM Studio e credencial HTTP correspondente |
| JSON inválido ou resposta truncada | Modelo escolhido, modo de raciocínio, limite de saída e logs do LM Studio |
| Faltam dados da viagem | Completar o briefing inicial para uma nova execução; não forçar uma proposta baseada em dados inventados |
| Estouro de contexto | Inspecionar tamanho das entradas; reduzir texto e manter estado compacto |
| Windows lento ou sem memória | Fechar apps, um modelo carregado, uma execução; reduzir contexto e consultar alternativa na pesquisa |
| n8n não inicia | Versão de Node, log do terminal e ocupação da porta 5678 |
| Proposta acima do orçamento | Resultado pode ser uma reprovação correta; não alterar o status só para parecer sucesso |

Não repetir chamadas indefinidamente para esconder uma falha. Guarde mensagem de erro e nó em que aconteceu.

## 6. Depois da primeira execução real

Atualize a evidência em `VALIDACAO.md`, registre a divisão dos agentes pelos integrantes e prepare o documento de apoio ao apresentador com os resultados reais. A entrega final inclui GitHub e reflexões; o checkpoint de amanhã pode apresentar progresso parcial.
