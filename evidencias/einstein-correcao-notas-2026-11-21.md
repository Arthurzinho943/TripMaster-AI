# Einstein — correção isolada de 21/11/2026

Escopo: TM-001, AC-05/AC-06. Implementação por Dex, a partir da proposta de Aria e coordenação de Orion. Esta nota descreve a alteração e os limites observados; não constitui aprovação de qualidade nem conclusão da bateria em andamento.

## Antes e depois

O Einstein isolado reutilizava o prompt do Financeiro do fluxo completo, que pede auditoria de pessoas, dias, quartos e duplicações. A entrada isolada contém custos e quantidades, sem esse perfil completo. Isso favorecia alertas sem base nos dados. O código já calculava custos e status corretamente; a aceitação do JSON não comprovava coerência do parecer.

O gerador isolado passou a usar um prompt próprio. Ele limita a análise aos fatos recebidos, proíbe inventar limites por categoria, pede sugestões qualitativas sem valores/descontos e preserva viajantes, quantidades, alimentação e reserva. O código acrescenta `valores_brl.conclusao_calculada`, com total, teto e saldo ou excedente formatados em BRL; o prompt pede sua reprodução na análise.

Foram mantidos schema, modelo Qwen3-1.7B Q4_K_M, temperatura 0,3, top_p 0,8, limite de 500 tokens e timeout de 180 segundos por chamada. Assim, a comparação inicial isola a mudança de prompt e payload. O fluxo completo dos oito papéis e `../prompts/06-financeiro.md` não foram alterados.

## Arquivos e isolamento

- `../scripts/gerar-financeiro.mjs`: prompt próprio e conclusão factual em código.
- `../workflows/tripmaster-financeiro.n8n.json`: artefato isolado regenerado; hash SHA256 `481aa1cb7e394ebdd86b597da5282706c8be2de761a8da24116f76b3c425ebfa`.
- `../scripts/testar-einstein-10.mjs`: seleção exata por `--casos E04,E05` e escolha de artefato por `--workflow`; seleção e hash ficam registrados em cada nova evidência.
- `../scripts/preparar-einstein-n8n-revisado.mjs` e `../scripts/executar-einstein-n8n-revisado.mjs`: cópia revisada e execução controlada em processo CLI separado, sem alterar o helper baseline.
- `einstein-n8n-revisado-2026-11-21.json`: cópia importada, inativa, teto R$ 4.000, ID `f8866fc3f68d7d1b`.
- `antes-correcao-2026-11-21`: gerador, harness e workflow da baseline preservados. Hash do workflow anterior: `3c86a1ae168b5c0c4bd39299cbec5bf2e277c781502c37c78a4375eee4e85c26`.
- `einstein-correcao-hashes-2026-11-21.json`: hashes completos dos artefatos envolvidos.

O workflow original no n8n (`HOZyA6vw6w7JX1v6`) e a cópia de testes baseline (`e153a8e3e72d50c4`) foram preservados. Nenhuma inferência foi disparada pelo implementador; as execuções reais são controladas sequencialmente por Orion.

## Validações e limites já observados

O gerador passou no smoke técnico sem rede/modelo. Os dez oráculos financeiros passaram na versão revisada, incluindo teto exato e diferenças de um centavo. Sintaxe e preflight dos helpers foram conferidos. O parser de execução n8n foi verificado com um log histórico real. Esses testes não aprovam conteúdo da IA.

Na evidência revisada `einstein-10-2026-11-21T20-55-20-480Z.json`, já há duas falhas qualitativas concretas:

- **E05:** a análise preserva corretamente saldo de R$ 0,01, mas os alertas incluem **“Saldo zero”**. A resposta passou no contrato JSON, demonstrando que o validador estrutural ainda permite contradição factual.
- **E02:** a análise reconhece corretamente total R$ 4.180, teto R$ 4.000 e excesso R$ 180. A sugestão, porém, inclui **“evitar passeios e alugar veículos próprios”**, sem explicitar nova cotação e novo cálculo. O texto é fraco e contraditório quanto a veículos próprios; reduzir passeios também exige revisar o escopo em vez de pressupor economia compatível.

E05 ainda troca a expressão “Estimativa não verificada” da conclusão recebida por “Conclusão calculada”. Portanto, a instrução de reprodução literal não foi cumprida integralmente, embora as cifras da análise estejam corretas nesse caso.

Prompt sozinho não garante consistência, cumprimento de restrições ou qualidade. Sucesso HTTP, `finish_reason: stop`, JSON aceito e cálculo determinístico correto são evidências distintas da qualidade semântica. A bateria revisada estava em andamento na preparação desta nota; seus resultados finais e o veredito cabem à revisão de QA. As evidências brutas não foram reescritas.

## Próximo ajuste recomendado — não implementado

Após a análise de QA, definir validação semântica determinística para fatos/alertas e escopo das sugestões. Contradições como “saldo zero” com `saldo_centavos = 1` devem gerar rejeição ou pendência explícita. A conclusão factual pode ser apresentada diretamente pelo código, separada do texto livre, evitando depender da LLM para copiá-la fielmente. Sugestões devem permanecer no escopo permitido e exigir nova cotação/cálculo, sem excluir pessoas ou remover custos essenciais.

Essa etapa precisa de um contrato verificável acordado com arquitetura/QA; procurar palavras isoladas não garante validação semântica geral. Nenhum novo validador, ajuste de prompt ou nova inferência foi implementado para esta recomendação, preservando a comparação da bateria atual.
