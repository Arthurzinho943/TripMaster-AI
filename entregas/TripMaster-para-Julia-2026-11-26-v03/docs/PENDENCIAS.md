# Estado de preparacao para a Julia - 26/11/2026

## Preparado nesta versao

- A interface tem textarea e botao reais, envia `{ briefing }`, aguarda o workflow e apresenta erro, pendencias, resumo e total estimado.
- O servidor Node.js da tela fica preso a `127.0.0.1`, aceita apenas a rota `/api/proposta`, valida a origem local e limita o briefing a 4000 caracteres.
- O servidor encaminha o pedido ao n8n pelo webhook de teste local. O navegador nao chama o LM Studio e nao precisa de CORS entre a pagina e o n8n.
- Foi criado `tripmaster-ai-webhook.n8n.json`, com Webhook POST, entrada `body.briefing`, resposta do ultimo node como primeiro JSON, modelo mantido no node de configuracao e workflow inativo.
- O fluxo manual e a simulacao original foram preservados.
- Validacoes locais em 26/11: 22/22 casos tecnicos do workflow; 15/15 checks QA dos Code nodes; 27/27 regressao do Financeiro; contrato do Webhook e proxy local aprovados por teste com resposta n8n simulada.

## Falta a Julia verificar no computador dela

1. Importar o novo JSON do Webhook no editor n8n e confirmar que os 45 nodes e as conexoes aparecem sem alerta.
2. Configurar o ID do modelo carregado no LM Studio.
3. Rodar um briefing ficticio pela interface e confirmar entrada no Webhook, nove chamadas sequenciais e resposta na tela.
4. Rodar briefing com dados essenciais ausentes e conferir que o fluxo devolve pendencias.
5. Revisar a semantica do resultado, latencia e memoria; registrar o modelo, quantizacao, contexto, duracao e primeiro erro.
6. Confirmar se a equipe vai usar o LM Studio local ou a API Google/Gemini. Essa avaliacao ainda depende do teste iniciado por Arthur; nao trocar provedor ate registrar resultado, modelo, limites e custo.
7. Confirmar na orientacao do curso a divergencia entre AutoGen citada no PDF e n8n/LM Studio utilizados no prototipo.

## Nao tratar como validado

- O novo Webhook ainda nao foi importado ou executado no motor/editor n8n desta maquina.
- Oito chamadas reais com LM Studio/Gemini nao foram executadas por esta versao; n8n e LM Studio estavam parados no diagnostico de retomada.
- A interface e proxy foram exercitados contra resposta HTTP simulada, nao uma inferencia real.
- Testes anteriores da simulacao e do Financeiro isolado nao aprovam a integracao completa nem a qualidade dos oito agentes.
- O PDF de passo a passo foi criado nesta versao para orientar a Julia do inicio da importacao a preparacao da entrega. Os testes reais e as telas resultantes continuam pendentes; depois da execucao, atualizar o documento se os rótulos ou a experiencia observada forem diferentes.

## Como a Julia deve reportar uma falha

Enviar a versao do n8n, o modelo e quantizacao, o ID retornado em `/v1/models`, o primeiro node vermelho, a mensagem exibida e o tempo ate a falha. Usar apenas briefing ficticio. Nao enviar credenciais, chaves ou dados pessoais.
