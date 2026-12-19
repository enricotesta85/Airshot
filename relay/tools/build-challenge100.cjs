function buildSprint(html){
 const r=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,120));html=html.replace(a,b)};
 r('<title>RELAY — Dynamic Evolution</title>','<title>RELAY — Challenge 100</title>');
 r('versione 7.1.0-beta · Dynamic Challenge','versione 7.1.0-beta · Challenge 100');
 r('TILT · TRANSFER · SURVIVE','CHALLENGE 100 · TILT · TRANSFER · SURVIVE');
 r('CARRIERA <small id="continueLabel">','CARRIERA · 100 LIVELLI <small id="continueLabel">');
 r('const initial={','const SHORT_MAX=100,shortSource=l=>l*10,shortSectors=l=>sectorsFor(shortSource(l));\nconst initial={');
 r('const totalFields=Array.from({length:CAMPAIGN_MAX},(_,i)=>sectorsFor(i+1)).reduce((a,b)=>a+b,0);','const totalFields=Array.from({length:SHORT_MAX},(_,i)=>shortSectors(i+1)).reduce((a,b)=>a+b,0);');
 const a=html.indexOf('let saved;try{'),b=html.indexOf('function save(){',a);
 if(a<0||b<0)throw Error('save block');
 html=html.slice(0,a)+"let saved;try{const raw=localStorage.getItem('relay.save.v7.challenge100');saved=raw?{...initial,...JSON.parse(raw)}:{...initial};}catch(e){saved={...initial}}saved.unlocked=Math.max(1,Math.min(SHORT_MAX,Math.floor(Number(saved.unlocked)||1)));"+html.slice(b);
 r("localStorage.setItem('relay.save.v7.dynamic'","localStorage.setItem('relay.save.v7.challenge100'");
 r('version:70,level','version:7100,level');r('c.version!==70','c.version!==7100');
 r('sectorCount=sectorMode()?sectorsFor(level):1','sectorCount=sectorMode()?shortSectors(level):1');
 r("['career','zen','ghost'].includes(mode)?level:mode==='lab'","['career','zen','ghost'].includes(mode)?shortSource(level):mode==='lab'");
 r("sectorMode()?fieldForSector(level,sector,sectorCount,entry.type)","sectorMode()?fieldForSector(shortSource(level),sector,sectorCount,entry.type)");
 r("m==='puzzle'?20:CAMPAIGN_MAX","m==='puzzle'?20:m==='secret'?CAMPAIGN_MAX:SHORT_MAX");
 r("start('career',clamp(n,1,CAMPAIGN_MAX),true)","start('career',clamp(n,1,SHORT_MAX),true)");
 r('Math.min(CAMPAIGN_MAX,Math.max(saved.unlocked,level+1))','Math.min(SHORT_MAX,Math.max(saved.unlocked,level+1))');
 r("level<CAMPAIGN_MAX)btn.push","level<SHORT_MAX)btn.push");
 r("mode==='career'&&level===CAMPAIGN_MAX?'CARRIERA COMPLETATA'","mode==='career'&&level===SHORT_MAX?'CARRIERA 100 COMPLETATA'");
 r("$('skipTest').disabled=level>=CAMPAIGN_MAX","$('skipTest').disabled=level>=SHORT_MAX");
 r("if(field.evRank){$('challenge').textContent='S '+field.evRank+'/'+EV_TOTAL+' · D '+field.evDifficulty.toFixed(3)","if(field.evRank){$('challenge').textContent=(sectorMode()?'ORIG. '+shortSource(level)+' · ':'')+'S '+field.evRank+'/'+EV_TOTAL+' · D '+field.evDifficulty.toFixed(3)");
 r("f=dynField(r.level,r.sector,sectorsFor(r.level),r.entry)","f=dynField(shortSource(r.level),r.sector,shortSectors(r.level),r.entry)");
 r("saved.unlocked+' / '+CAMPAIGN_MAX+' · '+totalFields","saved.unlocked+' / '+SHORT_MAX+' · '+totalFields");
 r("(CAMPAIGN_MAX*3)+' stelle","(SHORT_MAX*3)+' stelle");
 const x=html.indexOf("function levelsMenu("),y=html.indexOf("$('levelsBtn').onclick",x);
 if(x<0||y<0)throw Error('level menu');
 html=html.slice(0,x)+`function levelsMenu(m='career'){
 const nav='<p>100 livelli · '+totalFields+' settori. Ogni livello corrisponde al livello originale ×10 della 7.1.</p>'+(testMode?'<div class="foot"><input id="directLevel" type="number" min="1" max="100" value="'+clamp(level,1,SHORT_MAX)+'" style="width:76px"><button id="directGo">VAI</button></div>':'');
 const body=Array.from({length:10},(_,i)=>'<div class="worldhead">LIVELLI '+(i*10+1)+'–'+(i*10+10)+' · ORIGINALI '+(i*100+10)+'–'+(i*100+100)+'</div><div class="levels">'+Array.from({length:10},(_,j)=>{const l=i*10+j+1,med=saved.medals[l];return '<button data-level="'+l+'" '+(!testMode&&l>saved.unlocked?'disabled':'')+' class="'+(med?'done':'')+'">'+l+' ◆<small>orig. '+shortSource(l)+'</small><small>'+(med?'★'.repeat(med.stars)+(med.plat?' P':''):shortSectors(l)+' C')+'</small></button>'}).join('')+'</div>').join('');
 details('CHALLENGE 100 · '+(testMode?'TEST':'CARRIERA'),nav+body);$('detailBody').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>start(m,Number(b.dataset.level)));if(testMode)$('directGo').onclick=()=>start(m,clamp(Math.floor(Number($('directLevel').value)||1),1,SHORT_MAX),true);
}
`+html.slice(y);
 r("Array.from({length:100},(_,i)=>'<button data-secret=","DYN_SECRET_LEVELS.map((l,i)=>({l,i})).filter(q=>q.l%10===0).map(({i})=>'<button data-secret=");
 r("Inclina il telefono o trascina il dito. Attiva le biglie","Carriera compatta: livello 1 = originale 10, livello 2 = originale 20, fino al 100 = originale 1000. Difficoltà e campi identici alla 7.1. Inclina il telefono o trascina il dito. Attiva le biglie");
 return html;
}
module.exports={buildSprint};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');fs.writeFileSync(path.join(root,'challenge100.html'),buildSprint(fs.readFileSync(path.join(root,'dynamic.html'),'utf8')));}
