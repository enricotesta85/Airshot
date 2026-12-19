function instrument(html){
 const r=(a,b)=>{if(!html.includes(a))throw Error("Missing "+a);html=html.replace(a,b)};
 r('versione 7.1.0-beta · Challenge 100','versione 7.1.0-beta · Challenge 100 PLAYTEST');
 rAllSave();
 function rAllSave(){html=html.replaceAll('relay.save.v7.challenge100','relay.save.v7.challenge100.playtest')}
 r('<div class="notice">Inclina il telefono','<div class="foot"><button id="traceToggle">REGISTRA TEST · OFF</button><button id="traceExport">ESPORTA TEST</button><button id="traceClear">CANCELLA</button></div><div class="notice">Registrazione facoltativa, solo locale. Registra comandi di gioco, posizione, esiti e tempi. Nessun invio automatico.</div><div class="notice">Inclina il telefono');
 const code=`
let traceEnabled=false,traceData=null,traceAttempt=0,traceNext=0;
function traceInit(){traceData={schema:2,game:'Challenge 100 7.1.0',source:'ea3224533b6da64752dc1d2d75dd6df075175e84',sampleHz:20,events:[],samples:[],truncated:false};traceAttempt=0;traceNext=0;}
traceInit();
function traceEvent(kind,extra={}){
 if(!traceEnabled||!field||mode!=='career')return;
 if(traceData.events.length>=20000){traceData.truncated=true;return}
 traceData.events.push({kind,attempt:traceAttempt,level,sector,sourceLevel:field.level,time:+roundElapsed.toFixed(3),...extra});
}
function traceStart(){if(!traceEnabled||mode!=='career')return;traceAttempt++;traceNext=0;traceEvent('start',{type:active.type,input:inputMode,rule:field.rule,power:POWERS[powerIndex],targets:total});}
function traceSample(x,y){if(!traceEnabled||mode!=='career'||roundElapsed<traceNext)return;traceNext=roundElapsed+.05;if(traceData.samples.length>=100000){traceData.truncated=true;return}
 traceData.samples.push([traceAttempt,+roundElapsed.toFixed(3),active.type,+x.toFixed(3),+y.toFixed(3),+active.x.toFixed(2),+active.y.toFixed(2),collected]);}
$('traceToggle').onclick=()=>{traceEnabled=!traceEnabled;$('traceToggle').textContent='REGISTRA TEST · '+(traceEnabled?'ON':'OFF')};
$('traceClear').onclick=()=>{if(confirm('Cancellare tutti i dati di test locali?'))traceInit()};
$('traceExport').onclick=()=>{const blob=new Blob([JSON.stringify(traceData)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='relay-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
`;
 r("let hudClock=0;function loop(t)",code+"\nlet hudClock=0;function loop(t)");
 r('function transfer(b){','function transfer(b){traceEvent("transfer",{from:active.type,to:b.type});');
 r('function completeField(){dynCommit();','function completeField(){traceEvent("sectorWin");dynCommit();');
 r("function finish(won,reason){\n if(state!=='running')return;","function finish(won,reason){\n if(state!=='running')return;traceEvent('finish',{win:won,reason});");
 r("powerUsed=true;if(sectorMode())levelPowerUsed=true;","powerUsed=true;traceEvent('power',{power:p});if(sectorMode())levelPowerUsed=true;");
 r("evReset(active);dynReset();clearPointer();updateHUD();","evReset(active);dynReset();clearPointer();updateHUD();traceStart();");
 r("let {x,y}=control();let magnitude","let {x,y}=control();traceSample(x,y);let magnitude");
 r("function home(){if(state===","function home(){traceEvent('menu');if(state===");
 return html;
}
module.exports={instrument};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');fs.writeFileSync(path.join(root,'challenge100-playtest.html'),instrument(fs.readFileSync(path.join(root,'challenge100.html'),'utf8')));}
