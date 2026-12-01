# Preparar o ambiente local

Na pasta `tripmaster`, execute:

```powershell
node scripts/preparar-ambiente.mjs
```

O comando apenas verifica as portas locais, lista IDs do LM Studio e salva `diagnostico-atual.json` e `diagnostico-atual.md`. O limite HTTP e 3 segundos por requisicao, em paralelo. Nao executa inferencia, baixa modelo, inicia servico nem altera conta. A lista `/v1/models` pode incluir modelos baixados sem estarem carregados; confirme a carga no LM Studio.

Para iniciar o n8n, se a porta5678 estiver livre:

```powershell
node scripts/preparar-ambiente.mjs --iniciar-n8n
```

Ou abra `../INICIAR-TRIPMASTER.cmd`. Esta opcao executa `npx.cmd --yes n8n@2.47.7 start` no mesmo terminal, com logs visiveis. A primeira vez pode baixar dependencias do npm. Mantenha o terminal aberto; nao instala servico nem autostart. Porta ocupada ou estado indeterminado impedem iniciar outra instancia. Nao encerra processos existentes. Ao retornar, o launcher aguarda uma tecla para dar tempo de ler o resultado.

Depois abra `http://127.0.0.1:5678`, importe `../workflows/tripmaster-ai.n8n.json` e ajuste o ID em **Configurar viagem**. Os testes reais do agente Financeiro estao em `testes.md`; este helper nao os executa automaticamente. Ele evita repetir verificacoes, mas nao altera nem aumenta a cota do chat.

Verificacao tecnica reproduzivel: `node --test scripts/testar-ambiente.mjs`. Cobre HTTP ativo/inativo, porta ocupada sem HTTP, resposta404 e timeout; usa servidores locais simulados e nunca inicia n8n ou infere com o modelo.
