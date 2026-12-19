import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalogIndex,inspectPack,mergePack,DB_NAME,MAX_IMAGE,setGraphicReview,spriteVisibility,groupNewRecords,mergeNewPack} from './family-graphics.mjs';
import {newScience,scienceState,observations} from './science-lab.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};const rejects=async f=>{await assert.rejects(f);n++};
const c=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8')),idx=catalogIndex(c);check(idx.size===649);check(c.packs.length===13);check(c.assets.filter(a=>a.animation).length===41);check(c.packs.every(p=>p.count===c.assets.filter(a=>a.pack===p.id).length));check(c.assets.every(a=>a.status==='planned'));
throws(()=>catalogIndex({...c,assets:[c.assets[0],c.assets[0]]}));throws(()=>catalogIndex({...c,assets:[{...c.assets[0],id:'../x'}]}));throws(()=>catalogIndex({...c,assets:[{...c.assets[0],width:0}]}));throws(()=>catalogIndex({...c,assets:[{...c.assets[0],activities:[]}]}));throws(()=>catalogIndex({...c,assets:[{...c.assets[0],animation:{columns:3,rows:2,frames:7,fps:6}}]}));
const a=c.assets[0],b=c.assets[1],data=new Uint8Array(24).fill(7),digest=createHash('sha256').update(data).digest('hex'),file=new Blob([new Uint8Array(32)]);const enc=new TextEncoder();
const manifest={format:'notre-univers-graphics',schema:1,pack:a.pack,assets:[{id:a.id,file:a.file,sha256:digest}]};
const entry=(path,bytes)=>({path,size:bytes.length,read:async()=>bytes});
const entries=(m=manifest,additional=[])=>async()=>[entry('manifest.json',enc.encode(JSON.stringify(m))),entry(a.file,data),...additional];
const decode=async(bytes,asset)=>{check(asset.id===a.id);return new Blob([bytes],{type:'image/webp'})};
const v=await inspectPack(file,c,{entries:entries(),decode});check(v.records.length===1);check(v.missing.length===54);check(v.records[0].sha256===digest);check(v.pack===a.pack);
const merged=mergePack({pack:a.pack,records:[{id:b.id,sha256:digest,blob:new Blob([data])}]},v);check(merged.records.length===2);check(mergePack(merged,v).records.length===2);
await rejects(()=>inspectPack(file,c,{entries:entries({...manifest,pack:'invalid'}),decode}));await rejects(()=>inspectPack(file,c,{entries:entries({...manifest,assets:[{...manifest.assets[0],sha256:'0'.repeat(64)}]}),decode}));await rejects(()=>inspectPack(file,c,{entries:entries(manifest,[entry('unexpected.webp',data)]),decode}));await rejects(()=>inspectPack(file,c,{entries:entries({...manifest,assets:[{...manifest.assets[0],file:'../x'}]}),decode}));await rejects(()=>inspectPack(file,c,{entries:async()=>[entry(a.file,data)],decode}));
check(DB_NAME==='notre-univers-graphics-v1');
let s=newScience();check(observations(s).water==='solid');s=scienceState(s,{type:'heat',value:0});check(observations(s).water==='transition');s=scienceState(s,{type:'heat',value:20});check(observations(s).water==='liquid');check(scienceState(s,{type:'heat',value:999})===s);check(observations(s).floats);s=scienceState(s,{type:'object',value:'stone'});check(!observations(s).floats);check(!observations(s).lightPasses);s=scienceState(s,{type:'lamp',value:true});check(observations(s).lightPasses);s=scienceState(s,{type:'light',value:'cardboard'});check(!observations(s).lightPasses);
const rec={current:{records:[{id:a.id,sha256:digest}]},previous:null};const reviewed=setGraphicReview(rec,a.id,digest,'approved',true);check(reviewed.reviews[a.id].decision==='approved');check(!rec.reviews);throws(()=>setGraphicReview(rec,a.id,'0'.repeat(64),'approved',true));throws(()=>setGraphicReview(rec,a.id,digest,'approved',false));throws(()=>setGraphicReview(rec,a.id,digest,'unknown',true));check(setGraphicReview(reviewed,a.id,digest,'revise',true).reviews[a.id].decision==='revise');const sheet={width:6,height:4,animation:{columns:3,rows:2,frames:6}},pixels=new Uint8ClampedArray(96);for(let y=0;y<4;y+=2)for(let x=0;x<6;x+=2)pixels[(y*6+x)*4+3]=255;check(spriteVisibility(pixels,sheet));pixels[3]=0;check(!spriteVisibility(pixels,sheet));check(!spriteVisibility(new Uint8ClampedArray(1),sheet));
console.log(n+' tests ciblés catalogue, import graphique et simulations réussis');

const otherDigest='f'.repeat(64),candidate={id:b.id,sha256:digest,blob:new Blob([data])},oldPack={current:{pack:a.pack,records:v.records},previous:null,reviews:{[a.id]:{sha256:digest,decision:'approved'}}};
const groups=groupNewRecords([v,{pack:b.pack,records:[candidate,candidate]}],[{id:b.id,sha256:digest}],c);
check(groups.length===1&&groups[0].records.length===1);check(groups[0].records[0]===candidate);throws(()=>groupNewRecords([v],[{id:b.id,sha256:digest}],c));throws(()=>groupNewRecords([{pack:b.pack,records:[{...candidate,sha256:otherDigest}]}],[{id:b.id,sha256:digest}],c));throws(()=>groupNewRecords([v],[{id:a.id,sha256:digest},{id:a.id,sha256:digest}],c));
const next=mergeNewPack(oldPack,groups[0]);check(next.added===1&&next.state.current.records.length===2);check(next.state.previous===oldPack.current&&next.state.reviews===oldPack.reviews);check(oldPack.current.records.length===1);check(mergeNewPack(next.state,groups[0]).state===next.state);throws(()=>mergeNewPack(next.state,{pack:b.pack,records:[{...candidate,sha256:otherDigest}]}));console.log('10 contrôles ciblés import groupé sans remplacement réussis');

const {reviewCandidates,PRIORITY_GRAPHICS}=await import('./family-graphics-ui.mjs');
check(PRIORITY_GRAPHICS.length===166&&new Set(PRIORITY_GRAPHICS).size===166&&PRIORITY_GRAPHICS.every(id=>idx.has(id)));
check(reviewCandidates(c).length===166);check(reviewCandidates(c,'all').length===649);check(reviewCandidates(c,'animations').length===41);check(reviewCandidates(c,'layers').length===15);check(reviewCandidates(c,'priority','05-mer').length===30);check(reviewCandidates(c,'priority','00-commun').length===0);console.log('7 contrôles de la revue graphique réussis');

const {inspectGraphicsSelection}=await import('./family-graphics.mjs');
check((await inspectGraphicsSelection(file,c,{entries:entries(),decode})).length===1);
const containers=c.packs.map((p,i)=>{const bytes=new Uint8Array(32).fill(i+1);return {p,bytes,entry:entry('Notre_Univers_'+p.id+'_'+p.count+'-ressources.zip',bytes)}});
const globalEntries=async blob=>{if(blob===file)return containers.map(x=>x.entry);const index=(new Uint8Array(await blob.arrayBuffer()))[0]-1;const p=containers[index]?.p;if(!p)throw Error('wrong fixture');const aa=c.assets.filter(x=>x.pack===p.id);const mm={format:'notre-univers-graphics',schema:1,pack:p.id,assets:aa.map(a=>({id:a.id,file:a.file,sha256:digest}))};return [entry('manifest.json',enc.encode(JSON.stringify(mm))),...aa.map(a=>entry(a.file,data))]};
const complete=await inspectGraphicsSelection(file,c,{entries:globalEntries,decode:async bytes=>new Blob([bytes])});check(complete.length===13&&complete.reduce((n,x)=>n+x.records.length,0)===649);
await rejects(()=>inspectGraphicsSelection(file,c,{entries:async()=>containers.slice(1).map(x=>x.entry)}));
await rejects(()=>inspectGraphicsSelection(file,c,{entries:async()=>[...containers.map(x=>x.entry),entry('unrelated.zip',data)]}));
await rejects(()=>inspectGraphicsSelection(file,c,{entries:async blob=>blob===file?containers.map(x=>x.entry):entries()(),decode:async bytes=>new Blob([bytes])}));
await rejects(()=>inspectGraphicsSelection(file,c,{entries:async()=>[...containers.map(x=>x.entry),containers[0].entry]}));
console.log('6 contrôles ciblés du ZIP global réussis');

{
 const {spriteFrameAudit}=await import('./family-graphics.mjs');const a={width:9,height:6,animation:{columns:3,rows:2,frames:6}},d=new Uint8ClampedArray(216);for(let f=0;f<6;f++){const i=((Math.floor(f/3)*3+1)*9+(f%3*3+1))*4;d[i]=f*20;d[i+3]=255}let q=spriteFrameAudit(d,a);assert.equal(q.distinct,6);assert.deepEqual(q.empty,[]);assert.deepEqual(q.edges,[]);d[(4*9+7)*4]=0;d[0]=255;q=spriteFrameAudit(d,a);assert.equal(q.distinct,5);assert.deepEqual(q.duplicates,[[1,6]]);d[(4*9+7)*4+3]=0;assert.deepEqual(spriteFrameAudit(d,a).empty,[6]);d[3]=255;assert.deepEqual(spriteFrameAudit(d,a).edges,[1]);assert.throws(()=>spriteFrameAudit(new Uint8ClampedArray(1),a));console.log('8 contrôles des poses visibles, distinctes et des bords réussis');
}

{
 const {graphicReviewStatus,graphicReviewSummary}=await import('./family-graphics-ui.mjs');const first=c.assets.find(a=>PRIORITY_GRAPHICS.includes(a.id)),second=c.assets.find(a=>a.pack===first.pack&&a.id!==first.id),good='a'.repeat(64),other='b'.repeat(64);const records=[{id:first.id,sha256:good},{id:second.id,sha256:good}];const state={current:{records},reviews:{[first.id]:{sha256:good,decision:'approved'},[second.id]:{sha256:other,decision:'approved'}}};let n=0;
 assert.equal(graphicReviewStatus(first,null),'missing');n++;assert.equal(graphicReviewStatus(first,state),'approved');n++;assert.equal(graphicReviewStatus(second,state),'changed');n++;assert.equal(graphicReviewStatus(first,{current:{records}}),'pending');n++;assert.equal(graphicReviewStatus(first,{...state,reviews:{[first.id]:{sha256:good,decision:'revise'}}}),'revise');n++;
 const report=graphicReviewSummary(c,{[first.pack]:state});assert.equal(report.all.total,649);n++;assert.equal(report.all.missing,647);n++;assert.equal(report.all.approved,1);n++;assert.equal(report.all.changed,1);n++;assert.equal(report.priority.total,166);n++;assert.equal(report.animations.total,41);n++;assert.equal(report.layers.total,15);n++;assert.equal(report.rows.length,649);n++;assert.equal(report.rows.find(x=>x.id===second.id).status,'changed');n++;assert.equal(report.byPack[first.pack].approved,1);n++;console.log(n+' contrôles du suivi des validations graphiques réussis');
}

{
 const {spriteClock,spriteFrame}=await import('./sprite-player.mjs');const a={width:1536,height:1024,animation:{columns:3,rows:2,frames:6,fps:6}};let n=0;
 const once=spriteClock(a,true);assert.equal(once.step(100).elapsed,0);n++;assert.equal(spriteFrame(a,once.step(300).elapsed).i,1);n++;once.pause();assert.equal(once.step(9000).elapsed,200);n++;assert.equal(spriteFrame(a,once.step(9500).elapsed).i,4);n++;assert.equal(once.step(9900).complete,true);n++;assert.equal(spriteFrame(a,once.state().elapsed).i,5);n++;once.pause();assert.equal(once.step(20000).complete,true);n++;assert.equal(spriteFrame(a,once.state().elapsed,true).i,0);n++;
 const loop=spriteClock(a);loop.step(0);assert.equal(loop.step(1200).complete,false);n++;loop.pause();assert.equal(loop.step(8000).elapsed,1200);n++;assert.equal(spriteFrame(a,loop.step(8200).elapsed).i,2);n++;assert.throws(()=>loop.step(-1));n++;console.log(n+' contrôles de pause, reprise et fin des animations réussis');
}

const {ensurePublishedPack}=await import('./family-graphics.mjs');
{
 const pack=c.packs[0].id, assets=c.assets.filter(a=>a.pack===pack),records=assets.map(a=>({id:a.id,sha256:digest,blob:new Blob([data])}));
 const custom={...records[0],sha256:'a'.repeat(64)};let state={current:{pack,records:[custom]}},downloads=0,installs=0;
 const deps={openStore:async()=>({read:async()=>state,close(){},installMany:async groups=>{installs++;state=mergeNewPack(state,groups[0]).state}}),download:async()=>{downloads++;return new Response(file)},inspect:async()=>({pack,records,missing:[]})};
 const first=ensurePublishedPack(pack,c,deps);check(first===ensurePublishedPack(pack,c,deps));await first;
 check(downloads===1&&installs===1);check(state.current.records.length===assets.length);check(state.current.records[0]===custom);
 await ensurePublishedPack(pack,c,{...deps,download:async()=>{throw Error('offline')}});check(downloads===1&&installs===1);
 state={current:{pack,records:[custom]}};await rejects(()=>ensurePublishedPack(pack,c,{...deps,inspect:async()=>({pack,records,missing:['missing']})}));check(state.current.records.length===1);
 console.log('Chargement progressif, conservation locale et absence de téléchargement hors connexion : contrôles réussis');
}

{
 const {downloadAllGraphics}=await import('./family-graphics.mjs');const packs=c.packs.slice(0,2),catalog={packs,assets:c.assets.filter(a=>packs.some(p=>p.id===a.pack))};const states=new Map(),calls=[];let active=true;const openStore=async()=>({read:async p=>states.get(p),close(){}});const ensure=async p=>{calls.push(p);states.set(p,{current:{records:catalog.assets.filter(a=>a.pack===p).map(a=>({id:a.id,blob:new Blob(['x'])}))}});active=false};const first=await downloadAllGraphics(catalog,{openStore,ensure,valid:()=>active});check(first.interrupted&&first.complete===1);active=true;const second=await downloadAllGraphics(catalog,{openStore,ensure:async p=>{await ensure(p);active=true}});check(second.complete===2&&second.installed===catalog.assets.length&&calls.length===2);const offline=await downloadAllGraphics(catalog,{openStore,ensure:async()=>{throw Error('offline')}});check(offline.complete===2&&offline.failures.length===0);states.delete(packs[1].id);const failed=await downloadAllGraphics(catalog,{openStore,ensure:async()=>{throw Error('offline')}});check(failed.complete===1&&failed.failures.length===1);console.log('Full pack download, interruption, resume and offline counts passed');
}


{
 const {spriteDrawGate,spriteFrame}=await import('./sprite-player.mjs');const asset={width:60,height:20,animation:{columns:3,rows:1,frames:3,fps:3}},gate=spriteDrawGate();let draws=0;
 for(let t=0;t<1000;t+=1000/60)if(gate(spriteFrame(asset,t).i))draws++;
 assert.equal(draws,3);assert.equal(gate(2),false);assert.equal(gate(2,true),true);assert.equal(gate(0),true);console.log('4 contrôles d’élimination des poses graphiques redondantes réussis');
}
