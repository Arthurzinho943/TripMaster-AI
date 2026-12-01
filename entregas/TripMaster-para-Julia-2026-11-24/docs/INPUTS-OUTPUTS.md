# Entradas e saídas dos agentes

## O que já está configurado

O arquivo `../workflows/tripmaster-ai.n8n.json` já contém as conexões, os System Messages e a configuração das requisições. Cada chamada usa `messages` (instruções + dados), `response_format` com schema JSON e limites de saída. O código valida a resposta antes de seguir. A importação no editor e a execução com o modelo real ainda precisam ser confirmadas.

Os contratos executáveis estão nos nós dos JSONs em `../workflows/`. Esta página explica os contratos; não os substitui. O gerador de desenvolvimento permanece no projeto de Arthur e não faz parte deste pacote de transferência.

| Papel | Input recebido | Output esperado |
|---|---|---|
| Perfil do Usuário | Pedido original do cliente (`briefing`) | Origem, destino desejado, período, dias, noites, adultos, crianças, quartos, teto em centavos, preferências, pendências e premissas |
| Orquestrador: planejar | Perfil estruturado e fase `planejar` | Objetivo, instruções para os seis especialistas seguintes e restrições |
| Destinos | Perfil, instruções do Orquestrador e restrições | Destino escolhido, justificativa, alternativa e alertas |
| Transporte | Perfil, destino escolhido, instruções e restrições | Resumo, itens com descrição/valor unitário em centavos/quantidade e alertas |
| Hospedagem | Dados anteriores + resumo do Transporte | Resumo, itens de diárias por quarto e alertas |
| Experiências Locais | Dados da viagem + resumos de Transporte e Hospedagem | Resumo, custos classificados como alimentação ou passeio, roteiro por dia e alertas |
| Financeiro | Perfil, destino, instruções, restrições e orçamento calculado em código | Análise, economia sugerida e alertas |
| Orquestrador: revisar | Perfil, propostas resumidas, roteiro, análise financeira, custos calculados e alertas | Parecer `coerente` ou `revisar`, conflitos e orientação para apresentação |
| Apresentação | Dados consolidados e revisão do Orquestrador | Título, resumo, roteiro e pendências; o código acrescenta custos e status finais |

São oito papéis, com nove chamadas no caminho completo porque o Orquestrador atua em duas fases. Os especialistas recebem apenas a parte necessária do estado; o registro das interações permanece separado como evidência.

## Agente Financeiro — responsabilidade de Arthur

O prompt inicial já está em `../prompts/06-financeiro.md`. A próxima etapa será revisar e testar esse papel com Arthur; não será necessário reconstruir o fluxo para começar.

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

O payload real também contém perfil, destino, instruções e restrições; o orçamento inclui os itens detalhados. O exemplo acima não é um payload completo de teste e não representa cotação real.

### Output

```json
{
  "analise": "As estimativas calculadas ficam abaixo do teto informado, mas os precos ainda precisam ser confirmados.",
  "economia_sugerida": "Comparar alternativas de hospedagem simples, preservando as preferencias do grupo.",
  "alertas": ["Nao houve consulta de precos ou disponibilidade em tempo real."]
}
```

O Financeiro **não devolve um novo total**: a soma, a reserva e a comparação com o teto são feitas em código. Seu papel é interpretar e comparar qualitativamente os valores recebidos, apontar riscos e sugerir ajustes sem prometer economia ainda não calculada. O status final não pode ser alterado pela IA para aprovar um orçamento excedido.

## Paradas e validações

- Dados essenciais ausentes: o Perfil informa pendências; os demais especialistas não são chamados.
- JSON inválido, campos inesperados ou resposta truncada: a execução para, sem aceitar texto parcial como resultado.
- Quantidades de hospedagem e alimentação são conferidas contra quartos/noites e pessoas/dias.
- Valores monetários são números inteiros em centavos; quantidades têm unidades definidas.
- A Apresentação não pode substituir o total autoritativo ou inventar atividades diferentes do roteiro recebido.

Esses controles passaram nos testes técnicos com respostas simuladas. Ainda precisamos testar aderência dos prompts, contexto e latência com o Qwen no LM Studio.
