# TripMaster AI — leitura do enunciado

Fonte: [PDF enviado por Arthur](../../materiais/projeto-tripmaster-ai.pdf). Leitura textual e inspeção visual das páginas 2 a 7 em 16/11/2026.

## Objetivo (páginas 2–3)

Planejar uma viagem personalizada a partir de um único pedido inicial em linguagem natural. O orquestrador coordena agentes para produzir um plano completo, coerente e viável, com destino, hospedagem, transporte, experiências e custo total.

## Oito agentes previstos (página 4)

| Agente | Responsabilidade |
|---|---|
| Orquestrador | Coordenar a conversa e definir a sequência das tarefas |
| Perfil do Usuário | Identificar preferências, orçamento, duração e estilo |
| Destinos | Recomendar locais compatíveis com perfil e época |
| Transporte | Propor voos, deslocamentos e logística |
| Hospedagem | Sugerir hospedagens compatíveis com preferências e orçamento |
| Financeiro | Calcular estimativas totais e comparar opções |
| Experiências Locais | Acrescentar atrações, eventos e passeios |
| Apresentação | Compilar a proposta final para o cliente |

## Colaboração e divisão de trabalho (páginas 5–6)

Cada agente possui voz técnica e ponto de vista profissional. O orquestrador promove reuniões simuladas; a proposta é produzida pelas conversas dos agentes. Cada participante escolhe um agente e define linguagem, valores, estilo de fala, formalidade e objetivos. Orquestrador e briefing inicial são construídos em conjunto.

## Entrega final no GitHub (página 7)

- Documentação usada na criação dos agentes.
- Prompts utilizados.
- Inputs iniciais.
- Roteiro textual das interações, mostrando a condução do orquestrador.
- Evidências de funcionamento.
- Reflexões: influência do papel/personalidade nas decisões; conflitos e resolução pelo orquestrador; riscos de prompt mal configurado para cada agente; melhorias de coordenação realizadas ou propostas.

## Cruzamento com orientações gerais

O PDF menciona AutoGen na página 2; as capturas da orientação geral indicam n8n e LM Studio. Há divergência documental, sem evidência suficiente para afirmar que uma ferramenta substituiu oficialmente a outra. Direção provisória de trabalho: n8n + LM Studio, conforme pedido de Arthur e orientação geral enviada; confirmar a menção ao AutoGen antes de fechar a interpretação dos requisitos.

As entregas de 17/11 e 24/11 são checkpoints de progresso; o projeto completo é esperado em 01/12. A lista do PDF é a entrega final, não um mínimo explicitado para o primeiro checkpoint.

Não há exigência explícita de reservas, compras, integração com API comercial, preços ao vivo, aplicativo, site ou PDF ao cliente. O custo é descrito como estimado. Sugestão de implementação: identificar claramente estimativas e premissas; se faltarem dados no pedido inicial, não inventá-los silenciosamente.

## Pendências para implementação

- Quantidade de participantes e divisão dos oito papéis.
- Fluxos ou prompts já existentes.
- Disponibilidade do n8n e LM Studio e ambiente da demonstração.
- Tratamento de dados ausentes no pedido único.
- Confirmação da divergência AutoGen versus n8n.
