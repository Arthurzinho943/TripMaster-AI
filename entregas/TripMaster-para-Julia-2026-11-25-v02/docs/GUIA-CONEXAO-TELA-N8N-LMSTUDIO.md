# Guia de conexão: tela, n8n e LM Studio

Este guia explica a ordem da transferência e o que falta para o chat chamar o fluxo. Ele descreve o estado real da versão v02 entregue em 25/11/2026.

## Antes de começar: o que já conecta

```text
LM Studio ←→ n8n (nove chamadas sequenciais)     ✅ previsto no JSON de produção
Tela mockup ──X──> n8n                            ⏳ não conectado
```

O arquivo `mockups/chat-tripmaster.html` é somente uma imagem de interface. O botão e o campo de mensagem não enviam dados. O JSON `tripmaster-ai.n8n.json` começa com **Executar manualmente** e tem o briefing fixo no nó **Configurar viagem**. Portanto, importar o ZIP e ligar o servidor do LM Studio permite testar o fluxo manual, mas não conecta o chat.

Para completar a ligação, uma próxima versão do workflow deve trocar a entrada manual por um **Webhook POST**, ler o campo `briefing` enviado pela tela e devolver o resultado final em JSON. A página deve usar `fetch()` para chamar esse webhook. O navegador chama somente o n8n; é o n8n que chama o LM Studio.

## Parte 1 — extrair e testar o ZIP

1. Baixe `TripMaster-para-Julia-2026-11-25-v02.zip` e escolha **Extrair Tudo**.
2. Abra a pasta extraída e leia `LEIA-PRIMEIRO.md`.
3. Inicie o n8n Community e abra `http://127.0.0.1:5678`.
4. Crie um workflow vazio. No menu de três pontos, escolha **Import from File** e selecione `workflows/tripmaster-simulado.n8n.json`.
5. Execute o workflow manualmente. No nó **Proposta final e evidencias**, confirme `modo_execucao: SIMULADO_SEM_IA`, `etapas_simuladas: 9`, `chamadas_llm: 0` e total didático de 418000 centavos.
6. Se isso passar, a Julia confirmou que o pacote e o motor n8n dela executam a simulação. Ainda não testou modelo ou chat.

## Parte 2 — preparar LM Studio na mesma máquina

1. Abra LM Studio e confira qual modelo de chat já está baixado. Anote nome e quantização. Não baixe um modelo maior sem conferir a RAM livre.
2. Carregue o modelo na aba **Chat** ou **Developer**. Deixe um único modelo carregado durante o teste.
3. Na aba **Developer**, ligue **Start server**. Mantenha o padrão local e a porta `1234`; o endereço usado pelo workflow é `http://127.0.0.1:1234/v1`.
4. Em PowerShell, confira a API:

   ```powershell
   Invoke-RestMethod http://127.0.0.1:1234/v1/models
   ```

5. Copie o identificador retornado pelo servidor. A lista pode mostrar modelos baixados sem que estejam carregados; confirme visualmente o modelo carregado no LM Studio.
6. Para a configuração de teste, n8n e LM Studio precisam estar no computador da Julia. `127.0.0.1` sempre aponta para o computador que executa o processo.

## Parte 3 — testar a IA pelo n8n, ainda sem a tela

Quando receber uma versão de produção liberada para teste:

1. No n8n, importe `workflows/tripmaster-ai.n8n.json` em um workflow separado da simulação. Mantenha-o manual e inativo.
2. Abra **Configurar viagem**. Troque `modelo` pelo ID copiado de `/v1/models` e edite `briefing` para um caso fictício completo.
3. Confira `baseUrl: http://127.0.0.1:1234/v1`, deixe o LM Studio ligado e o modelo carregado.
4. Execute manualmente uma vez. Acompanhe os nós. A proposta final deve mostrar aviso de estimativa, pendências e custos calculados.
5. Teste também pedido sem origem/período e teto abaixo da estimativa. Salve versão do modelo, ID, RAM livre, duração e primeiro erro/resultado.
6. Se a máquina ficar sem memória ou o n8n falhar, pare. Não inicie várias execuções ao mesmo tempo.

## Parte 4 — conectar a tela ao fluxo (ainda requer implementação)

Esta seção só se aplica depois que Arthur fornecer uma versão de workflow com Webhook. O JSON v02 incluído no pacote **ainda não tem esse gatilho**.

1. No n8n, duplique o fluxo de produção validado para criar uma cópia de integração.
2. Troque **Executar manualmente** por **Webhook** e configure `POST` com um caminho simples, por exemplo `tripmaster-proposta`.
3. Configure a resposta do Webhook para **When Last Node Finishes** e **First Entry JSON**, para devolver o objeto do nó final. Defina **Allowed Origins (CORS)** apenas para a origem local da tela, por exemplo `http://localhost:5173` (o valor precisa coincidir exatamente com o endereço onde ela abre).
4. Ajuste **Configurar viagem** para usar o corpo recebido, com uma checagem equivalente a `briefing = $json.body.briefing`. Preserve modelo, URL local e limites do fluxo. Se o briefing não existir ou exceder o limite, devolva erro controlado.
5. Inicie a tela num servidor local de desenvolvimento (por exemplo, `http://localhost:5173`). Não abra o HTML como `file://`; use uma origem HTTP estável para que CORS possa ser configurado.
6. A tela precisa ter uma caixa de texto real, botão Enviar, estado “processando”, área de erro e área separada para a proposta. O mockup atual precisa receber esses controles e código JavaScript.
7. No evento de envio, a tela faz um `POST` ao webhook e envia JSON `{ "briefing": "texto digitado pelo usuário" }`. Ela aguarda o fim das nove etapas e lê o JSON retornado. Não deve chamar `http://127.0.0.1:1234` diretamente.
8. Primeiro use a **Test URL** do Webhook e o botão **Listen for Test Event** no n8n. Envie um pedido fictício pela tela. Confirme que o evento chega ao n8n e que a resposta JSON volta à área de resultado.
9. Depois dos testes e com o fluxo aprovado, ative/publique a cópia no n8n e troque a tela para a **Production URL** exibida no nó. Não coloque segredos no JavaScript da página.
10. Se o navegador acusar CORS, confira se a origem da tela corresponde exatamente ao valor permitido no nó Webhook. LM Studio não precisa aceitar chamadas do navegador; ele recebe chamadas internas do n8n.

Exemplo conceitual do pedido que a tela enviará, após existirem o campo real e o webhook:

```js
const resposta = await fetch("http://127.0.0.1:5678/webhook-test/tripmaster-proposta", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ briefing: textoDigitado })
});

if (!resposta.ok) throw new Error("O fluxo não concluiu. Confira as execuções no n8n.");
const proposta = await resposta.json();
areaResultado.textContent = proposta.proposta_markdown;
```

O nome da rota e a estrutura exata da resposta dependem da versão de workflow que for construída. Esse trecho é referência de integração, não código já inserido no mockup.

## Limite do modo síncrono

O fluxo faz nove chamadas em sequência e cada uma pode demorar. Nesse primeiro desenho, a tela fica em “processando” até a resposta completa. Não mostrar progresso percentual inventado. Se o navegador ou o webhook encerrar antes da resposta, será preciso criar uma API assíncrona: o n8n devolve um ID de execução e a tela consulta o estado até terminar. Isso ainda não foi construído.

Para a demonstração local, mantenha tela, n8n e LM Studio no mesmo computador. Uma tela hospedada na internet não alcança o `127.0.0.1` do computador da Julia. Não exponha LM Studio na rede para resolver isso; o front chama o n8n local.

## Sinais de que está conectado

- O envio da tela cria uma execução visível no n8n.
- O primeiro nó recebe o texto enviado, sem depender do briefing fixo.
- Os nós de IA chamam `http://127.0.0.1:1234/v1/chat/completions` sequencialmente.
- A resposta JSON final volta à tela, e o estado de erro aparece quando uma etapa falha.
- Uma execução real salva o modelo usado, duração e limitações. A simulação fixa continua identificada como `SIMULADO_SEM_IA`.

## Referências oficiais

- n8n [Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) e [Respond to Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook/).
- LM Studio [servidor local](https://lmstudio.ai/docs/developer/core/server), [endpoints compatíveis com OpenAI](https://lmstudio.ai/docs/developer/openai-compat) e [configurações do servidor](https://lmstudio.ai/docs/developer/core/server/settings).
