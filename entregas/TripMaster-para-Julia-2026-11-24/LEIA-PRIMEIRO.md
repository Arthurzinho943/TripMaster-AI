# TripMaster AI — transferência para Julia

## Resumo do que você recebeu

O pacote tem dois arquivos de workflow. Comece pelo `tripmaster-simulado.n8n.json`: ele percorre os oito papéis e nove etapas usando respostas fixas, sem chamar LM Studio. Já foi executado no n8n 2.47.7 de Arthur. O `tripmaster-ai.n8n.json` é a versão destinada ao LM Studio, mas ainda tem correções pendentes e não foi validado com os oito agentes. Os dois incluem notas coloridas explicativas no canvas.

## Etapa A — importar e confirmar a simulação

1. Receba `TripMaster-para-Julia-2026-11-24.zip` e escolha **Extrair Tudo**. Trabalhe dentro da pasta extraída.
2. Abra o n8n instalado no seu computador e confirme que o editor abre. A versão esperada é 2.48.8.
3. No n8n, crie um workflow vazio. No menu de três pontos do editor, escolha **Import from File** e selecione `workflows/tripmaster-simulado.n8n.json`.
4. Confira o nome **TripMaster AI - DEMONSTRACAO SIMULADA (sem IA)** e as notas coloridas sob os blocos. Pressione `1` para enquadrar o fluxo inteiro.
5. Clique **Execute workflow**. Aguarde os nós terminarem.
6. Clique no nó final **Proposta final e evidencias**. Abra **Output → JSON** e procure `modo_execucao: SIMULADO_SEM_IA`, `etapas_simuladas: 9`, `chamadas_llm: 0` e `proposta_markdown`.
7. O exemplo deve mostrar Recife → João Pessoa, 2 adultos e 1 criança, 5 dias, teto R$ 8.000,00 e custo didático R$ 4.180,00.
8. Se falhar, não altere o fluxo ainda. Tire uma captura que mostre o primeiro nó vermelho e o erro, e envie para Arthur junto com a versão do n8n. Assim localizamos a causa sem perder o original.

Essa etapa confirma a importação e a execução do motor na máquina de Julia. As respostas são fixas: mudar o texto de `briefing` não muda a proposta. O mockup em `mockups/chat-tripmaster.html` é somente uma imagem navegável; o botão Enviar ainda não chama o n8n.

## Etapa B — preparar o LM Studio na máquina de Julia

Faça esta etapa depois que a Etapa A terminar. n8n e LM Studio devem rodar no computador de Julia. O endereço `127.0.0.1` sempre aponta para o próprio computador onde o processo está rodando.

1. Abra o LM Studio e confira se o modelo de chat terminou de baixar. Não baixe outro até confirmar qual modelo está disponível e qual a memória do computador.
2. Carregue um modelo de chat e inicie o servidor local no LM Studio, normalmente na porta `1234`.
3. Anote o identificador exato mostrado por `/v1/models` ou pela interface. Nome do arquivo e identificador de API podem ser diferentes.
4. Ainda não importe o workflow de produção para uma apresentação. Antes, Arthur e a equipe devem fechar as correções listadas em `docs/PENDENCIAS.md` e gerar uma versão nova do JSON. O arquivo de produção que veio neste pacote é uma base de trabalho, não uma versão final aprovada.

## Etapa C — receber uma versão corrigida e testar a IA

1. Arthur enviará um novo pacote numerado, por exemplo `v02`, com JSON, data e resumo das alterações. Não sobrescreva nem apague a versão anterior.
2. Importe o novo JSON em um workflow separado no n8n. Dê um nome que identifique a versão, como `TripMaster IA - v02 - teste Julia`.
3. Em `Configurar viagem`, preencha o ID exato do modelo e um briefing de teste controlado. Confirme que o endpoint é o LM Studio local e que o servidor está ligado.
4. Execute primeiro os casos de Perfil: pedido completo e pedido com dados essenciais faltando. Depois teste as etapas em sequência, acompanhando as entradas e saídas.
5. Faça o teste completo, um caso acima do orçamento e um briefing incompleto. Registre para cada execução: versão do n8n, modelo/quantização/ID, duração, primeiro erro ou resultado, e captura do output final. Não envie chave, token ou dados pessoais reais.
6. Se houver problema, pare no primeiro nó vermelho. Envie a Arthur: o JSON exato que importou, o número da versão, nome do nó, mensagem de erro e captura. Não mude vários prompts ou configurações ao mesmo tempo.
7. Arthur corrigirá a fonte do workflow e enviará um pacote atualizado com novo número de versão. Julia importa a cópia atualizada como outro workflow ou substitui a cópia de teste após exportar um backup. Repetimos o mesmo caso que falhou e depois o fluxo completo.
8. Só chamem o fluxo de pronto para demonstração depois de uma execução completa e dos casos negativos na máquina de Julia, com evidências salvas.

## Como sincronizar ajustes sem confusão

- O arquivo JSON exportado é a versão que viaja entre os computadores. A fonte editável e os prompts oficiais continuam no projeto de Arthur.
- Julia não precisa editar os nós para reportar um erro. Ela manda a evidência; Arthur altera a fonte, gera outro JSON e devolve um pacote versionado.
- Cada rodada deve ter uma versão clara (`v01`, `v02`...), data e resumo. Guardem o JSON importado e a evidência de execução correspondentes.
- Se Julia fizer um ajuste urgente no editor, antes de qualquer mudança adicional ela exporta esse workflow e envia o JSON para Arthur. Esse arquivo vira uma contribuição a revisar; não substitui silenciosamente a fonte do projeto.
- Após cada correção, importe a nova cópia em separado, confira as notas dos agentes e rode novamente os mesmos casos. Assim dá para comparar antes/depois e recuperar a versão anterior.

## Estado e limites do projeto

- O fluxo simulado foi executado com sucesso no motor n8n 2.47.7 de Arthur: 34 nós percorridos, nove etapas simuladas, zero chamadas reais ao modelo, subtotal R$ 3.800,00, reserva R$ 380,00 e total R$ 4.180,00.
- A compatibilidade e a execução no n8n 2.48.8 de Julia ainda precisam ser verificadas na máquina dela.
- A integração de IA com oito agentes ainda não foi validada de ponta a ponta. Consulte `docs/PENDENCIAS.md` antes de usar o JSON de produção.
- As estimativas de exemplo são didáticas, sem pesquisa de preços, reserva ou compra. O mockup não está integrado ao n8n.
- O pacote não inclui modelo, instalação nem credenciais. A API local compatível com OpenAI não é uma chamada paga à OpenAI.

## Conteúdo do pacote

- `workflows/tripmaster-simulado.n8n.json`: importar primeiro.
- `workflows/tripmaster-ai.n8n.json`: base de trabalho para integração futura com LM Studio.
- `prompts/`: oito prompts base.
- `docs/INPUTS-OUTPUTS.md`: contratos de entrada e saída.
- `docs/PENDENCIAS.md`: ajustes necessários antes do teste real.
- `mockups/`: HTML e imagem estáticos da tela proposta.
- `evidencias/`: resumo sanitizado do teste simulado de Arthur.
