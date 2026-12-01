# Guia local: tela, n8n e LM Studio

Atualizado em 01/12/2026 para o JSON Webhook recebido e incorporado ao projeto. O fluxo ainda não foi importado nem executado no editor n8n desta máquina; siga os passos abaixo como procedimento de teste, não como resultado já comprovado.

Este guia acompanha a versao de integracao da tela com o Webhook do n8n. O prototipo continua local: o navegador fala com um pequeno servidor Node.js; esse servidor encaminha o briefing ao n8n; o n8n consulta o LM Studio e devolve o resultado final.

```text
Navegador (127.0.0.1:8788)
    -> servidor local da tela (/api/proposta)
    -> n8n Webhook (127.0.0.1:5678)
    -> LM Studio (/v1/chat/completions em 127.0.0.1:1234)
    -> n8n devolve JSON
    -> tela apresenta o resultado
```

O navegador nunca chama o LM Studio diretamente. O fluxo manual original permanece no pacote para diagnostico; a integracao da tela usa `workflows/tripmaster-ai-webhook.n8n.json`.

## Antes de comecar

- Use dados ficticios. Nao escreva dados pessoais de clientes.
- Mantenha tela, n8n e LM Studio no mesmo computador Windows.
- Esta versao usa LM Studio local e nao depende de uma chave Google/Gemini. A avaliacao de outro provedor segue pendente.
- Uma proposta completa pode fazer nove chamadas sequenciais ao modelo e demorar. Nao clique em Enviar varias vezes.
- Precos, disponibilidade, reservas e compras nao sao verificados pelo prototipo.

## 1. Inicie o LM Studio

1. Abra LM Studio e carregue um modelo de chat que a equipe vai avaliar.
2. No painel **Developer**, inicie o servidor local na porta `1234`. Mantenha a escuta de rede local desativada.
3. Abra PowerShell e consulte o ID de API:

   ```powershell
   Invoke-RestMethod http://127.0.0.1:1234/v1/models
   ```

4. Copie exatamente o valor `id` do modelo que sera usado. A lista da API pode incluir modelos que nao estao carregados; confira a tela do LM Studio.

## 2. Inicie o n8n e importe o workflow da tela

1. Em uma janela do PowerShell, inicie o n8n Community 2.47.7 local conforme `docs/COMECE-AQUI.md` e mantenha essa janela aberta.
2. Abra `http://127.0.0.1:5678` e entre no editor local.
3. Importe `workflows/tripmaster-ai-webhook.n8n.json` em um workflow separado. Nao substitua o workflow simulado nem a versao manual.
4. No no **Configurar viagem**, confira `modelo` contra o ID exato copiado de `/v1/models`; o JSON recebido traz `qwen/qwen3-1.7b` como exemplo. Ajuste se o ID local for diferente. Preserve `baseUrl` como `http://127.0.0.1:1234/v1` e salve.
5. Abra o no **Receber pedido da tela**. Confira metodo `POST`, caminho `tripmaster-proposta`, resposta **When Last Node Finishes** e dados **First Entry JSON**. O workflow canonico gerado pelo projeto registra essas opcoes explicitamente; depois de importar, confirme no editor que o ultimo no retorna JSON em uma unica entrada, como a tela espera.

## 3. Faça o primeiro teste pela tela

1. Com o workflow ainda inativo, abra **Test URL** no no Webhook e clique **Listen for Test Event** (ou **Execute workflow**, conforme a versao do editor).
2. Em outra janela do PowerShell, entre na pasta `tripmaster` extraida do ZIP e execute:

   ```powershell
   node mockups/servidor-tripmaster.mjs
   ```

3. Mantenha essa janela aberta e acesse `http://127.0.0.1:8788` no navegador.
4. Envie um briefing ficticio completo. Exemplo: origem Recife, destino Olinda, tres dias, duas noites, dois adultos, nenhum menor e teto total de R$ 2.000.
5. Aguarde uma unica execucao. O n8n deve mostrar a entrada recebida e, ao concluir, a tela deve apresentar o resultado JSON formatado.
6. Teste tambem origem ou periodo ausente. O fluxo deve devolver `dados_incompletos` e listar pendencias, sem gerar uma proposta completa.
7. Se houver erro, pare no primeiro no vermelho. Anote a versao do n8n, modelo/quantizacao, ID, no, mensagem e duracao. Nao envie chaves nem dados pessoais.

O servidor da tela usa por padrao a URL de teste `http://127.0.0.1:5678/webhook-test/tripmaster-proposta`. Essa URL so funciona enquanto o n8n esta ouvindo um evento de teste.

## 4. Usar a URL de producao local

Faca esta etapa somente depois de revisar o teste.

1. Ative o workflow no n8n. Isso registra a Production URL do Webhook.
2. Encerre o servidor da tela com `Ctrl+C`.
3. Abra PowerShell na pasta `tripmaster` e configure a URL de producao antes de iniciar o servidor:

   ```powershell
   $env:TRIPMASTER_N8N_WEBHOOK_URL = 'http://127.0.0.1:5678/webhook/tripmaster-proposta'
   node mockups/servidor-tripmaster.mjs
   ```

4. Acesse novamente `http://127.0.0.1:8788`. Para voltar ao teste, encerre o servidor e remova a variavel dessa janela com `Remove-Item Env:TRIPMASTER_N8N_WEBHOOK_URL` antes de inicia-lo.

O servidor so aceita enderecos locais, o endpoint da tela e briefing de ate 4000 caracteres. Ele valida a origem do navegador e nao habilita CORS para sites externos. Mantenha a tela em `127.0.0.1`; nao a publique na internet.

## O que esta pronto e o que ainda requer evidencia

- A interface envia o briefing e mostra erros, proposta, custos e pendencias.
- O JSON de integracao atualizado recebe `body.briefing`, mantem o fluxo inativo e devolve o resultado do ultimo no do workflow.
- O ID `qwen/qwen3-1.7b` e apenas o valor de exemplo exportado; use o ID real listado pelo seu LM Studio.
- O proxy local evita que o navegador precise chamar diretamente o n8n ou LM Studio.
- A geracao do JSON e os contratos de entrada podem ser validados localmente sem inferencia.
- A importacao do novo JSON no editor n8n desta maquina e a execucao real dos oito papeis ainda precisam ser feitas. Este ambiente estava com n8n e LM Studio parados na preparacao desta versao.
- O provedor Google/Gemini ainda depende do resultado do teste iniciado por Arthur; nao troque a configuracao do fluxo por conta propria.
- O workflow manual existente continua disponivel para depuracao isolada.

## Referencias n8n

- [Documentacao oficial do Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/): URLs de teste/producao, modo de resposta e formato JSON.
- [Documentacao oficial do n8n: importar e exportar workflows](https://docs.n8n.io/workflows/export-import/).
- [Documentacao do LM Studio: servidor local](https://lmstudio.ai/docs/developer/core/server).
- [Documentacao do LM Studio: API compativel com OpenAI](https://lmstudio.ai/docs/developer/openai-compat).
