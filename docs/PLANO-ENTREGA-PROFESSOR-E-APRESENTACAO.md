# Plano de entrega ao professor e apresentação final

**Status:** plano registrado; roteiro e material de entrega ainda não foram produzidos.

## Escopo combinado

O professor pediu o fluxo n8n para importar e testar no ambiente dele. A entrega será objetiva: exportação do workflow e instruções curtas para importar, configurar o modelo/endpoint local e fazer um teste. Não é necessário aguardar uma execução real no computador da Julia nem preparar um dossiê extenso antes de compartilhar esse fluxo. O material deve identificar claramente qualquer requisito local e o que o professor precisa configurar no próprio n8n/LM Studio.

A apresentação final será preparada em **um único PDF**, com uma fala própria para cada integrante responsável por agente. A exposição tem cerca de 15 minutos, sem interrupções, aproximadamente 2 minutos por pessoa. A última fala explica o Orquestrador. Este arquivo registra somente o plano, sem antecipar a redação das falas ou da instrução de entrega.

## Parte 1 — fluxo n8n para o professor

1. Revisar o export do fluxo integrado com Webhook: `workflows/tripmaster-ai-webhook.n8n.json`.
2. Separar uma cópia de entrega clara e identificar o nome e a finalidade do workflow. Preservar os fluxos manual e simulado do projeto.
3. Preparar uma instrução curta, junto do fluxo, com os passos para importar o JSON, conferir o node de entrada, preencher o ID/modelo e endpoint local do LM Studio, iniciar uma escuta de teste no Webhook e enviar um briefing fictício.
4. Explicar o caminho de execução: Webhook n8n → etapas dos agentes → LM Studio → resposta JSON final. Incluir portas/endereços padrão como valores locais que podem precisar de ajuste na máquina do professor.
5. Indicar o resultado esperado e as informações úteis para relatar uma falha: primeiro node com erro, mensagem, versões do n8n/modelo e duração. Não incluir chaves, credenciais nem dados pessoais.
6. Distinguir o que foi verificado localmente do que cabe ao professor testar no ambiente dele. Não afirmar importação ou inferência real nessa máquina.
7. Revisar o pacote final para garantir que contém o JSON correto e as instruções, sem incluir arquivos temporários ou segredos. Compartilhamento/publicação no GitHub permanece uma ação separada; o repositório continua privado e vazio até nova orientação.

## Parte 2 — PDF de falas para a apresentação

1. Usar a divisão registrada em `docs/EQUIPE.md` e cobrir os sete agentes especialistas: Maria Paula/Perfil, Ramon Muniz/Destinos, Pedro Henrique/Transporte, João Vitor/Hospedagem, Artur Fernandes/Financeiro, Beatriz/Experiências Locais e Julia/Apresentação.
2. Preparar uma seção falada para cada responsável. Cada fala explica brevemente: objetivo do agente, como foi construído, como o prompt foi estruturado, que entrada recebe, que saída produz e uma regra/decisão importante.
3. Dar a cada papel uma identidade fácil de lembrar, vinculando o apelido de apresentação à personalidade já descrita no prompt. Sugestões aprovadas na conversa: Hermione (Perfil), Lara (Destinos), Scotty (Transporte), Sam (Hospedagem), Tio Patinhas (Financeiro), Leslie (Experiências Locais), JARVIS (Apresentação) e Picard (Orquestrador). Os apelidos não mudam o workflow nem autorizam imitar literalmente os personagens.
4. Reservar a fala final para explicar o Orquestrador — planejamento, revisão, tratamento de conflitos e relação com a sequência controlada pelo n8n. O Orquestrador foi desenvolvido em conjunto, segundo `docs/EQUIPE.md`.
5. Ajustar a duração combinada para aproximadamente 15 minutos. Como há sete pessoas identificadas e oito papéis (contando o Orquestrador), a última fala deverá cobrir o agente especialista do apresentador e o Orquestrador, com tempo redistribuído para não exceder o total.
6. Gerar um único PDF, organizado em ordem de apresentação e com o nome do integrante no início de cada fala. Incluir marcações de tempo, transições curtas e indicação de demonstração somente se houver tempo; manter as falas naturais e fáceis de ensaiar.
7. Revisar a consistência com os prompts e workflow atuais e conferir visualmente todas as páginas do PDF antes de entregar.

## Ordem de trabalho quando Arthur solicitar execução

1. Fechar e revisar o pacote do fluxo para o professor.
2. Entregar o JSON com a instrução curta de importação e teste.
3. Preparar o PDF único com as falas individuais e a conclusão sobre o Orquestrador.
4. Fazer revisão final de conteúdo, tempos, nomes, integridade do arquivo e renderização do PDF.

**Não iniciado:** exportação final dedicada, instruções de entrega ao professor, redação das falas, geração do PDF de apresentação ou publicação no GitHub.
