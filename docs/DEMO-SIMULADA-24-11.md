# Demonstração do fluxo n8n sem modelo — 24/11/2026

## Abrir e executar

O workflow de demonstração foi importado no n8n local com ID `4kTSioqQZAiSxiiT`:

`http://localhost:5678/workflow/4kTSioqQZAiSxiiT`

1. Abra esse workflow no editor n8n. O nome contém **DEMONSTRACAO SIMULADA (sem IA)**.
2. Clique **Execute workflow** no gatilho manual.
3. Abra o nó **Proposta final e evidencias** e confira `modo_execucao: SIMULADO_SEM_IA`, nove interações, custo calculado e resultado. Se aparecer erro, registre o primeiro nó que falhou.

O arquivo importável é [`../workflows/tripmaster-simulado.n8n.json`](../workflows/tripmaster-simulado.n8n.json). Para recriá-lo a partir do workflow de produção preservado, execute `node scripts/gerar-workflow-simulado.mjs` na pasta do projeto.

## O que esse teste demonstra

As nove respostas de agentes são fixtures didáticas fixas dentro de nós Code. O n8n ainda executa as etapas de preparação, validação, passagem de dados, cálculo em centavos e consolidação. O caso fixo é uma viagem de Recife a João Pessoa, 10 a 14/07/2027, com teto de R$ 8.000,00. As respostas não são adaptadas ao texto digitado em **Configurar viagem**.

Nenhum nó HTTP permanece nessa cópia. Não há chamada ao LM Studio, inferência, consulta de preços, compra ou reserva. Os prompts estão presentes nos nós de preparação, mas o simulador não os envia a um modelo. O JSON de produção permanece em [`../workflows/tripmaster-ai.n8n.json`](../workflows/tripmaster-ai.n8n.json) e ainda requer as correções e os testes de integração registrados em [RETOMADA.md](RETOMADA.md).

## Estado observado

- Importação CLI no n8n 2.47.7: concluída com sucesso, um workflow inativo criado. A revisão dos metadados foi reimportada no mesmo ID.
- Estrutura local: 36 nós, 34 ligações, 33 scripts Code compilados, zero nós HTTP.
- Execução pelo motor n8n concluída em 24/11/2026 às 18h14 UTC, usando porta 5680 só no processo CLI para evitar conflito com a instância aberta. Status `success`; 34 nós percorridos; último nó **Proposta final e evidencias**. A saída marcou `SIMULADO_SEM_IA`, nove etapas simuladas e zero chamadas LLM reais.
- Cálculo observado no motor: subtotal 380000 centavos, reserva 38000, total 418000 (R$ 4.180,00), teto 800000 (R$ 8.000,00) e saldo 382000 (R$ 3.820,00). Evidência sanitizada: [`../evidencias/n8n-fluxo-simulado-2026-11-24.json`](../evidencias/n8n-fluxo-simulado-2026-11-24.json). Nenhum log bruto ou token foi salvo.

Para repetir pelo CLI sem fechar o n8n já aberto, execute no PowerShell, na pasta `tripmaster`:

```powershell
$env:N8N_RUNNERS_BROKER_PORT='5680'
npx.cmd --no-install n8n@2.47.7 execute --id=4kTSioqQZAiSxiiT --rawOutput | node scripts/resumir-execucao-simulada.mjs
```

O resumo é salvo em `evidencias/`; o CLI pode demorar cerca de um minuto para iniciar.
