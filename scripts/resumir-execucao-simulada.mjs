import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let input = '';
for await (const chunk of process.stdin) input += chunk.toString();
const start = input.search(/\{\s*"data"\s*:\s*\{/u);
if (start < 0) throw new Error('CLI nao retornou JSON de execucao.');
const execution = JSON.parse(input.slice(start));
const runs = execution.data?.resultData?.runData;
const final = runs?.['Proposta final e evidencias']?.[0]?.data?.main?.[0]?.[0]?.json;
if (execution.status !== 'success' || !execution.finished || !final) {
  throw new Error(`Execucao nao concluiu na proposta final: ${execution.status || 'sem status'}`);
}
const summary = {
  data_utc: new Date().toISOString(),
  inicio_utc: execution.startedAt,
  fim_utc: execution.stoppedAt,
  tipo: 'execucao real do motor n8n com respostas simuladas; nenhuma inferencia',
  n8n: '2.47.7',
  workflow_id: '4kTSioqQZAiSxiiT',
  status_execucao: execution.status,
  ultimo_no: execution.data.resultData.lastNodeExecuted,
  nos_executados: Object.keys(runs).length,
  modo_execucao: final.modo_execucao,
  status_proposta: final.status,
  interacoes_simuladas: final.interacoes?.length,
  chamadas_llm_reais: final.metadados?.chamadas_llm,
  etapas_simuladas: final.metadados?.etapas_simuladas,
  custos_centavos: {
    subtotal: final.custos?.subtotal_centavos,
    reserva: final.custos?.reserva_centavos,
    total: final.custos?.total_centavos,
    teto: final.custos?.teto_centavos,
    saldo: final.custos?.saldo_centavos,
  },
};
const dest = path.join(root, 'evidencias', 'n8n-fluxo-simulado-2026-11-24.json');
fs.writeFileSync(dest, JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
