function build(html,engine){
 const r=(a,b)=>{if(!html.includes(a))throw Error("Missing "+a);html=html.replace(a,b)};
 r('<title>RELAY — Challenge 100</title>','<title>RELAY — REBUILT 100</title>');
 r('versione 7.1.0-beta · Challenge 100','versione 8.0.0-beta · Rebuilt 100');
 r('CHALLENGE 100 · TILT · TRANSFER · SURVIVE','REBUILT 100 · TILT · TRANSFER · SURVIVE');
 html=html.replaceAll('relay.save.v7.challenge100','relay.save.v8.rebuilt100');
 r('version:7100,level','version:8100,level');r('c.version!==7100','c.version!==8100');
 r('function fieldForSector(l,s,count,type=0){return dynField(l,s,count,type);}',engine+'\nfunction fieldForSector(l,s,count,type=0){return rbField(l,s,count,type);}');
 r("f=dynField(shortSource(r.level),r.sector,shortSectors(r.level),r.entry)","f=rbField(shortSource(r.level),r.sector,shortSectors(r.level),r.entry)");
 r("DYN_SECRET_LEVELS.map((l,i)=>({l,i})).filter(q=>q.l%10===0)","RB_SECRET_LEVELS.map((l,i)=>({l,i}))");
 r("start('secret',DYN_SECRET_LEVELS[dynBonusId],true)","start('secret',RB_SECRET_LEVELS[dynBonusId],true)");
 r("(sectorMode()?'ORIG. '+shortSource(level)+' · ':'')+'S '+field.evRank+'/'+EV_TOTAL","'S '+field.evRank+'/'+(sectorMode()?RB_TOTAL:EV_TOTAL)");
 r("100 livelli · '+totalFields+' settori. Ogni livello corrisponde al livello originale ×10 della 7.1.","100 livelli · '+totalFields+' settori. Carriera ricostruita con introduzione progressiva delle meccaniche.");
 r("+'–'+(i*10+10)+' · ORIGINALI '+(i*100+10)+'–'+(i*100+100)","+'–'+(i*10+10)");
 r("l+' ◆<small>orig. '+shortSource(l)+'</small><small>'","l+(l%10===0?' ◆':'')+'<small>'");
 r("CHALLENGE 100 · '+(testMode?","REBUILT 100 · '+(testMode?");
 r("Carriera compatta: livello 1 = originale 10, livello 2 = originale 20, fino al 100 = originale 1000. Difficoltà e campi identici alla 7.1.","Carriera ricostruita: ogni settore aggiunge gradualmente difficoltà e nuove abilità.");
 html=html.replaceAll('DYN_DYN_TYPES','DYN_TYPES').replace("'Predator','Sentinel'","'Custode','Sentinel'").replace("(d.bosses[b]||0)+'/10'","(d.bosses[b]||0)+' vittorie'").replace("[1,2,3,5,10,15,20,30,50,90]","[1,2,3,4,5,6,7,8,9,10]");
 r("field.hazards.every(h=>h.evDestroyed||dist(p,h)>b.r+h.r+5)","field.hazards.every(h=>{if(h.evDestroyed)return true;const dynamic=['moving','rotating','mirror'].includes(h.kind),amp=h.kind==='mirror'?32:dynamic?(h.dynAmp||22):0,rr=h.dynTitan?23:h.r;return dist(p,h)>b.r+rr+7&&(!dynamic||Math.hypot(p.x-(h.ox??h.x),p.y-(h.oy??h.y))>b.r+rr+amp+7)})");
 return html;
}
module.exports={build};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');fs.writeFileSync(path.join(root,'rebuilt100.html'),build(fs.readFileSync(path.join(root,'challenge100.html'),'utf8'),fs.readFileSync(path.join(__dirname,'rebuilt-engine.js'),'utf8')));}
