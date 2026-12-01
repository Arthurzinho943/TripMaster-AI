# Entradas e saídas dos agentes

## O que já está configurado

O arquivo `../workflows/tripmaster-ai.n8n.json` já contém as conexões, os System Messages e a configuração das requisições. Cada chamada usa `messages` (instruções + dados), `response_format` com schema JSON e limites de saída. O código valida a resposta antes de seguir. A importação no editor e a execução com o modelo real ainda precisam ser confirmadas.

Fonte dos contratos executáveis: `../scripts/gerar-workflow.mjs`, funções `prepareRequest`, `acceptResponse` e objeto `schemas`. Esta página explica os contratos; não os substitui.

| Papel | Input recebido | Output esperado |
|---|---|---|
| Perfil do Usuário | Pedido original do cliente (`briefing`) | Origem, destino desejado, período, dias, noites, adultos, crianças, quartos, teto em centavos, preferências, pendências e premissas |
| Orquestrador: planejar | Perfil estruturado e fase `planejar` | Objetivo, instruções para os seis especialistas seguintes e restrições |
| Destinos | Perfil, instruções do Orquestrador e restrições | Destino escolhido, justificativa, alternativa e alertas |
| Transporte | Perfil, destino escolhido, instruções e restrições | Resumo, itens com descrição/valor unitário em centavos/quantidade e alertas |
| Hospedagem | Dados anteriores + resumo do Transporte | Resumo, itens de diárias por quarto e alertas |
| Experiências Locais | Dados da viagem + resumos de Transporte e Hospedagem | Resumo, custos classificados como alimentação ou passeio, roteiro por dia e alertas |
| Financeiro | Fatos financeiros calculados e catálogo de alternativas permitidas | IA retorna `alternativa_id`; código compõe análise, economia sugerida e alertas |
| Orquestrador: revisar | Perfil, plano anterior com instruções e restrições, propostas resumidas, roteiro, análise financeira, custos calculados e alertas | Parecer `coerente` ou `revisar`, conflitos e orientação para apresentação |
| Apresentação | Blocos editoriais calculados e ordens permitidas | IA retorna `ordem_id`; código compõe título/resumo e preserva roteiro e pendências |

São oito papéis, com nove chamadas no caminho completo porque o Orquestrador atua em duas fases. Os especialistas recebem apenas a parte necessária do estado; o registro das interações permanece separado como evidência.

## Agente Financeiro — responsabilidade de Arthur

O prompt está em `../prompts/06-financeiro.md`. A integração em revisão de 25/11 incorpora a proteção do Einstein isolado: o modelo seleciona uma alternativa permitida; a narrativa financeira vem do código. A validação com modelo real do fluxo completo permanece separada dos testes locais.

### Input

Exemplo didático simplificado do orçamento recebido:

```json
{
  "orcamentoCalculado": {
    "moeda": "BRL",
    "natureza": "estimativa educacional nao verificada",
    "subtotal_centavos": 380000,
    "reserva_percentual": 10,
    "reserva_centavos": 38000,
    "total_centavos": 418000,
    "teto_centavos": 800000,
    "saldo_centavos": 382000,
    "excedente_centavos": 0,
    "dentro_orcamento": true
  }
}
```

Esse é um exemplo do estado calculado, não o payload completo enviado ao modelo. A requisição protegida usa fatos locais e um catálogo limitado de alternativas, sem encaminhar descrições livres como autoridade financeira. Não representa cotação real.

### Output

```json
{
  "analise": "As estimativas calculadas ficam abaixo do teto informado, mas os precos ainda precisam ser confirmados.",
  "economia_sugerida": "Comparar alternativas de hospedagem simples, preservando as preferencias do grupo.",
  "alertas": ["Nao houve consulta de precos ou disponibilidade em tempo real."]
}
```

O exemplo mostra a saída pública, montada pelo código; não é a resposta livre do modelo. Internamente, a IA devolve somente `{"alternativa_id":"revisao_humana"}` ou outro ID elegível recebido no schema da chamada. IDs desconhecidos e campos extras são rejeitados. O Financeiro **não devolve um novo total**: soma, reserva, comparação, análise e alertas factuais são controlados pelo código. O status final não pode ser alterado pela IA para aprovar um orçamento excedido.

## Apresentação e dados de origem

A IA de Apresentação escolhe somente `ordem_id` entre as ordens editoriais fornecidas. O código monta os quatro campos públicos `titulo`, `resumo`, `roteiro` e `pendencias`. Título e resumo não aceitam prosa livre do modelo. Roteiro e pendências preservam as fontes e ainda exigem revisão humana.

O resultado completo também mantém `dados_proposta`, separado da composição editorial, para não perder destino e sugestões de transporte/hospedagem. São dados não verificados dos especialistas, não reservas confirmadas nem fatos financeiros certificados. A interface futura deve preservar essa distinção e os avisos.

O Perfil normaliza espaços em campos textuais: origem/período vazios geram pendência e encerram o fluxo antes dos demais agentes. Destino desejado ausente continua permitido para pedidos de recomendação. Experiências deve devolver exatamente uma entrada por dia, podendo incluir manhã, tarde e noite na mesma atividade descritiva.

## Paradas e validações

- Dados essenciais ausentes: o Perfil informa pendências; os demais especialistas não são chamados.
- JSON inválido, campos inesperados ou resposta truncada: a execução para, sem aceitar texto parcial como resultado.
- Quantidades de hospedagem e alimentação são conferidas contra quartos/noites e pessoas/dias.
- Valores monetários são números inteiros em centavos; quantidades têm unidades definidas.
- A Apresentação não pode substituir o total autoritativo ou inventar atividades diferentes do roteiro recebido.

Esses controles passaram nos testes técnicos com respostas simuladas. Ainda precisamos testar aderência dos prompts, contexto e latência com o Qwen no LM Studio.
