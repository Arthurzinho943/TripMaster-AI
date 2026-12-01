# Revisão dos agentes antes da integração

Arthur pediu conferir prompts, workflows, entradas e saídas antes de construir, para evitar retrabalho. Revisão de 24/11/2026 coordenada por Orion, com análise de arquitetura de Aria e auditoria independente de Quinn. Escopo: TM-001 AC-01/AC-03–AC-06.

**Conclusão: a base é aproveitável, mas ainda não está alinhada para uma integração considerada pronta.** Foram encontrados três problemas reproduzidos de validação e outros ajustes de contrato/contexto. Nenhum prompt, gerador ou workflow foi alterado nesta revisão. Não houve instalação, download, importação ou inferência.

## O que está coerente

- O fluxo preparado mantém oito papéis, nove chamadas de IA (Orquestrador planeja e revisa), uma verificação GET de modelos, 36 nós e 23 nós de código. O grafo é finito e sem ciclos.
- O pedido incompleto com campos null encerra antes dos especialistas. JSON inválido, campos inesperados e resposta truncada são rejeitados.
- Os custos são calculados em centavos; quartos × noites e alimentação por pessoas × dias são conferidos. Excesso de orçamento prevalece sobre parecer favorável da IA.
- Uma revisão negativa é preservada no status e nas pendências finais, mesmo se a Apresentação omitir o conflito no seu texto.
- O Einstein isolado protegido mantém seu contrato restrito e suas evidências anteriores. Isso não significa que a proteção esteja no Financeiro do fluxo completo.

## Correções prioritárias antes de liberar a integração

| Prioridade | Problema | Evidência | Critério para corrigir |
|---|---|---|---|
| Alta | Financeiro completo ainda é a versão antiga | A resposta histórica que dizia saldo zero com saldo R$ 0,01 e sugeria hotel superior foi aceita e chegou à Apresentação | Adaptar a proteção do Einstein ao estado do fluxo completo; alinhar prompt, schema interno, validador, saída pública e metadados |
| Alta | Narrativa final aceita preço ou garantia falsos | Título com R$ 1,00 e resumo “aprovado e garantido por um real” foram aceitos junto da tabela correta de R$ 4.180 | Definir fronteira de apresentação que preserve fatos financeiros e não crie garantias; cobrir título e resumo, não depender só de regex de R$ |
| Média | Perfil aceita espaços como informação preenchida | Origem e período iguais a espaço passaram como completos e permitiram nove chamadas simuladas | Normalizar/conferir conteúdo significativo antes de liberar os especialistas; preservar destino null quando a pessoa pede recomendação |
| Alta, contrato | Orquestrador revisa sem o próprio planejamento | O payload de revisão não recebe objetivo, instruções e restrições anteriores | Passar um plano compacto/rastreável à revisão ou definir explicitamente outro escopo; não presumir memória entre chamadas |
| Alta, contrato | Regra do roteiro diverge entre prompt e código | Prompt permite no máximo uma entrada por dia; código exige exatamente uma para cada dia | Alinhar prompt e documentação à cobertura diária exigida e repetir caso de roteiro incompleto |

Os dois problemas de texto financeiro acima não modificaram a soma oficial. A falha comprovada é aceitar e divulgar uma narrativa contraditória. A contradição de roteiro foi verificada com resposta simulada; não houve falha observada de um novo modelo real.

## Matriz dos oito agentes

| Agente | O que pode ser reaproveitado | Ajuste/verificação antes de integrar |
|---|---|---|
| Perfil | Doze campos, null/pendências, orçamento total em centavos e preferências | Bloquear campos só com espaços; testar fidelidade a datas, grupo, teto por pessoa, cidade/região e restrições |
| Orquestrador | Planejamento e revisão separados; sequência controlada pelo n8n | Levar plano/restrições anteriores à revisão; manter responsabilidades e conflitos rastreáveis |
| Destinos | Preserva cidade escolhida e permite recomendar cidade em região ampla | Testar cidade versus região; schema de string sozinho não comprova respeito ao destino |
| Transporte | Separação dos custos, estimativa por grupo/pessoa e limites de itens | Definir como representar custos essenciais não estimados e unidade de cobrança; um custo positivo não comprova cobertura de todos os trechos |
| Hospedagem | Soma de diárias = quartos × noites; zero noites aceita itens vazios | Receber ressalvas relevantes do Transporte e conferir preferências reais do grupo |
| Experiências | Alimentação por pessoa/dia, categorias e preservação do roteiro | Corrigir regra diária; definir unidade dos passeios e encaminhar alertas anteriores relevantes |
| Financeiro | Cálculo determinístico e proteção já existente no isolado | Integrar deliberadamente o contrato protegido; o prompt livre em prompts/06-financeiro.md não é a configuração protegida atual |
| Apresentação | Copia o roteiro e recebe revisão/pendências; tabela vem do código | Proteger narrativa pública contra cifras/garantias inventadas; preservar contexto e ressalvas |

## Decisões de contrato que evitam retrabalho

1. **Custos incompletos:** diferenciar uma pendência essencial de um aviso informativo. Hoje, alertas entram nas pendências, mas não obrigam o status financeiro a mudar se o revisor considerar coerente. Não tornar todo alerta bloqueante: o aviso universal de estimativa também é um alerta.
2. **Unidades:** formalizar grupo, pessoa, quarto/noite e pessoa/dia. Passeio descrito como por pessoa não possui discriminador estrutural de unidade; obrigar toda atividade a ter quantidade igual ao grupo também seria incorreto para itens cobrados por grupo.
3. **Passagem de contexto:** encaminhar apenas alertas e condições relevantes aos especialistas dependentes. Hoje, os resumos seguem entre eles, mas alertas acumulados chegam somente à revisão e à Apresentação.
4. **Personalidade executável:** o gerador incorpora apenas o bloco text de cada arquivo. Cabeçalhos de Personalidade/Valor ficam fora; algumas características reaparecem no texto, outras devem ser conferidas com os integrantes. Preservar papéis e voz sem aumentar desnecessariamente as respostas.
5. **Evidência das interações:** registrar vínculo entre entrada, versão do prompt e resposta. O histórico atual guarda saídas/fases/tempo/uso, mas não a entrada de cada chamada. A transcrição final exigida pelo professor precisa refletir interações reais, sem reuniões ou falas inventadas.
6. **Tela escolhida:** Arthur optou por tela própria com chat e resultado separado. É uma escolha nova do produto, não uma ausência nos requisitos oficiais do protótipo original. Antes da implementação, definir pedido, sessão/execução, dados incompletos, progresso, erro e resposta. A configuração técnica do modelo permanece no servidor, separada dos dados do cliente.

## Configuração ainda pendente

O completo ainda contém o modelo default qwen3-1.7b, noThink=true e nota de alvo n8n 2.47.7. O candidato Qwen3-4B-Instruct-2507 Q4_K_M e o comando da versão 2.48.8 foram discutidos, mas isso não comprova download, configuração ou teste no fluxo completo. A ficha do modelo deve orientar o modo de raciocínio; a capacidade real precisa ser medida no PC de 8 GB.

Mantemos como referência das orientações o n8n e uma LLM disponibilizada via LM Studio. Não há autorização confirmada para substituir esse requisito por uma API externa. A divergência AutoGen do PDF permanece registrada, sem conclusão inventada.

## Ordem recomendada para a próxima implementação

1. Fechar as correções dos contratos de Perfil, roteiro, revisão, Financeiro e Apresentação.
2. Alinhar os prompts, schemas, payloads e INPUTS-OUTPUTS.md à mesma versão; confirmar as contribuições reais dos integrantes.
3. Implementar em cópia de integração, preservando os dois workflows auditados e suas evidências. Acrescentar regressões dos problemas reproduzidos.
4. Testar modelo e primeiras etapas com entradas controladas; depois validar as passagens em sequência e os casos completos/negativos. Modelo local pode ser avaliado separadamente enquanto o contrato é fechado; não usar isso como aprovação antecipada da integração.
5. Conectar a tela ao contrato estável, produzir transcrição/evidências e ensaiar a transferência para a máquina final.

Esta revisão não executou essa lista e não atualizou o status da story para concluída.

## Evidências da revisão

- [Arquitetura e matriz detalhada](../evidencias/revisao-arquitetura-prompts-2026-11-24.md).
- [Auditoria QA com referências por linha](../evidencias/revisao-workflows-contratos-qa-2026-11-24.md).
- [Resultado e manifesto preservados](../evidencias/revisao-workflows-contratos-resultado-2026-11-24.json).
- Reprodução técnica temporária: ../../tmp/qa-workflows-2026-11-24/auditar.mjs, executável a partir da raiz FACULDADE conforme o parecer de QA.

QA realizou 15 verificações observacionais em nós Code serializados, incluindo reprodução de falhas e controles que funcionam. Assertion PASS em um caso de falha reproduzida significa que a reprodução foi confirmada, não que a funcionalidade passou. Os seis hashes monitorados permaneceram iguais, incluindo implementação e relatórios canônicos anteriores.

Hashes dos workflows preservados: completo 75ebbf0b4bd49a5d458bfda9893c673e38a7d26fd689397de71a532cca898a77; isolado protegido f77ce301ab26e2801e44bed9fdb70146bd74fd2356e7e604e961f9babe10e18c. Nenhuma inferência real, latência de modelo, execução completa no motor n8n ou interface foi avaliada nesta auditoria.
