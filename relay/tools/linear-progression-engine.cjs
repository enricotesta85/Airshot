/* RELAY 4.1 candidate: calibrate level duration through existing sector selection. */
function patch(html,plan,relief={}){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)};
 if(!html.includes('const LINEAR_SECTORS=')){
  replace('versione 4.0.0 · 1000 Levels','versione 4.1.0 · Linear Balance');
  const old=html.match(/function sectorsFor\(l\)\{[^\n]+?\}/)?.[0];if(!old)throw Error('sectorsFor');
  const base=old.replace('function sectorsFor','function baseSectorsFor');
  replace(old,base+'\nconst LINEAR_SECTORS={};\nconst LINEAR_RELIEF={};\nfunction sectorsFor(l){return Number("BASE_COUNTS".charAt(l-1))||1}');
  replace('const count=sectorsFor(l),mix=marbleMix(l)','const count=baseSectorsFor(l),mix=marbleMix(l)');
  replace('function fieldForSector(l,s,count,type=0){','function sourceFieldForSector(l,s,count,type=0,variant=0){');
  replace('const seed=extra?(l*9137+127+s*104729)>>>0:l*9137+127;','const seed=((extra?(l*9137+127+s*104729):l*9137+127)+variant*50000017)>>>0;');
  const marker='function packCheckpoint(){';
  replace(marker,`function fieldForSector(l,s,count,type=0){
   const slot=LINEAR_SECTORS[l]?.[s-1]||s,source=slot%10,variant=Math.floor(slot/10);
   const f=sourceFieldForSector(l,source,baseSectorsFor(l),type,variant);
   const relief=LINEAR_RELIEF[l+':'+s]||0;
   return marbleRelieve(f,relief);
  }
  `+marker);
  replace('function packCheckpoint(){return {version:32,','function packCheckpoint(){return {version:41,');
  replace('c.version!==32','c.version!==41');
  replace("let saved;try{const v32=localStorage.getItem('relay.save.v3.2');if(v32)saved={...initial,...JSON.parse(v32)};else{","let saved;try{const v41=localStorage.getItem('relay.save.v4.1'),v32=localStorage.getItem('relay.save.v3.2');if(v41)saved={...initial,...JSON.parse(v41)};else if(v32){const old=JSON.parse(v32);saved={...initial,...old,medals:Object.fromEntries(Object.entries(old.medals||{}).map(([k,m])=>[k,{stars:m.stars||0,plat:!!m.plat}])),ghosts:{},careerCheckpoint:null}}else{");
  replace("localStorage.setItem('relay.save.v3.2',JSON.stringify(saved))","localStorage.setItem('relay.save.v4.1',JSON.stringify(saved))");
 }
 const base=html.match(/function baseSectorsFor\(l\)\{[^\n]+?\}/)?.[0];
 const counts=new Function('const CAMPAIGN_MAX=1000;'+base+';return Array.from({length:1000},(_,i)=>baseSectorsFor(i+1))')();
 for(const [k,v] of Object.entries(plan)){const n=counts[Number(k)-1];if(!v.length||v.length>8||new Set(v).size!==v.length||v.some(s=>!Number.isInteger(s)||s<1||s%10<1||s%10>n||s>=40)||Number(k)%10===0&&v.at(-1)%10!==n)throw Error('invalid sequence '+k)}
 html=html.replace(/const LINEAR_SECTORS=\{[^\n]*\};/,'const LINEAR_SECTORS='+JSON.stringify(plan)+';').replace(/const LINEAR_RELIEF=\{[^\n]*\};/,'const LINEAR_RELIEF='+JSON.stringify(relief)+';');
 const str=counts.map((n,i)=>plan[i+1]?.length||n).join('');
 html=html.replace(/function sectorsFor\(l\)\{return Number\("[^"]+"\.charAt\(l-1\)\)\|\|1\}/,'function sectorsFor(l){return Number("'+str+'".charAt(l-1))||1}');
 return html
}
if(typeof module!=='undefined')module.exports={patch};
