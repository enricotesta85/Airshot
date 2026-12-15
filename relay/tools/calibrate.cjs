/* Run a new calibration without touching the live game.
   node relay/tools/calibrate.cjs [input-html] [output-directory]
   Use a pristine source without a balance plan, or supply an already patched source;
   a blank plan is always the baseline. Reports and candidate HTML are local artifacts. */
const fs=require('node:fs'),path=require('node:path');
const api=require('./simulator.cjs'),di=require('./difficulty-index.cjs'),engine=require('./balance-engine.cjs');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8');
const dir=process.argv[3]||path.join(__dirname,'calibration-output');
fs.mkdirSync(dir,{recursive:true});
const save=(name,obj)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(obj,null,2));
function run(html,levels,seedOffset){
 const out={};
 for(const profile of di.profiles){out[profile]=api.simulate(html,{profile,attempts:3,levels,seedOffset});console.error(profile,seedOffset,api.summarize(out[profile]).wins,'/',levels.length)}
 return out;
}
const all=Array.from({length:api.campaignLimits(source).max},(_,i)=>i+1);
const baseHtml=engine.patch(source,{});
const baseline=run(baseHtml,all,0);save('baseline-raw.json',baseline);
const base=di.analyze(baseHtml,api,baseline),plan=engine.candidatePlan(base);
const candidateHtml=engine.patch(source,plan),candidate=run(candidateHtml,Object.keys(plan).map(Number),0);
save('candidate-raw.json',candidate);
const merge=selected=>Object.fromEntries(di.profiles.map(p=>[p,baseline[p].map(r=>selected[r.l]?candidate[p].find(x=>x.l===r.l):r)]));
const c=di.analyze(candidateHtml,api,merge(plan)),selection=engine.choose(base,c,plan),selectedHtml=engine.patch(source,selection.selected);
const training=di.analyze(selectedHtml,api,merge(selection.selected));
const validation=run(selectedHtml,all,1);save('validation-raw.json',validation);
const heldout=di.analyze(selectedHtml,api,validation);
const combined=di.analyze(selectedHtml,api,Object.fromEntries(di.profiles.map(p=>[p,[...merge(selection.selected)[p],...validation[p]]])));
const missing=heldout.filter(r=>!r.win).map(r=>r.level);
save('report.json',{plan:selection.selected,audit:selection.audit,baseline:base,training,heldout,combined,baselineReport:di.report(base),validationReport:di.report(heldout),report:di.report(combined),missing});
fs.writeFileSync(path.join(dir,'candidate-index.html'),selectedHtml);
console.log(JSON.stringify({selected:Object.keys(selection.selected).length,missing,report:di.report(heldout),note:'Candidate only; review anomalies and geometry before releasing.'},null,2));
