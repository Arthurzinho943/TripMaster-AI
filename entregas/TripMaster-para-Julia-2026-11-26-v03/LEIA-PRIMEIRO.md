# TripMaster AI - pacote para Julia (v03)

Este pacote inclui a interface local funcional, um servidor proxy local e um workflow n8n separado com Webhook. O fluxo manual e a simulacao continuam incluidos para testes isolados.

## Comece por aqui

1. Extraia o ZIP para uma pasta de trabalho e leia primeiro `docs/Guia-Passo-a-Passo-TripMaster-Julia-v03.pdf`. O roteiro também está em `docs/GUIA-CONEXAO-TELA-N8N-LMSTUDIO.md`.
2. Inicie n8n Community e LM Studio no mesmo computador. Carregue um modelo de chat e inicie o servidor local do LM Studio na porta 1234.
3. Importe `workflows/tripmaster-ai-webhook.n8n.json` no n8n. No node `Configurar viagem`, troque `modelo` pelo ID exato exibido em `http://127.0.0.1:1234/v1/models` e salve.
4. No Webhook `Receber pedido da tela`, clique em **Listen for Test Event**.
5. Em uma janela PowerShell, entre nesta pasta e execute `node mockups/servidor-tripmaster.mjs`.
6. Abra `http://127.0.0.1:8788`, escreva um briefing ficticio e envie uma vez. A execucao faz ate nove chamadas sequenciais e pode levar varios minutos.
7. Use `docs/PENDENCIAS.md` para separar o que foi verificado localmente do que ainda precisa de execucao real na sua maquina.

## Arquivos principais

- `mockups/chat-tripmaster.html`: interface de conversa com campo real, estado de espera, erro e resultado separado.
- Na lateral da tela, confira o mapa da integração: navegador `127.0.0.1:8788` → proxy local → Webhook n8n `127.0.0.1:5678` → LM Studio `127.0.0.1:1234`; o JSON final retorna à tela após o fluxo terminar.
- `mockups/servidor-tripmaster.mjs`: serve a interface em loopback e encaminha POST ao Webhook local. Por padrao, usa a URL de teste.
- `workflows/tripmaster-ai-webhook.n8n.json`: oito papeis, nove chamadas, entrada `body.briefing`, resposta JSON final.
- `workflows/tripmaster-ai.n8n.json`: fluxo manual original para depuracao.
- `workflows/tripmaster-simulado.n8n.json`: fluxo fixo sem inferencia, para conferir importacao e motor n8n.
- `docs/Guia-Passo-a-Passo-TripMaster-Julia-v03.pdf`: roteiro completo da extração à preparação da entrega final.
- `prompts/`: os oito prompts em portugues.

## Limites claros

Os testes locais do fluxo completo usam respostas fixas e nao executam inferencia. O novo Webhook, proxy e interface passaram verificacoes de contrato e estrutura, mas ainda precisam ser importados e testados juntos no editor n8n. Este pacote nao prova qualidade semantica, latencia ou memoria dos oito agentes em um modelo real. Nao use como proposta de viagem verificada: nao ha cotacao, disponibilidade, reserva ou compra.

Para usar URL de producao depois dos testes, siga a secao 4 do guia. Mantenha os tres processos locais; nao publique a tela ou LM Studio na internet.
