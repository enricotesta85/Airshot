import {loadSettings,saveSettings,loadBest,CONFIG} from './config.js';
import {FruitBladeGame,diagnostics} from './game.js';

const $=id=>document.getElementById(id),app=$('app'),menu=$('menu'),hud=$('hud'),scan=$('scan'),paused=$('paused'),gameover=$('gameover'),settingsPanel=$('settings'),errorPanel=$('error'),toast=$('toast'),tip=$('gesture-tip');
let settings=loadSettings(),game=null,lastMode='camera',toastTimer=0;

function show(el,yes=true){el.hidden=!yes}
function hideOverlays(){for(const el of [menu,scan,paused,gameover,settingsPanel,errorPanel])show(el,false)}
function notify(text,ms=1200){clearTimeout(toastTimer);toast.textContent=text;toast.classList.add('show');toastTimer=setTimeout(()=>toast.classList.remove('show'),ms)}
function updateHUD(s){$('score').textContent=String(s.score||0).padStart(4,'0');$('wave').textContent=String(s.wave||1).padStart(2,'0');$('lives').textContent=Array.from({length:Math.max(0,s.lives||0)},()=> '●').join(' ');$('combo').textContent=(s.maxCombo||1)>1?`COMBO ×${s.maxCombo}`:'FRUIT BLADE';$('menu-best').textContent=String(Math.max(loadBest(),s.best||0))}
function modeName(mode){return mode==='xr'?'AR SPAZIALE 6DoF':mode==='camera'?'CAMERA + SENSORI':'DEMO 3D'}

async function ensureGame(){if(game)return game;game=new FruitBladeGame({app,stage:$('stage'),video:$('camera'),blade:$('blade'),juice:$('juice-screen'),settings});return game}
async function launch(mode){
  lastMode=mode;hideOverlays();show(hud,true);$('mode-label').textContent=modeName(mode);notify('PREPARA LA LAMA',900);
  try{const g=await ensureGame();await g.start(mode);if(!localStorage.getItem('fruit-blade-tip')){show(tip,true);setTimeout(()=>{show(tip,false);localStorage.setItem('fruit-blade-tip','1')},3800)}}catch(err){console.error(err);await game?.stopMedia();show(hud,false);showError(err?.message||'Impossibile avviare questa modalità.')}
}
function showError(message){hideOverlays();$('error-message').textContent=message;show(errorPanel,true)}
function backMenu(){hideOverlays();show(hud,false);show(menu,true);show(tip,false);$('menu-best').textContent=String(loadBest())}

function loadControls(){
  $('quality').value=settings.quality;$('particles').value=settings.particles;$('sensitivity').value=settings.sensitivity;$('difficulty').value=settings.difficulty;$('audio-setting').checked=settings.audio;$('vibration-setting').checked=settings.vibration;$('stationary-setting').checked=settings.stationary;
}
function readControls(){settings={quality:$('quality').value,particles:$('particles').value,sensitivity:Number($('sensitivity').value),difficulty:Number($('difficulty').value),audio:$('audio-setting').checked,vibration:$('vibration-setting').checked,stationary:$('stationary-setting').checked};saveSettings(settings);game?.updateSettings(settings)}
async function refreshDiagnostics(){const d=await diagnostics();$('capability').textContent=d.xr?'AR spaziale rilevata · modalità fotocamera pronta':'Modalità fotocamera pronta · AR spaziale non rilevata';$('diagnostics').innerHTML=`<b>FRUIT BLADE ${CONFIG.version}</b>\nHTTPS: ${d.secure?'OK':'NO'}\nWebGL 2: ${d.webgl?'OK':'NO'}\nFotocamera: ${d.media?'disponibile':'non disponibile'}\nSensori: ${d.orientation?'disponibili':'non disponibili'}\nWebXR immersive-ar: ${d.xr?'disponibile':'non disponibile'}\n\nLa modalità fotocamera non offre 6DoF. L’AR spaziale dipende da Chrome e Google Play Services per AR.`}

$('play-camera').addEventListener('click',()=>launch('camera'));
$('play-demo').addEventListener('click',()=>launch('demo'));
$('play-xr').addEventListener('click',()=>launch('xr'));
$('pause').addEventListener('click',()=>game?.pause());
$('resume').addEventListener('click',()=>game?.resume());
$('quit').addEventListener('click',async()=>{await game?.quit();backMenu()});
$('home').addEventListener('click',async()=>{await game?.quit();backMenu()});
$('again').addEventListener('click',()=>launch(lastMode));
$('cancel-scan').addEventListener('click',async()=>{await game?.quit();backMenu()});
$('error-camera').addEventListener('click',()=>launch('camera'));
$('error-home').addEventListener('click',async()=>{await game?.quit();backMenu()});
$('open-settings').addEventListener('click',()=>{loadControls();show(menu,false);show(settingsPanel,true);refreshDiagnostics()});
$('close-settings').addEventListener('click',()=>{readControls();show(settingsPanel,false);show(menu,true);refreshDiagnostics()});

window.addEventListener('fruitblade:state',e=>updateHUD(e.detail));
window.addEventListener('fruitblade:start',e=>updateHUD(e.detail));
window.addEventListener('fruitblade:mode',e=>{$('mode-label').textContent=modeName(e.detail.mode)});
window.addEventListener('fruitblade:notice',e=>notify(e.detail.text,e.detail.text?.startsWith('ONDATA')?1500:1000));
window.addEventListener('fruitblade:scan',e=>show(scan,!!e.detail.show));
window.addEventListener('fruitblade:pause',e=>show(paused,!!e.detail.paused));
window.addEventListener('fruitblade:gameover',e=>{updateHUD(e.detail);$('final-score').textContent=e.detail.score;$('final-best').textContent=e.detail.best;$('final-cuts').textContent=e.detail.cuts;$('final-combo').textContent=`×${e.detail.maxCombo}`;show(gameover,true)});
window.addEventListener('fruitblade:xrlost',e=>{show(hud,false);showError(e.detail.message)});
window.addEventListener('fruitblade:quit',()=>backMenu());
document.addEventListener('visibilitychange',()=>{if(document.hidden)game?.pause()});
window.addEventListener('unhandledrejection',e=>{console.error(e.reason);if(game?.state==='loading'||game?.state==='scanning')showError(`Errore di avvio: ${e.reason?.message||e.reason}`)});

loadControls();updateHUD({best:loadBest(),score:0,lives:3,wave:1,maxCombo:1});refreshDiagnostics();
