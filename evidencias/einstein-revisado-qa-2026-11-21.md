# Einstein — QA da versão revisada em 21/11/2026

Revisão local por Quinn, TM-001 AC-05/AC-06. Não é gate da story inteira, aprovação financeira comercial ou prova de integração dos oito agentes.

Fonte preservada: `einstein-10-2026-11-21T20-55-20-480Z.json`; SHA-256 do workflow `481aa1cb7e394ebdd86b597da5282706c8be2de761a8da24116f76b3c425ebfa`. Uma correção controlada do prompt e inclusão de `conclusao_calculada` no payload antecederam esta bateria. Modelo `qwen3-1.7b`, temperatura 0,3, top_p 0,8, max_tokens 500, limite 180 s, sem retry. Code nodes exportados com LM Studio real; não é execução do motor/editor n8n.

## Snapshot e critérios

Revisão atualizada após a bateria concluir em `2026-11-21T21:02:33.911Z`; E01–E10 completos.

Critérios críticos separados: contrato e execução completa; cifras e status; alertas sem contradição factual; sugestão coerente que preserve viajantes/quantidades e não invente preços/descontos. A análise não precisa ser uma cópia byte a byte da conclusão para ser financeiramente correta: espaço normal em vez de não separável, prefixo diferente ou redação equivalente não constituem erro de soma. O prompt pede reprodução literal; divergência textual é observação de aderência, com gravidade menor quando fatos são preservados.

PASS técnico: HTTP 200, `finish_reason: stop`, contrato aceito, cálculos/status determinísticos corretos e tempo inferior a 180 s. PASS financeiro do texto não implica economia aprovada nem validade comercial. CONCERNS identifica sugestão ambígua, genérica ou de utilidade limitada; FAIL indica contradição factual ou proposta incoerente clara. Não se exige citar todas as cifras.

## Avaliação por caso

| Caso | Tempo | Técnica | Cifras/status da análise | Alertas | Sugestão e parecer semântico |
|---|---:|---|---|---|---|
| E01 | 67,079 s | PASS | PASS: total 4.180, teto 8.000, saldo 3.820 | PASS: fatos da entrada | CONCERNS leve. Hotel de categoria média, transporte público/aplicativo e passeios em grupo são opções qualitativas plausíveis, mas não há base para garantir redução frente aos custos atuais. Falta indicar pesquisa/nova cotação. Análise omite “não verificada”; aviso do resultado preserva ressalva. |
| E02 | 33,079 s | PASS | PASS: total 4.180, teto 4.000, excesso 180 | PASS | FAIL de qualidade da sugestão, não de soma. “Alugar veículos próprios” é incoerente. “Evitar passeios” pode retirar atividade/quantidade que deveria ser preservada. Hotel mais simples/transporte público são alternativas qualitativas aceitáveis. Não inventa preço ou desconto. |
| E03 | 35,059 s | PASS | PASS: total/teto 4.180, saldo zero | PASS | CONCERNS. “Evitar passeios” conflita com preservação das quantidades se aplicado literalmente; restaurantes com preço médio não demonstram economia. Demais alternativas qualitativas são plausíveis. Nenhuma exclusão explícita de viajante ou cifra nova. |
| E04 | 38,113 s | PASS | PASS: teto 4.179,99, excesso 0,01 | PASS | CONCERNS. Reconhece um centavo de excesso corretamente. “Evitar passeios” altera a programação e “sem alterar a qualidade do serviço” é garantia sem base. Não há mais preço inventado de R$ 120 da baseline. |
| E05 | 34,110 s | PASS | PASS: total 4.180, teto 4.180,01, saldo 0,01 | **FAIL: “Saldo zero” contradiz saldo R$ 0,01** | FAIL semântico por contradição financeira no alerta. “Evitar passeios extras” não retira necessariamente item já planejado, mas passeios extras não constam da entrada e a sugestão é genérica. Não é erro do cálculo determinístico. |
| E06 | 40,192 s | PASS | PASS: total 460,68, teto 500, saldo 39,32 | PASS: prefixos técnicos pouco naturais, fatos corretos | CONCERNS. Evitar passeios pode remover atividade/quantidade; hotel inferior/transporte público/restaurantes populares são alternativas qualitativas. Não repete desconto nem percentual esperado de passeio inventados na baseline. |
| E07 | 53,730 s | PASS | PASS: total/teto 3.800, saldo zero | PASS: itens e preços unitários preservados | PASS nos critérios críticos desta amostra, com utilidade limitada. Sugere categoria de hotel/transporte e planejamento de atividades sem remover pessoa ou quantidade, sem cifra nova. “Comboio” e atividades variadas são genéricos e dependem de disponibilidade local; não configuram cotação nem economia demonstrada. Ausência de contexto impede confirmar adequação real. |
| E08 | 42,712 s | PASS | PASS: total 4.940, teto 5.000, saldo 60 | PASS: nomes dos itens | CONCERNS. “Evitar passeios turísticos” pode retirar atividades que deveriam ser preservadas. Não repete exclusão explícita de um viajante observada na baseline. Hospedagem inferior/transporte público dependem de nova pesquisa. |
| E09 | 50,189 s | PASS | PASS: total 51.278,39, teto 50.000, excesso 1.278,39 | PASS | CONCERNS leve. Evitar passeios de custo elevado pode significar substituição qualitativa, mas falta dizer que preserva quantidades e requer nova cotação/cálculo. Sem erro monetário, percentual inventado ou exclusão de viajante. |
| E10 | 39,021 s | PASS | PASS: total 1,91, teto 2, saldo 0,09 | PASS: natureza não verificada, saldo positivo e total dentro do teto | PASS nos critérios críticos desta amostra, com utilidade limitada. Sugestão qualitativa sem preço novo nem retirada de pessoas/quantidades. Hotel inferior/transporte público/restaurante popular não demonstram economia frente a valores artificiais de centavos; dependem de pesquisa e novo cálculo. Não repete contradição de excesso da baseline. |

## Parecer da bateria completa

Há melhora em relação à baseline: dez casos completos tecnicamente aprovados e dez análises com cifras/status corretos; nenhum preço/desconto novo nas sugestões. O erro de pessoa-dias e a exclusão explícita de viajante não reapareceram nestes dez casos. Nove respostas têm alertas factualmente corretos; E05 mantém contradição. Pareceres locais: dois PASS nos critérios críticos (E07/E10, com utilidade limitada), seis CONCERNS e dois FAIL (E02/E05). O resultado determinístico e o texto continuam sendo evidências distintas.

**A versão revisada ainda tem restrições semânticas:** E05 contém erro factual financeiro no alerta; E02 contém sugestão incoerente. Nos demais, persistem sugestões genéricas ou ambíguas sobre evitar passeios, sem assegurar preservação das quantidades. “Não houve erro nas cifras da análise” não pode ser resumido como “todas as respostas corretas”.

Não cabe concluir estabilidade com uma execução por caso. A baseline só retomou E03–E10; E01/E02 revisados não têm comparação pareada bem-sucedida na bateria antiga interrompida. Tempos desta amostra não são benchmark controlado: cache, aquecimento e carga da máquina podem variar. Revisão de conteúdo isolado também não comprova adequação a perfil completo, ausente do payload financeiro.

JSON bruto preservado. QA não iniciou chamadas ao modelo nem execuções n8n.

## Versão revisada no motor n8n — teto R$ 4.000

Fonte adicional preservada: `einstein-n8n-revisado-execucao-2026-11-21T21-03-00-096Z.json`. Workflow `f8866fc3f68d7d1b`, `TripMaster TESTES Einstein REVISADO 2026-11-21`; cópia isolada executada pelo CLI do motor n8n. Concluiu em `2026-11-21T21:04:50.397Z` com sete etapas `success`, exit code 0 e `finish_reason: stop`.

**PASS técnico:** 110,255 s para o processo completo, 63,679 s no nó HTTP e aproximadamente 67,1 s no intervalo interno da execução n8n. Contas e status estão corretos: subtotal R$ 3.800, reserva R$ 380, total R$ 4.180, teto R$ 4.000, saldo -R$ 180, excedente R$ 180, `fora_do_orcamento`.

**PASS nos fatos financeiros; CONCERNS na sugestão.** A análise preserva a conclusão calculada em redação/cifras equivalentes e identifica estimativa não verificada. Alertas “Total ultrapassou o teto” e “Excedente positivo” são demonstrados pelos dados. Não reapareceram exclusão de viajante, confusão de pessoa-dias com dias ou alegação falsa de que alimentação R$ 1.200 excede teto R$ 4.000, presentes na execução baseline do motor.

A economia sugerida combina hotel de menor categoria, transporte público, evitar passeios e restaurantes populares. As alternativas são genéricas; “evitar passeios” pode retirar uma atividade/quantidade em vez de substituí-la preservando o grupo e o roteiro. Faltam a condição explícita de pesquisa e novo cálculo e a demonstração de compatibilidade com as prioridades. Não inventa preço/desconto nem garante que a alternativa cabe no teto, mas requer revisão humana antes de ser apresentada como recomendação válida.

## Conclusão desta revisão local

As onze chamadas da versão revisada concluíram tecnicamente (dez no harness e uma no motor n8n). Todas preservaram cifras/status da análise financeira; E05 do harness ainda contém alerta contraditório. A versão melhora a comunicação dos resultados calculados e reduz falhas graves observadas na baseline, mas **não está semanticamente aprovada sem ressalvas**. A autoridade continua sendo o código, e as sugestões exigem revisão. Não há aprovação de estabilidade do modelo, da story completa ou da integração dos oito agentes.
