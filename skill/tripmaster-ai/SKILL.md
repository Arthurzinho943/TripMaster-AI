---
name: tripmaster-ai
description: Preparar, retomar e testar o projeto acadêmico TripMaster AI de Arthur no n8n Community com LM Studio local, incluindo oito agentes, prompts, custos estimados e evidências para os checkpoints do Porto Digital.
---

# TripMaster AI

Projeto: a pasta raiz deste repositório (contém `workflows/`, `prompts/` e `docs/`).

Para retomar com pouco contexto, leia `docs/RETOMADA.md` e execute `node scripts/preparar-ambiente.mjs` na pasta do projeto: diagnóstico sem inferência ou inicialização automática. Leia o resumo `docs/diagnostico-atual.md`, observando a data; não trate relatório antigo como estado atual. Use `docs/COMECE-AQUI.md` para a etapa necessária. Consulte `docs/PLANO.md` e `docs/requisitos-tripmaster.md` quando precisar revisar o escopo. Se a pasta não existir em outra máquina, clone o repositório antes de operar; não gere silenciosamente outro projeto.

## Contexto que muda as decisões

- Usuário iniciante; explicar o passo concreto seguinte em português e por que ele é necessário.
- Windows, i3-N305, aproximadamente 8 GB de RAM, GPU Intel UHD integrada. A configuração pode mudar: conferir antes de recomendar modelo maior.
- Preservar execução gratuita: n8n Community local e modelo local gratuito no LM Studio normal. Não depender do trial Cloud, API paga ou assinatura. API compatível com OpenAI não significa usar a API comercial da OpenAI.
- O enunciado exige oito papéis e documentação no GitHub. Não substituir colaboração por um único prompt que finge oito especialistas.
- Há divergência documental: PDF cita AutoGen, orientação geral e Arthur pedem n8n + LM Studio. Manter registrada até confirmação; não alegar que foi resolvida.
- Checkpoints: 17/11 e 24/11, cerca de 5 min, 2 pontos cada; final em 01/12, cerca de 15 min, 4 pontos. Não inventar rubrica por recurso.

## Retomada conforme a tarefa

- Preparação e diagnóstico: `docs/AMBIENTE.md`; `INICIAR-TRIPMASTER.cmd` chama a opção explícita `--iniciar-n8n`. O usuário preferiu manter o terminal aberto; não instalar serviço ou autostart. Iniciar só se necessário; não iniciar modelo/inferência ou repetir instalação como efeito colateral do diagnóstico.
- Inputs e outputs: `docs/INPUTS-OUTPUTS.md`, com detalhes do Financeiro de Arthur. Responsáveis confirmados em `docs/EQUIPE.md`: Arthur/Financeiro, Maria Paula/Perfil, Matriz/Experiências Locais.

- Ambiente e importação: `docs/COMECE-AQUI.md`.
- Modelo, contexto e decisões de integração: `docs/modelo-e-arquitetura.md`; confirmar versões e capacidades nas fontes oficiais antes de mudar recomendações.
- Instruções de cada agente: `prompts`. Se mudar contrato ou schema, alinhar prompts e workflow, regenerar o JSON e repetir os testes pertinentes.
- Fluxo importável: `workflows/tripmaster-ai.n8n.json`. Scripts em `scripts` servem à geração e verificação dos artefatos, não são um harness de agentes.
- Casos e critérios: `docs/testes.md` e `docs/casos-de-teste.json`. Use os comandos concretos existentes, não invente nomes de scripts.
- Estado de validação: `docs/VALIDACAO.md`, quando existir. Registrar importação real, execução de modelo, teste simulado e revisão estática como evidências diferentes.

## Invariantes

Um modelo compartilhado, requisições sequenciais e contexto compacto. n8n controla a ordem e a parada; texto gerado pela LLM nunca executa código, escolhe URL ou aumenta limites. Custos são conferidos em código e tratados como estimativas, sem cotação ou reserva real. Dados ausentes devem gerar pendências, não suposições silenciosas. Falha de validação não pode virar aprovação.

Registre a contribuição real de cada integrante, sem inventar equipe ou autoria. Não publicar no GitHub automaticamente só porque o enunciado pede entrega lá. Documento do apresentador deve refletir o que foi realmente demonstrado; concluir após verificar o fluxo, não antecipar sucesso.
