import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { diagnose, checkHttp, canStartN8n } from './preparar-ambiente.mjs';

async function listen(server) { await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); return 'http://127.0.0.1:' + server.address().port; }
async function close(server) { server.closeAllConnections?.(); await new Promise(resolve => server.close(resolve)); }

test('HTTP ativo: lista ID sem afirmar modelo carregado e nao inicia duplicado', async () => {
  const server = http.createServer((request, response) => { response.setHeader('Content-Type','application/json'); response.end(JSON.stringify(request.url === '/healthz' ? {status:'ok'} : {data:[{id:'modelo-teste'}]})); });
  const base = await listen(server);
  try { const report = await diagnose({n8nBase:base,lmBase:base,timeoutMs:300}); assert.equal(report.n8n.health_ok,true); assert.deepEqual(report.lm_studio.ids_modelos,['modelo-teste']); assert.match(report.lm_studio.aviso,/nao apenas carregados/); assert.equal(canStartN8n(report),false); }
  finally { await close(server); }
});
test('Endpoint inativo e porta livre permitem somente opcao explicita de inicio', async () => {
  const server = http.createServer(); const base=await listen(server); await close(server);
  const report=await diagnose({n8nBase:base,lmBase:base,timeoutMs:150}); assert.equal(report.n8n.respondeu,false); assert.equal(report.n8n.porta,'livre'); assert.equal(canStartN8n(report),true); assert.equal(report.modo,'somente_diagnostico');
});
test('Porta ocupada por servico sem HTTP bloqueia segunda instancia', async () => {
  const server=net.createServer(socket=>socket.destroy());const base=await listen(server);
  try {const report=await diagnose({n8nBase:base,lmBase:base,timeoutMs:150});assert.equal(report.n8n.porta,'ocupada');assert.equal(canStartN8n(report),false);}
  finally {await close(server);}
});
test('HTTP404 em porta ocupada nao e health saudavel nem autoriza duplicar',async()=>{
  const server=http.createServer((request,response)=>{response.statusCode=404;response.end('nao encontrado');});const base=await listen(server);
  try{const report=await diagnose({n8nBase:base,lmBase:base,timeoutMs:200});assert.equal(report.n8n.health_ok,false);assert.equal(report.n8n.http_status,404);assert.equal(canStartN8n(report),false);}
  finally{await close(server);}
});
test('Timeout curto interrompe HTTP sem inferencia nem espera longa',async()=>{
  const server=http.createServer(()=>{});const base=await listen(server);const start=Date.now();
  try{const result=await checkHttp(base+'/lento',50);assert.equal(result.respondeu,false);assert.equal(result.erro,'tempo_limite');assert.ok(Date.now()-start<1000);}
  finally{await close(server);}
});
