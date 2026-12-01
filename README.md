# TripMaster AI

Assistente acadêmico de planejamento de viagens feito com oito papéis especializados, orquestrados pelo n8n e executados com um modelo local no LM Studio. O projeto produz uma proposta educacional com estimativas; não consulta preços em tempo real, não reserva serviços e não realiza compras.

> **Estado:** fluxo integrado à tela e documentação preparados. O JSON Webhook atualizado em 01/12/2026 ainda precisa ser importado e executado no n8n com o LM Studio. Os testes locais com respostas simuladas não comprovam inferência real nem qualidade das sugestões.

## Visão geral

O navegador envia o briefing ao servidor local da interface. O servidor encaminha o pedido ao Webhook do n8n, que coordena as etapas e consulta o LM Studio local. O resultado final volta à interface.

```text
Navegador → servidor local da tela → Webhook n8n → LM Studio local
     ← proposta, custos estimados e pendências ←
```

Os oito papéis são Perfil, Orquestrador, Destinos, Transporte, Hospedagem, Experiências Locais, Financeiro (Einstein) e Apresentação. O Orquestrador aparece em duas fases; a proposta completa usa nove chamadas sequenciais ao modelo.

## Comece aqui

1. Leia [docs/COMECE-AQUI.md](docs/COMECE-AQUI.md) para preparar o ambiente e importar o fluxo.
2. Siga [docs/GUIA-CONEXAO-TELA-N8N-LMSTUDIO.md](docs/GUIA-CONEXAO-TELA-N8N-LMSTUDIO.md) para conectar a interface, o n8n e o LM Studio.
3. Consulte [docs/VALIDACAO.md](docs/VALIDACAO.md) para distinguir testes simulados de execuções reais.
4. Veja [docs/EQUIPE.md](docs/EQUIPE.md) para a divisão informada dos agentes e [docs/testes.md](docs/testes.md) para os casos de teste.

## Arquivos principais

- `workflows/tripmaster-ai-webhook.n8n.json`: fluxo atualizado para a interface local; importação e execução deste JSON ainda pendentes.
- `workflows/tripmaster-ai.n8n.json`: fluxo com gatilho manual para diagnóstico.
- `workflows/tripmaster-simulado.n8n.json`: fluxo de simulação; não faz inferência.
- `workflows/tripmaster-financeiro.n8n.json`: Financeiro isolado, com evidências próprias e escopo limitado.
- `prompts/`: instruções dos oito papéis.
- `mockups/`: interface local e servidor proxy.
- `scripts/`: geração dos workflows e verificações locais existentes.
- `docs/`: requisitos, guias, equipe, validação e histórico.
- `evidencias/`: resultados sanitizados de testes e execuções anteriores, com o escopo descrito nos próprios relatórios.
- `entregas/`: cópias datadas dos pacotes preparados para transferência; os arquivos em `workflows/` e `docs/` são a referência atual do repositório.

O workflow Webhook recebido em 01/12 foi incorporado à geração local. Ele usa o ID de exemplo `qwen/qwen3-1.7b`; antes de executar, confirme o ID exato retornado por `http://127.0.0.1:1234/v1/models` e edite o node **Configurar viagem** se necessário.

## Requisitos e limites

- Windows, n8n Community local e LM Studio local; o navegador não chama o LM Studio diretamente.
- Briefings de demonstração devem usar dados fictícios.
- O fluxo aceita somente endpoints locais do LM Studio nesta versão.
- Custos são estimativas geradas pelos agentes e não foram verificados por cotação ao vivo.
- O Financeiro calcula totais e estados em código; recomendações da IA continuam sujeitas à revisão humana.
- Não há compra, reserva, pesquisa ao vivo ou garantia de disponibilidade.
- A divergência entre a referência a AutoGen no material da disciplina e a implementação n8n + LM Studio ainda está registrada e sem confirmação.

## Verificações registradas

As regressões locais registradas em 26/11 passaram: 22/22 validações do workflow, 15/15 verificações dos Code nodes, 27/27 casos do Financeiro e o contrato da interface/proxy com resposta simulada. Elas não executam o modelo nem comprovam a importação do Webhook atualizado. Consulte [docs/VALIDACAO.md](docs/VALIDACAO.md) e os relatórios correspondentes em `evidencias/`.

## Estrutura

```text
docs/        documentação, requisitos e validação
evidencias/  relatórios e resultados sanitizados
mockups/     interface local e proxy
prompts/     prompts dos oito papéis
scripts/     geração e verificações existentes
stories/     rastreabilidade do trabalho
workflows/   exports n8n manual, Webhook, simulado e Financeiro
```

## Licença e uso

Projeto acadêmico. Nenhuma licença de redistribuição foi definida. Confirme a licença com a equipe antes de reutilizar ou distribuir o código fora do contexto do trabalho.
