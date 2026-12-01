# TripMaster AI — transferência v02 para Julia

Pacote gerado em 25/11/2026. A v02 incorpora correções de contratos dos oito papéis e passou em testes locais com respostas fixas/adversariais. Leia `docs/PENDENCIAS.md`: ainda não é uma validação de IA real dos oito agentes. Para o roteiro de conexão da tela, leia `docs/GUIA-CONEXAO-TELA-N8N-LMSTUDIO.md`.

## O que testar primeiro

1. Extraia o ZIP para uma pasta de trabalho.
2. Abra o n8n Community instalado no computador e confirme a versão. A validação no motor de Arthur usou n8n 2.47.7.
3. Importe `workflows/tripmaster-simulado.n8n.json` para conferir o motor sem modelo. Execute manualmente e confira no nó **Proposta final e evidencias**: `modo_execucao: SIMULADO_SEM_IA`, `etapas_simuladas: 9`, `chamadas_llm: 0` e custo total didático de R$ 4.180,00.
4. Esse resultado é fixo e não muda com o briefing. Ele testa a sequência, os Code nodes e o cálculo do n8n, não a qualidade dos agentes.
5. Não execute `tripmaster-ai.n8n.json` até confirmar LM Studio ativo, modelo de chat carregado e identificador correto. Importe a produção como workflow separado e mantenha desativado.

## O que mudou na v02

- Perfil transforma origem/período compostos só de espaços em pendências e encerra antes de chamar os especialistas. Destino desejado pode ficar vazio quando o cliente pede recomendação.
- A revisão do Orquestrador recebe o plano, as instruções e as restrições da etapa inicial.
- Experiências precisa cobrir cada dia, sem repetição; cada entrada pode resumir várias atividades ao longo do dia.
- Einstein escolhe um ID de alternativa permitido; o código gera análise, fatos e alertas financeiros. Resposta em prosa ou ID inválido falha sem fallback.
- Apresentação escolhe uma ordem editorial permitida; o código compõe título e resumo, e preserva roteiro e pendências. Destino, transporte e hospedagem seguem em `dados_proposta`, identificados como sugestões não verificadas.

## Limites da validação

O workflow de produção passou 22 regressões locais. A auditoria independente verificou 15 casos nos Code nodes serializados. As regressões do Einstein passaram 27 casos. A cópia simulada v02 foi importada e executada no motor n8n 2.47.7: 34 nós, nove etapas simuladas, zero chamadas de IA, status success e total didático R$ 4.180,00. Relatórios e escopo estão na pasta `evidencias/`.

Nenhum teste desse pacote comprova inferência local do conjunto de oito papéis. Depois da simulação, Arthur/equipe deve testar a produção com LM Studio, um caso completo e casos de dados ausentes e orçamento insuficiente. Registre modelo/quantização, ID, RAM, contexto, duração, versão n8n, erro e saída final. Não use dados pessoais, não cole chaves e pare no primeiro nó vermelho.

O mockup em `mockups/` é estático e não chama n8n. A interface própria ainda não está integrada.
