import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html=readFileSync('public/vip-ponto.html','utf8');
const kiosk=readFileSync('public/operacional/features/quiosque/quiosque-v20261203.js','utf8');
const portal=readFileSync('public/operacional/features/portal/portal-colaborador-v20261203.js','utf8');

const removed=['painelSparkline','painelDelta','painelEvolucaoSVG','statusGestaoDia','heatmapCobertura','setCelula','setHora','telaLote'];

test('stage 8: only the eight verified orphaned legacy routines are absent from the shell',()=>{
  for(const name of removed){
    assert.doesNotMatch(html,new RegExp(`(?:async\\s+)?function ${name}\\s*\\(`),name);
    assert.doesNotMatch(html,new RegExp(`\\b${name}\\s*\\(`),`${name} não pode continuar sendo chamado`);
  }
  assert.match(html,/function inicioSemana\(iso\)\{\s*const base=get\('config',\{inicioSemana:1\}\)\.inicioSemana\?\?1;/);
  assert.match(html,/function acompanhamentoDiaHTML\(agora\)/);
  assert.match(html,/VISAO_MOVEL\.conteudo\(/);
  assert.match(html,/onclick="alternarTurnoEscala\(this\.dataset\.pin,this\.dataset\.dia\)"/);
  assert.match(html,/onclick="editarHorarioMatriz\('/);
});

test('stage 8: active report and kiosk globals remain one-line delegates',()=>{
  const reports=['miniResumoFolha','modeloEspelho','dadosCabecalhoFolha','horarioTrabalhoFolha','totaisCartaoFolha','corCelulaFolha','bancoCartaoFolha','gradeEscala','planilhaEscala','pdfResumoBanco','csvResumoBanco','textoMovBanco','linhasExtratoBanco','pdfExtratoBanco','pdfDash','identidadeDocumento','cabecalhoDocumentoHTML','rodapeDocumentoHTML','rodapeLegal','pdfCabecalhoPadrao','pdfTabelaPadrao','pdfRodapesPadrao','baixarPDFFolha','dadosFechamentoContador','pacoteContador','cabecalhoFolhaHTML','htmlFolha','gerarPDFComLogo','pdfFolhas','xmlConteudo','xmlFolha','lotePDF','lotePDFZip','loteXML','dtTZ','crc16','sha256','gerarAFD','gerarAEJ','atestadoTecnico','pdfAtestadoTecnico','manualPDF','enviarArquivoPorEmail','baixarFolhaLink','linhasPins','pdfPins','conteudoAFDOficial','gerarAFDOficial','enviarBackupPorEmail'];
  for(const name of reports){
    assert.equal((html.match(new RegExp(`function ${name}\\(`,'g'))||[]).length,1,name);
    assert.match(html,new RegExp(`return RELATORIOS_NUCLEO\\.${name}\\(`),name);
  }
  for(const name of ['renderPin','pinAdd','pinBack','pinLimpar','agendarLimpeza','buscarFuncionario','mostrarHistoricoDia','confirmacaoRapida']){
    assert.equal((html.match(new RegExp(`function ${name}\\(`,'g'))||[]).length,1,name);
    assert.match(html,new RegExp(`return QUIOSQUE_NUCLEO\\.${name}\\(`),name);
  }
});

test('stage 8: cleanup removes only obsolete inline handlers and preserves the active inventory',()=>{
  const count=(value:string)=>(value.match(/on(?:click|change|input|submit|keydown|keyup)=/g)||[]).length;
  assert.equal(count(html)+count(kiosk)+count(portal),230);
  assert.match(html,/function reimprimir\(nsr\)/);
  assert.match(kiosk,/onclick="reimprimir\('/);
  assert.match(kiosk,/onclick="emailComprovante\('/);
  assert.match(html,/onclick="verDetalhesBatidas\('/);
  assert.match(html,/onclick="baixarPDFFolha\(\)"/);
});

test('stage 8: fiscal punch and receipt engines remain byte-for-byte unchanged',()=>{
  const digest=(start:string,end:string)=>createHash('sha256').update(html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+start.length))).digest('hex');
  assert.equal(digest('async function registrarPonto(){','function confirmacaoRapida(f,b){'),'cf200bc8a1abd45822255204cd7aaa5a383de396fb7b195ddf9fbf1813dc7da6');
  assert.equal(digest('/* ============================== COMPROVANTE TÉRMICO','/* ============================== PIN GESTOR / PORTAL'),'c299189e90e0c63f6a6bbd437272d03b290583f44ceddea4aea9728689eea701');
  assert.equal((html.match(/async function registrarPonto\(\)\{/g)||[]).length,1);
  assert.equal((html.match(/function proximoNSR\(/g)||[]).length,1);
});

test('stage 8: offline cache advances atomically without caching APIs, auth or company data',()=>{
  const sw=readFileSync('public/ponto-offline-sw.js','utf8');
  assert.match(sw,/ponto-static-20261203-entrada-login-apks-v1/);
  assert.ok(sw.includes("'/operacional/features/quiosque/quiosque-v20261203.js'"));
  assert.ok(sw.includes("'/operacional/features/portal/portal-colaborador-v20261203.js'"));
  const assets=sw.slice(sw.indexOf('const ASSETS'),sw.indexOf('self.addEventListener'));
  assert.doesNotMatch(assets,/\/api\/|\/rest\/|\/auth\/|pontos_pendentes/);
});
