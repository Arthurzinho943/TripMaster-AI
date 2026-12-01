# Pendências antes da demonstração com IA

## Corrigido e verificado localmente em 25/11/2026

As seguintes regras estão implementadas no JSON de produção e passaram nos testes locais registrados neste pacote:

1. Perfil trata origem/período em branco como faltantes.
2. Orquestrador recebe o plano inicial ao fazer a revisão.
3. Experiências cobre todos os dias e permite diversas atividades por dia.
4. Einstein usa seleção de alternativa permitida; contas, análise e alertas vêm de código.
5. Apresentação usa ordem editorial permitida e código gera título/resumo; proposta dos especialistas fica identificada como não verificada.

Essas verificações usam fixtures/respostas fixas e auditoria de Code nodes; não comprovam o comportamento semântico de um modelo.

## Ainda precisa ser verificado

1. Importar a cópia simulada no n8n da máquina de Julia e executá-la.
2. Conferir a versão do n8n, LM Studio, modelo/quantização, ID de API e memória na máquina dela.
3. Importar o JSON de produção em fluxo separado e rodar as nove chamadas reais sequenciais.
4. Testar pedido completo, dados essenciais faltando, orçamento abaixo do custo estimado, JSON truncado e resposta inconsistente.
5. Conferir a semântica dos resultados e registrar entrada, resposta, tempo e eventuais erros.
6. Conectar a tela própria ao n8n; o mockup incluído continua estático.
7. Ensaiar o pacote e preparar a apresentação com a pessoa que apresentará.

O workflow de produção fica inativo e não possui credenciais de provedor pago. Não declarar a integração de oito agentes pronta antes dos testes reais acima.
