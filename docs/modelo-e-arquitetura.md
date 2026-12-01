# TripMaster AI — modelo e arquitetura gratuitos

Pesquisa em fontes primárias em 16/11/2026. Arquitetura proposta para o primeiro ciclo; desempenho do modelo e execução real no n8n ainda precisam ser medidos. Os testes com respostas simuladas não substituem os testes de IA.

## Decisão do modelo

**Começar pelo Qwen3-1.7B, GGUF Q4_K_M, em modo sem thinking.** É a escolha inicial pragmática para este computador e este prazo, não uma afirmação de superioridade universal. A máquina tem aproximadamente 8 GB de RAM, Intel i3-N305 e Intel UHD integrada. O Windows, navegador, n8n e LM Studio compartilham essa memória.

A documentação do LM Studio recomenda pelo menos 16 GB de RAM e 4 GB de VRAM dedicada no Windows. Estar abaixo dessas recomendações torna o teste local indispensável. Não há medição de tokens/s, RAM ou tempo total neste pacote. [Requisitos oficiais do LM Studio](https://lmstudio.ai/docs/app/system-requirements).

| Candidato | Arquivo GGUF a procurar | Tamanho do arquivo | Papel no teste |
|---|---|---|---|
| Qwen3-1.7B | `lmstudio-community/Qwen3-1.7B-GGUF`, `Qwen3-1.7B-Q4_K_M.gguf` | 1,28 GB | Primeiro teste: footprint pequeno e controle `/no_think` documentado |
| Qwen3.5-2B | `lmstudio-community/Qwen3.5-2B-GGUF`, `Qwen3.5-2B-Q4_K_M.gguf` | 1,27 GB | Concorrente atual para comparar qualidade; exige confirmar compatibilidade do runtime e thinking desligado |
| Qwen2.5-3B-Instruct | `Qwen/Qwen2.5-3B-Instruct-GGUF`, `qwen2.5-3b-instruct-q4_k_m.gguf` | 2,10 GB | Alternativa sem modo thinking se o primeiro falhar em instruções/JSON e houver memória |
| Qwen3-4B-Instruct-2507 | `lmstudio-community/Qwen3-4B-Instruct-2507-GGUF`, `Qwen3-4B-Instruct-2507-Q4_K_M.gguf` | 2,50 GB | Experimento opcional de qualidade; risco maior de pressão de memória, não primeiro download |

Tamanho em disco **não é RAM total de execução**. Cache de contexto, runtime e outros programas consomem memória adicional. Baixar apenas uma quantização, não o repositório inteiro nem FP16. As variantes textuais bastam; o projeto não precisa de visão.

Fontes dos arquivos: [Qwen3 1.7B no LM Studio Community](https://huggingface.co/lmstudio-community/Qwen3-1.7B-GGUF/tree/main), [Qwen3.5 2B no LM Studio Community](https://huggingface.co/lmstudio-community/Qwen3.5-2B-GGUF/tree/main), [Qwen2.5 3B oficial](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF/tree/main), [Qwen3 4B Instruct no LM Studio Community](https://huggingface.co/lmstudio-community/Qwen3-4B-Instruct-2507-GGUF/tree/main). São arquivos oferecidos pelos publicadores indicados; quantizações da comunidade não são autoria original da Qwen.

As fichas oficiais identificam Apache-2.0 para [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B), [Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) e [Qwen3-4B-Instruct-2507](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507). O [Qwen2.5-3B-Instruct](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct-GGUF) tem identificação `qwen-research`, diferente de Apache-2.0; registrar essa diferença na documentação, sem tratar todas as variantes Qwen como licença idêntica.

### Parâmetros iniciais a validar

- Um único modelo carregado e uma única chamada em execução por vez.
- Contexto inicial de 4096 tokens no LM Studio; reduzir payload em vez de carregar o histórico inteiro. Se houver erro de contexto, inspecionar tamanho real antes de aumentar para 8192 e medir RAM novamente.
- Respostas curtas, limite de saída entre 700 e 1000 tokens por chamada; limites são escolhas do projeto, não requisitos do professor nem recomendações de benchmark dos fabricantes. Se a resposta truncar, não aceitar JSON parcial.
- Qwen3-1.7B: começar com temperatura 0,7, top_p 0,8; top_k 20 e presence_penalty 1,5 podem ser testados conforme suporte do runtime. [A ficha oficial descreve modo non-thinking e parâmetros](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF).
- Usar `/no_think` somente no Qwen3 que o suporta, preferencialmente junto ao controle de thinking do LM Studio quando disponível. O soft switch pode manter bloco `<think></think>` vazio; confirmar resposta real na API. Não assumir que `enable_thinking=false` de outra biblioteca funciona como parâmetro universal do LM Studio.
- Qwen3.5-2B não oferece o mesmo soft switch. Sua ficha também alerta repetição em thinking. Antes de compará-lo, desativar thinking no mecanismo suportado pelo runtime e retirar `/no_think` do payload; falha em fazer isso invalida a comparação. [Ficha oficial Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B).
- Timeout por chamada e total do workflow devem ser finitos. Não habilitar retries automáticos ou chamadas concorrentes na V1.

O LM Studio suporta schema JSON em `/v1/chat/completions`, mas avisa que modelos pequenos, especialmente abaixo de 7B, podem não cumprir bem a tarefa. Schema força estrutura de saída; não comprova que datas, preferências, custos ou fatos estejam corretos. Validar também conteúdo e contas. [Structured Output no LM Studio](https://lmstudio.ai/docs/developer/openai-compat/structured-output).

### Como decidir o vencedor

Testar os mesmos briefings e schemas, sem outros programas pesados. Seguir o protocolo do [roteiro de testes](testes.md): executar C01, C02 e C03 uma vez por modelo; nos candidatos aprovados, repetir C01 mais duas vezes, totalizando três execuções de C01. Registrar RAM de pico, tempo por chamada e do fluxo, JSON válido, fidelidade ao briefing, custos coerentes, ausência de invenção de pesquisa e encerramento. Eliminar candidato que falhe nos controles críticos. Entre os aprovados, escolher o que der qualidade suficiente com menor latência e memória. Se só houver tempo para um modelo hoje, registrar honestamente escolha inicial por restrição de hardware e testes realizados; não inventar comparação.

## Arquitetura

**n8n Community local + LM Studio normal local + um modelo gratuito baixado.** Nenhuma assinatura, serviço de inferência remoto, API de turismo paga ou funcionalidade Enterprise é necessária à V1. Internet é necessária aos downloads; energia, conexão e hardware existentes não estão incluídos na expressão custo zero de software. [LM Studio gratuito](https://lmstudio.ai/blog/free-for-work), [n8n Community](https://docs.n8n.io/hosting/community-edition-features/).

Usar nós básicos Manual Trigger, Code, HTTP Request e IF. Cada papel possui System Message próprio. HTTP Request chama a API local; não é necessário o nó AI Agent com ferramentas, nem memória vetorial ou framework de harness. Oito agentes aqui são oito papéis persistidos no fluxo, compartilhando um modelo em chamadas distintas.

```mermaid
flowchart TD
    A[Pedido único e configuração] --> B[Perfil: extrair dados]
    B --> C{Dados essenciais completos?}
    C -->|Não| D[Encerrar com pendências]
    C -->|Sim| E[Orquestrador: planejar e instruir]
    E --> F[Destinos]
    F --> G[Transporte]
    G --> H[Hospedagem]
    H --> I[Experiências e alimentação]
    I --> J[Código: validar quantidades e somar]
    J --> K[Financeiro: analisar e comparar qualitativamente]
    K --> L[Orquestrador: revisar conflitos]
    L --> M[Apresentação: compilar]
    M --> N[Código: custos e status finais + evidências]
```

No caminho completo são **nove chamadas LLM, oito papéis**: Orquestrador aparece duas vezes. No caso de briefing incompleto, encerra após Perfil. A ordem é fixa no grafo; a IA decide recomendações e instruções profissionais, mas não pode abrir chamadas infinitas, mudar endpoint ou alterar o código de validação. É uma colaboração com revisão, sem renegociação automática na V1. As instruções produzidas pelo Orquestrador precisam estar presentes no payload de cada especialista; os resultados anteriores alimentam os seguintes.

O endpoint é `http://127.0.0.1:1234/v1/chat/completions` quando ambos rodam no Windows. Não há custo de OpenAI: compatibilidade de formato não significa enviar dados à OpenAI. Obter o identificador real do modelo por `GET /v1/models` ou na interface; não supor que o nome do arquivo seja o ID. [Chat Completions LM Studio](https://lmstudio.ai/docs/developer/openai-compat/chat-completions), [HTTP Request n8n](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/).

Não usar `localhost` do n8n Cloud como se fosse o PC. Para permanecer gratuito e simples, rodar n8n localmente. Se futuramente usar Docker, `localhost` dentro do contêiner é outra máquina lógica e exige configuração própria; não faz parte do caminho inicial. Manter API vinculada ao computador, sem túnel público ou encaminhamento de portas.

## Contratos e controles

O estado de uma execução contém pedido original, configuração, perfil, outputs de cada agente, orçamento calculado, alertas e interações. O histórico serve como evidência, mas não deve ser enviado integralmente em todas as chamadas.

| Etapa | Contrato essencial |
|---|---|
| Perfil | `origem,destino_desejado,periodo,dias,noites,adultos,criancas,quartos,orcamento_centavos,preferencias,pendencias,premissas` |
| Orquestrador planejar | `objetivo,instrucoes:{destinos,transporte,hospedagem,experiencias,financeiro,apresentacao},restricoes` |
| Destinos | `destino_escolhido,justificativa,alternativa,alertas` |
| Transporte/Hospedagem | `resumo,itens:[{descricao,valor_unitario_centavos,quantidade}],alertas` |
| Experiências | Mesma estrutura de custos mais `categoria:alimentacao|passeio` por item e `roteiro:[{dia,atividade}]` |
| Financeiro | `analise,economia_sugerida,alertas` |
| Orquestrador revisar | `parecer:coerente|revisar,conflitos,orientacao_apresentacao` |
| Apresentação | `titulo,resumo,roteiro,pendencias` |

Schemas e verificações exatas vivem no gerador do fluxo, mantendo prompts e JSON importável consistentes. Todos os valores monetários são inteiros em centavos, quantidades são inteiras e não negativas conforme campo. Não usar `R$ 100` em campo numérico. O total autoritativo é calculado em código: soma de `valor_unitario_centavos*quantidade`, acrescida da margem de contingência configurada (inicialmente 10%, escolha da equipe, explicitamente rotulada).

Origem, período, dias, noites, adultos, crianças, quartos e teto total são essenciais. Ausentes usam null e pendência, sem defaults ocultos. Destino pode estar ausente porque a solução recomenda destinos. Pedidos contraditórios também encerram com pendências. Alimentação é responsabilidade de Experiências e sua quantidade deve cobrir pessoas*dias; hospedagem deve cobrir quartos*noites. Transporte precisa representar ida/volta e mobilidade sem duplicar pessoas e trechos.

Se valor negativo, JSON inválido, timeout, truncamento ou contrato inconsistente ocorrer, parar explicitamente na etapa com erro. Não substituir por custo zero nem executar um roteiro fictício como se o modelo tivesse respondido. Se soma ultrapassar teto, o status final indica excedido mesmo se o LLM escrever algo favorável. Se Orquestrador encontrar conflito, marcar revisão. A revisão de linguagem não valida fatos de turismo nem detecta toda alucinação.

Na V1 todos os valores são **estimativas educacionais não verificadas**, não cotações. A proposta deve carregar esse aviso e as pendências. Não fazer reservas nem afirmar disponibilidade. Memória é o estado da execução; não há promessa de lembrar clientes de outras sessões.

## Correspondência com o professor

O [enunciado](../../materiais/projeto-tripmaster-ai.pdf), páginas 2–7, exige os oito papéis, personalidade, um briefing inicial, colaboração orquestrada e proposta consolidada, mais documentação, prompts, interações, evidências e reflexões no GitHub. O PDF cita AutoGen; a orientação geral da aula enviada por Arthur cita n8n/LM Studio. A execução seguirá n8n/LM Studio por solicitação de Arthur, mantendo a divergência explícita para confirmar com o professor. Não acrescentar AutoGen silenciosamente nem afirmar que ele já foi dispensado oficialmente.

## Compatibilidade de instalação e importação

O JSON será um workflow para importar, sem credenciais ou ID de conta. Importação no editor é diferente de publicação/ativação; usar execução manual. [Exportação/importação n8n](https://docs.n8n.io/workflows/export-import/).

A documentação atual informa depreciação do método npm a partir do n8n 3.0. Para o checkpoint, usar a versão fixada e verificada no guia de instalação do pacote, respeitando sua faixa Node.js, em vez de `npx n8n@latest` sem controle. Não supor que todos os exemplos antigos correspondem à versão atual. [Instalação npm oficial](https://docs.n8n.io/hosting/installation/npm/).

## Limitações que devem aparecer na demonstração

- Não há preços, hotéis, transporte ou eventos consultados ao vivo.
- Não há compra, reserva, persistência entre sessões ou negociação livre entre agentes.
- O Financeiro compara qualitativamente a opção escolhida com estratégias de economia; comparação de múltiplas propostas cotadas fica para evolução.
- O fluxo verifica estrutura, quantidades e aritmética; revisão humana ainda confere fatos, adequação e viabilidade.
- Importável e validado localmente não equivale a executado com IA real: registrar separadamente cada tipo de evidência.
