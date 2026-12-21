import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateBookmarks,bookmark,setBookmark,readingPage} from './bookmarks.mjs';
import {createBackup,writeData,writeDataMany,snapshot,DATA_KEY} from './backup.mjs';
import {startAdventure} from './adventures.mjs';
import {newCollection} from './collection.mjs';
import {CARDS,WORLDS,WORLD_BACKDROPS} from './collection.mjs';
import {GAMES} from './games.mjs';
import {STORY_PLOTS,originalStory,GENRES} from './media-enrich.mjs';
import {describeBackup} from './backup.mjs';
import {SKILLS,newSchool,configure,record,practiceLevel,freshExercise,questionSignature,levelFor,reviewPlan,validateSchool} from './school.mjs';
import {rexAnswer} from './rex.mjs';
import {GUIDED} from './handwriting.mjs';
import {checkpointArcade,keyboardArcade} from './arcade-ui.mjs';
import {newArcade,arcadeStep} from './arcade.mjs';
import {scienceAnimations,newScience,scienceState} from './science-lab.mjs';
import {VISIT_ANIMATIONS,VISITS,recordVisit,validateVisits,visitQuestion} from './visits.mjs';
import {ACCESSORIES,FLOORS,setAccessory,setFloor,avatar,OBJECTS,build,newVillage} from './village.mjs';
import {LABS} from './discovery-labs.mjs';
import {ANIMATIONS} from './animation-studio.mjs';
import {ATLAS,atlasQuestion} from './atlas.mjs';
import {newMedia,putVoice,selectVoiceWithFallback,ALL_VOICE_KEYS,packMedia,inspectMedia} from './media.mjs';
import {migrationSummary} from './legacy-stage.mjs';
import {auditCatalog} from './graphics-production.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
const c=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8')),audit=auditCatalog(c);check(audit.boundSlots===686);check(audit.boundAssets===649);
for(const card of CARDS)check(!!c.slots['collection.card.'+card.id]);
assert.deepEqual(Object.keys(WORLD_BACKDROPS).sort(),Object.keys(WORLDS).sort());
for(const [world,slot] of Object.entries(WORLD_BACKDROPS)){
 const asset=c.assets.find(a=>a.id===c.slots[slot]);
 assert.equal(asset?.type,'background',world+' must use illustrated scenery');n++;
}
assert.equal(c.slots[WORLD_BACKDROPS.space],'08-espace/observatoire');
assert.equal(c.slots[WORLD_BACKDROPS.body],'09-corps/atelier-corps');
assert.equal(c.slots[WORLD_BACKDROPS.geography],'10-geographie/carte-village');
assert.equal(c.slots['school.skill.space'],'02-ecole/fleche-direction');n+=4;

for(const game of GAMES)check(!!c.slots['games.card.'+game]);
for(const k of Object.keys(SKILLS))check(!!c.slots['school.skill.'+k]);
const id='a'.repeat(32);let b={};check(bookmark(b,'older',id).page===0);b=setBookmark(b,'older',id,{page:7});b=setBookmark(b,'older',id,{favorite:true});check(bookmark(b,'older',id).page===7&&bookmark(b,'older',id).favorite);check(bookmark(b,'younger',id).page===0&&!bookmark(b,'younger',id).favorite);b=setBookmark(b,'younger',id,{page:2});check(readingPage(b,'older',{id,pages:[1,2,3]})===2);check(readingPage(b,'older',{id,pages:[]})===0);throws(()=>setBookmark(b,'adult1',id,{page:3}));throws(()=>setBookmark(b,'older',id,{page:80}));throws(()=>validateBookmarks({older:{bad:{page:0,favorite:false}}}));
const map=new Map([['drawing','legacy']]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
writeData(storage,'reading-bookmarks',b);const backup=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex'));const data=await backup.inspect(await backup.pack());check(data['reading-bookmarks'].older[id].page===7);await backup.restore(await backup.pack({}),()=>true);check(snapshot(storage)['reading-bookmarks'].younger[id].page===2);check(map.get('drawing')==='legacy');
for(const q of ['3 × 4','3 fois 4','combien font 3 x 4 ?'])check(rexAnswer(q).answer.endsWith('12.'));check(rexAnswer('99 fois 99').kind==='adult');
const map2=new Map(),storage2={getItem:k=>map2.get(k)??null,setItem:(k,v)=>map2.set(k,v),removeItem:k=>map2.delete(k)};
const first=startAdventure('dinos');writeDataMany(storage2,{collection:newCollection(),'coop-checkpoint':first});check(snapshot(storage2)['coop-checkpoint'].world==='dinos');check(snapshot(storage2).collection.shared.length===0);const before=map2.get(DATA_KEY);throws(()=>writeDataMany(storage2,{collection:newCollection(),'coop-checkpoint':{...first,revision:99}}));check(map2.get(DATA_KEY)===before);
let calls=0,interfere=false;const concurrent=createBackup(storage2,async t=>{if(interfere&&++calls===2)writeData(storage2,'name:older','Nouvelle valeur');return createHash('sha256').update(t).digest('hex')});const archive=await concurrent.pack();interfere=true;calls=0;await assert.rejects(()=>concurrent.restore(archive,()=>true),/changé/);n++;check(snapshot(storage2)['name:older']==='Nouvelle valeur');check(concurrent.rescue()===null);
for(const l of 'abcdefghijklmnopqrstuvwxyz')check(!!c.slots['trace.letter.'+l]);
for(const id of ['casual','explorer','sailor','mechanic','space'])check(!!c.slots['village.outfit.'+id]);
for(const id of ['dinos','vehicles','sea','animals','space','family','science','travel'])check(!!c.slots['media.theme.'+id]);
for(const l of 'abcdefghijklmnopqrstuvwxyz')check(c.slots['school.choice.upper.'+l]==='02-ecole/majuscule-'+l);
for(let i=0;i<10;i++){check(GUIDED.some(x=>x.label==='Chiffre '+i));check(!!c.slots['trace.number.'+i]);check(!!c.slots['school.choice.digit.'+i])}
for(const k of Object.keys(OBJECTS)){check(!!c.slots['village.object.'+k]);check(build(newVillage(),'house',0,k).house[0]===k)}
for(const k of Object.keys(LABS))check(!!c.slots['lab.heading.'+k]);
for(const key of Object.keys(c.slots).filter(k=>k.startsWith('lab.option.'))){const [, ,id,step,opt]=key.split('.');check(!!LABS[id]?.steps[Number(step)]?.[1][Number(opt)])}
let writes=0;const ar=newArcade('racing');check(!checkpointArcade(ar,()=>writes++,()=>false).ok&&writes===0);check(!checkpointArcade(ar,()=>{throw Error('quota')}).ok);check(checkpointArcade(ar,s=>{assert.equal(s.game,'racing');writes++}).ok&&writes===1);check(!checkpointArcade({...ar,frame:-1},()=>writes++).ok&&writes===1);
check(ATLAS.length===162);check(new Set(ATLAS.map(x=>x.id)).size===ATLAS.length);for(const card of ATLAS){check(c.slots[card.slot]===card.id);for(let seed=0;seed<6;seed++){const q=atlasQuestion(card.id,seed);check(q.options.length===3&&new Set(q.options.map(x=>x.id)).size===3&&q.options[q.answer].id===card.id)}}throws(()=>atlasQuestion('unknown'));throws(()=>atlasQuestion(ATLAS[0].id,-1));
const animationList=Object.values(ANIMATIONS).flat();check(animationList.length===41);check(new Set(animationList.map(a=>a.id)).size===animationList.length);for(const a of animationList){check(c.slots[a.slot]===a.id);check(!!c.assets.find(x=>x.id===a.id)?.animation)}
check(VISITS.length===31);for(const v of VISITS)check(c.slots[v.slot]===v.id&&!!v.answer);let design=newVillage();for(const [kind,options] of Object.entries(ACCESSORIES)){for(const [id] of options){design=setAccessory(design,'older',kind,id,true);check(design.avatars.older.accessories[kind]===id);check(!!c.slots['village.accessory.'+id])}design=setAccessory(design,'older',kind,null,true);check(!design.avatars.older.accessories[kind])}throws(()=>setAccessory(design,'adult1','hair','cheveux-longs',false));throws(()=>setAccessory(design,'older','hair','lunettes',true));for(const [id] of FLOORS){design=setFloor(design,'house',id);check(design.floors.house===id)}design=setAccessory(design,'older','hair','cheveux-longs',true);design=avatar(design,'older','👦','green',true);check(design.avatars.older.accessories.hair==='cheveux-longs');check((await backup.inspect(await backup.pack({village:design}))).village.floors.house==='sol-bois');
let adaptive=configure(newSchool(),{stage:'CP'},true);const day='2026-12-15';for(let i=0;i<10;i++)adaptive=record(adaptive,'number',{correct:true,assisted:false,day});check(levelFor(adaptive,'number')===1);for(let i=0;i<4;i++)adaptive=record(adaptive,'number',{correct:true,assisted:false,day});check(practiceLevel(adaptive,'number')===2);for(let i=0;i<2;i++)adaptive=record(adaptive,'number',{correct:false,assisted:true,day});check(practiceLevel(adaptive,'number')===0&&levelFor(adaptive,'number')===1);const q0=freshExercise(adaptive,'number',17),q1=freshExercise(adaptive,'number',17,questionSignature(q0));check(questionSignature(q0)!==questionSignature(q1));for(const theme of GENRES){check(STORY_PLOTS[theme].length===2);for(const length of ['short','medium','long']){const opt={hero:'older',companion:'sibling',theme,audience:['older'],length},a=originalStory({...opt,variant:0},'a'.repeat(32)),b=originalStory({...opt,variant:1},'b'.repeat(32));check(a.pages.length==={short:3,medium:5,long:7}[length]);check(a.pages.map(x=>x.text).join(' ')!==b.pages.map(x=>x.text).join(' '));check(new Set(a.pages.map(x=>x.text)).size===a.pages.length)}}throws(()=>originalStory({hero:'older',companion:'dog',theme:'sea',audience:['older'],variant:3}));const preview=describeBackup({'name:older':'Test'},{'name:older':'Avant','data:older':{completed:2}});check(preview.profiles===1&&preview.changed===1&&preview.absent.includes('data:older'));
const clip=new Blob(['synthetic'],{type:'audio/webm'}),mathVoice=putVoice(newMedia(),{person:'adult1',key:'math',audio:clip});check(ALL_VOICE_KEYS.length===19);check(selectVoiceWithFallback(mathVoice,'adult1','counting')===clip);check(selectVoiceWithFallback(mathVoice,'adult2','counting')===null);const specificClip=new Blob(['specific'],{type:'audio/webm'}),specificVoice=putVoice(mathVoice,{person:'adult1',key:'addition',audio:specificClip});check(selectVoiceWithFallback(specificVoice,'adult1','addition')===specificClip);check((await inspectMedia(await packMedia(specificVoice))).voices.length===2);for(const q of ['hygiene','saison','decouper'])check(rexAnswer(q).kind==='lesson');const dry=migrationSummary({inventory:[{database:'giulia-atelier-v1-demo',stores:[{records:2}]},{database:'giulia-voice-v1',stores:[{records:3}]},{database:'sea-pack33',stores:[{records:4}]},{database:'other',stores:[{records:1}]}]});check(dry.total===10&&dry.categories.creations===2&&dry.categories.media===3&&dry.categories.graphics===4&&dry.applied===false);throws(()=>migrationSummary({inventory:[{database:'other',stores:[{records:-1}]}]}));
let visits={};for(const v of VISITS){for(let seed=0;seed<3;seed++){const q=visitQuestion(v.id,seed);check(q.options.length===3&&new Set(q.options).size===3&&q.options[q.answer]===v.answer)}visits=recordVisit(visits,'older',v.id);check(visits.older.includes(v.id))}check(visits.older.length===31);visits=recordVisit(visits,'older',VISITS[0].id);check(visits.older.length===31);visits=recordVisit(visits,'younger',VISITS[0].id);check(visits.younger.length===1);throws(()=>recordVisit(visits,'adult1',VISITS[0].id));throws(()=>validateVisits({older:['bad']}));throws(()=>validateVisits({older:[VISITS[0].id,VISITS[0].id]}));const vm=new Map(),vs={getItem:k=>vm.get(k)??null,setItem:(k,v)=>vm.set(k,v),removeItem:k=>vm.delete(k)},vb=createBackup(vs,async t=>createHash('sha256').update(t).digest('hex'));writeData(vs,'visit-progress',visits);await vb.restore(await vb.pack({}),()=>true);check(snapshot(vs)['visit-progress'].older.length===31);await vb.recover(()=>true);check(snapshot(vs)['visit-progress'].younger.length===1);check(keyboardArcade(newArcade('pong'),0,new Set(['w'])).y===176);check(keyboardArcade(newArcade('pong',true),1,new Set(['arrowup']))===null);check(keyboardArcade(newArcade('racing'),0,new Set(['a',' '])).lane===0);check(keyboardArcade(newArcade('racing'),1,new Set(['enter'])).speed===5);
const reviewDay='2026-12-17',review=record(record(newSchool(),'number',{correct:false,assisted:true,day:'2026-12-15'}),'letters',{correct:true,assisted:false,day:'2026-12-15'});check(reviewPlan(review,reviewDay).length===2);check(reviewPlan(review,reviewDay,1)[0]==='number');check(reviewPlan(review,'2026-12-15').length===0);throws(()=>reviewPlan(review,reviewDay,0));const lm=new Map(),ls={getItem:k=>lm.get(k)??null,setItem:(k,v)=>lm.set(k,v),removeItem:k=>lm.delete(k)},lb=createBackup(ls,async t=>createHash('sha256').update(t).digest('hex'));writeDataMany(ls,{'local-coop-checkpoint':startAdventure('animals'),'coop-checkpoint':startAdventure('dinos')});await lb.restore(await lb.pack({}),()=>true);check(snapshot(ls)['local-coop-checkpoint'].world==='animals');check(snapshot(ls)['coop-checkpoint'].world==='dinos');await lb.recover(()=>true);check(snapshot(ls)['local-coop-checkpoint'].world==='animals');
const race={...newArcade('racing'),distance:[79.9,0],lanes:[1,1]};const collision=arcadeStep(race,[{lane:1,speed:1},null]);check(collision.distance[0]<=80.22+1e-8);check(collision.distance[0]>=79.9);check(rexAnswer('dinosaure s').kind==='lesson');
const resumedSeed=123456,firstQuestion=freshExercise(newSchool(),'number',resumedSeed),signature=questionSignature(firstQuestion);const remembered=record(newSchool(),'number',{correct:true,assisted:false,day:'2026-12-15',signature});check(remembered.skills.number.lastQuestion===signature);check(questionSignature(freshExercise(validateSchool(remembered),'number',resumedSeed))!==signature);check(record(remembered,'number',{correct:true,assisted:false,day:'2026-12-16'}).skills.number.lastQuestion===signature);throws(()=>record(newSchool(),'number',{correct:true,assisted:false,day:'2026-12-15',signature:'x'.repeat(8193)}));throws(()=>validateSchool({...remembered,skills:{number:{...remembered.skills.number,lastQuestion:42}}}));writeDataMany(ls,{'school:older':remembered});const schoolArchive=await lb.pack();check((await lb.inspect(schoolArchive))['school:older'].skills.number.lastQuestion===signature);
for(const [id,slot] of Object.entries(VISIT_ANIMATIONS)){check(VISITS.some(v=>v.id===id));check(c.assets.find(a=>a.id===c.slots[slot])?.animation?.frames>1)}check(Object.keys(VISIT_ANIMATIONS).length===15);let sim=newScience();check(scienceAnimations(sim).temperature===null);check(scienceAnimations(sim).water==='animation.07-sciences.liege-flotte');sim=scienceState(sim,{type:'heat',value:0});check(scienceAnimations(sim).temperature==='animation.07-sciences.glace-fond');sim=scienceState(sim,{type:'object',value:'stone'});check(scienceAnimations(sim).water==='animation.07-sciences.pierre-coule');sim=scienceState(sim,{type:'lamp',value:true});check(scienceAnimations(sim).light==='animation.07-sciences.lumiere-traverse');sim=scienceState(sim,{type:'light',value:'cardboard'});check(scienceAnimations(sim).light===null);
let trend=configure(newSchool(),{stage:'CP'},true);for(let i=0;i<10;i++)trend=record(trend,'number',{correct:i<5,assisted:i>=5,day});check(trend.skills.number.recent.length===0);check(trend.skills.number.practiceRecent.length===4);check(validateSchool(trend).skills.number.practiceRecent.join(',')==='0,0,0,0');throws(()=>validateSchool({...trend,skills:{number:{...trend.skills.number,practiceRecent:[3]}}}));
const edgeRace=newArcade('racing');check(keyboardArcade(edgeRace,0,new Set(['d',' ']),new Set(['d'])).lane===2);check(keyboardArcade(edgeRace,0,new Set(['d',' ']),new Set()).lane===1);check(keyboardArcade(edgeRace,0,new Set(['d']),new Set()).speed===0);check(keyboardArcade(edgeRace,0,new Set(),new Set(['a'])).lane===0);
console.log(n+' tests ciblés associations, marque-pages, Rex et sauvegardes réussis');

 // Immersive audit: concrete slot references in the nine affected modules.
 {const modules=['shell','school-ui','tactile-labs','visits','village','media-ui','explorer-journal','arcade-ui','extra-ui'];const prefixes=new Set(['shell.screen.','village.avatar.','games.card.','school.skill.','school.visual.coin','school.choice.upper.','school.choice.digit.','lab.heading.','tactile.scene.','tactile.experiments.part.','village.outfit.','village.accessory.','visit.01-famille.maison-','village.plan.','village.floor.','village.object.','media.theme.','games.board.','games.pawn.','games.chess.','tactile.']);let count=0;for(const mod of modules){const source=await readFile(new URL('./'+mod+'.mjs',import.meta.url),'utf8');for(const key of new Set([...source.matchAll(/['"]((?:school|shell|rex|village|collection|media|animation|arcade|games|visit|lab|tactile|atlas)\.[a-zA-Z0-9_.-]+)['"]/g)].map(m=>m[1]))){if(prefixes.has(key))continue;assert.ok(Object.hasOwn(c.slots,key),mod+' : '+key);count++}}const {TASKS}=await import('./tactile-labs.mjs'),{ROOMS}=await import('./village.mjs');for(const [id,t] of Object.entries(TASKS)){assert.ok(c.slots['lab.heading.'+id]);if(t.kind==='dig'||t.kind==='assemble'||t.kind==='experiment')for(const i of t.parts.keys()){assert.ok(c.slots['tactile.'+id+'.part.'+i]);count++}if(id==='space'||id==='body')for(const i of t.parts.keys()){assert.ok(c.slots['tactile.'+id+'.target.'+i]);count++}}for(const id of Object.keys(ROOMS)){assert.ok(c.slots['visit.01-famille.maison-'+id]);count++}for(const id of ['older','younger','adult1','adult2','dog']){assert.ok(c.slots['village.avatar.'+id]);count++}for(const n of [1,2,5]){assert.ok(c.slots['school.visual.coin'+n]);count++}assert.equal(c.slots['tactile.mechanic.target.1'],'04-vehicules/emplacement-roue');console.log(count+' références graphiques fixes et dynamiques contrôlées (audit immersif)')}

{const {hasReadingBookmark,setBookmark}=await import('./bookmarks.mjs');const assert=(await import('node:assert/strict')).default;let n=0;const book={id:'a'.repeat(32),pages:[1,2,3,4]};let b={};assert.equal(hasReadingBookmark(b,'older',book),false);n++;b=setBookmark(b,'older',book.id,{page:1});assert.equal(hasReadingBookmark(b,'older',book),true);n++;assert.equal(hasReadingBookmark(b,'younger',book),false);n++;b=setBookmark(b,'older',book.id,{page:3});assert.equal(hasReadingBookmark(b,'older',book),true);n++;assert.equal(hasReadingBookmark(b,'older',{...book,pages:[1]}),false);n++;assert.equal(hasReadingBookmark(b,'older',{...book,pages:[]}),false);n++;console.log(n+' contrôles de reprise des histoires par profil réussis')}

{
 const {CANDIDATE,DEVICE_CHECKS,candidateReport}=await import('./candidate.mjs');let n=0;const report=candidateReport('tablet',{},true);assert.equal(CANDIDATE,'1.0.0-rc-prep.37');n++;assert.equal(report.pending,14);n++;assert.equal(report.passed,0);n++;assert.equal(report.publicationAuthorized,false);n++;assert.equal(new Set(DEVICE_CHECKS.map(x=>x[0])).size,14);n++;const partial=candidateReport('phone',{profiles:'pass',coop:'fail'},true);assert.equal(partial.passed,1);n++;assert.equal(partial.failed,1);n++;assert.equal(partial.pending,12);n++;assert.equal(partial.allMarked,false);n++;const full=candidateReport('two-devices',Object.fromEntries(DEVICE_CHECKS.map(([id])=>[id,'pass'])),true);assert.equal(full.allMarked,true);n++;assert.equal(full.publicationAuthorized,false);n++;assert.throws(()=>candidateReport('phone',{},false));n++;assert.throws(()=>candidateReport('unknown',{},true));n++;assert.throws(()=>candidateReport('phone',{unknown:'pass'},true));n++;assert.throws(()=>candidateReport('phone',{profiles:'yes'},true));n++;console.log(n+' contrôles du registre de recette candidate réussis');
}

{
 const {candidateConfig,candidateLaunch}=await import('./candidate-isolation.mjs');const version='1.0.0-rc-prep.13',target='https://recette.example',live='https://live.example';let n=0;const cfg=candidateConfig(target,live,version);assert.equal(cfg.origin,target);n++;assert.equal(cfg.production,live);n++;assert.deepEqual(candidateLaunch(cfg,new URL(target+'/family/index.html')),cfg);n++;assert.deepEqual(candidateLaunch(cfg,new URL(target+'/family/')),cfg);n++;for(const x of [live,live+':8443',live+'/test','http://recette.example','https://user@recette.example','https://recette.example/?a=b']){assert.throws(()=>candidateConfig(x,live,version));n++}for(const x of [live+'/family/index.html',target+'/index.html',target+'/family/index.html?test=1',target+'/family/index.html#test']){assert.throws(()=>candidateLaunch(cfg,new URL(x)));n++}assert.throws(()=>candidateLaunch({...cfg,scope:'/'},new URL(target+'/family/')));n++;assert.throws(()=>candidateConfig(target,live,'stable'));n++;console.log(n+' contrôles d’isolation de la candidate réussis');
}

{
 const {candidateReport,readCandidateReport,consolidateCandidate,DEVICE_CHECKS}=await import('./candidate.mjs');let n=0;const good=Object.fromEntries(DEVICE_CHECKS.map(([id])=>[id,'pass']));const make=(id,states=good)=>JSON.stringify(candidateReport(id,states,true));
 const a=make('phone'),b=make('tablet'),z=make('two-devices');assert.equal(readCandidateReport(a,true).passed,14);n++;
 assert.equal(consolidateCandidate([a,b],true).pending,14);n++;assert.deepEqual(consolidateCandidate([a,b],true).missing,['two-devices']);n++;
 const all=consolidateCandidate([a,b,z],true);assert.equal(all.allMarked,true);n++;assert.equal(all.publicationAuthorized,false);n++;
 assert.equal(consolidateCandidate([a,b,make('two-devices',{coop:'fail'})],true).failed,1);n++;assert.throws(()=>consolidateCandidate([a,a],true));n++;assert.throws(()=>consolidateCandidate([a],false));n++;
 const raw=JSON.parse(a);raw.passed=999;assert.equal(readCandidateReport(JSON.stringify(raw),true).passed,14);n++;raw.candidate='old';assert.throws(()=>readCandidateReport(JSON.stringify(raw),true));n++;
 const dup=JSON.parse(a);dup.checks[1]=dup.checks[0];assert.throws(()=>readCandidateReport(JSON.stringify(dup),true));n++;assert.throws(()=>readCandidateReport(a,false));n++;
 console.log(n+' contrôles de consolidation des recettes par appareil réussis');
}
{
 const {mkdtemp,readFile,rm,access,readdir}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{execFileSync}=await import('node:child_process');const tmp=await mkdtemp(join(tmpdir(),'nu-candidate-build-'));let n=0;try{
 const out=join(tmp,'delivery'),args=['family/build-isolated-candidate.mjs','https://recette.example','https://live.example',out,'https://live.example/giulia/index.html'];
 execFileSync(process.execPath,args,{stdio:'pipe'});const html=await readFile(join(out,'family/index.html'),'utf8'),sw=await readFile(join(out,'family/sw.js'),'utf8'),shell=await readFile(join(out,'family/shell.mjs'),'utf8'),manifest=JSON.parse(await readFile(join(out,'family/manifest.webmanifest'),'utf8'));
 assert.ok(html.includes('candidate-bootstrap.mjs')&&!html.includes('src="./shell.mjs"'));n++;assert.ok(sw.includes('scope.origin!=="https://recette.example"')&&sw.includes('candidate-config.mjs'));n++;assert.ok(shell.includes('https://live.example/giulia/index.html'));n++;assert.ok(shell.indexOf('candidateLaunch(config,location);')<shell.indexOf('createGameStore(localStorage)')&&shell.includes("from './candidate-config.mjs'"));n++;
 assert.equal(manifest.id,'/family/recette-notre-univers');n++;assert.deepEqual((await readdir(out)).sort(),['DELIVERY-SHA256.json','RECETTE.txt','family','graphic-library.js','icon.svg']);n++;
 assert.ok((await readdir(join(out,'family'))).every(p=>!p.includes('.test.')&&!p.endsWith('.zip')&&!p.endsWith('.giulia')));n++;
 await assert.rejects(()=>access(join(out,'index.html')));n++;assert.throws(()=>execFileSync(process.execPath,args,{stdio:'pipe'}));n++;assert.equal(await readFile(join(out,'family/index.html'),'utf8'),html);n++;
 assert.throws(()=>execFileSync(process.execPath,['family/build-isolated-candidate.mjs','https://live.example','https://live.example',join(tmp,'bad'),'https://live.example/'],{stdio:'pipe'}));n++;
 await assert.rejects(()=>access(join(tmp,'bad')));n++;
 console.log(n+' contrôles du dossier local isolé réellement construit réussis');
 }finally{await rm(tmp,{recursive:true,force:true})}
}

{
 const {mkdtemp,writeFile,rm,unlink}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{writeDeliveryInventory,verifyDeliveryInventory}=await import('./delivery-integrity.mjs');const dir=await mkdtemp(join(tmpdir(),'nu-integrity-'));let n=0;try{await writeFile(join(dir,'a.txt'),'alpha');await writeFile(join(dir,'b.txt'),'beta');const m=await writeDeliveryInventory(dir,'1.0.0-rc-prep.13');assert.equal(m.files.length,2);n++;assert.equal(m.files[0].sha256.length,64);n++;assert.deepEqual(await verifyDeliveryInventory(dir),m);n++;await assert.rejects(()=>writeDeliveryInventory(dir,'1.0.0-rc-prep.13'));n++;await writeFile(join(dir,'a.txt'),'changed');await assert.rejects(()=>verifyDeliveryInventory(dir));n++;await writeFile(join(dir,'a.txt'),'alpha');await writeFile(join(dir,'extra.txt'),'extra');await assert.rejects(()=>verifyDeliveryInventory(dir));n++;await unlink(join(dir,'extra.txt'));assert.deepEqual(await verifyDeliveryInventory(dir),m);n++;await unlink(join(dir,'b.txt'));await assert.rejects(()=>verifyDeliveryInventory(dir));n++;console.log(n+' contrôles d’intégrité de livraison réussis')}finally{await rm(dir,{recursive:true,force:true})}
}

{
 const {runInNewContext}=await import('node:vm');const code=await readFile(new URL('./sw.js',import.meta.url),'utf8'),origin='https://recette.example',scope=origin+'/family/';let n=0;
 const handlers={},written=[],deleted=[];let bad=null;const mime=u=>u.endsWith('.html')?'text/html':u.endsWith('.json')?'application/json':u.endsWith('.webmanifest')?'application/manifest+json':u.endsWith('.png')?'image/png':u.endsWith('.jpg')?'image/jpeg':u.endsWith('.mp3')?'audio/mpeg':u.endsWith('.svg')?'image/svg+xml':'text/javascript';
 const response=(u,override={})=>({status:200,redirected:false,url:u,headers:{get:()=>mime(u)},...override});
 const context={URL,Request,self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn},fetch:async req=>bad&&req.url.endsWith('/shell.mjs')?response(req.url,bad):response(req.url),caches:{open:async()=>({put:async(req)=>written.push(req.url)}),delete:async key=>deleted.push(key)}};
 runInNewContext(code,context);const valid=context.validShellResponse,u=scope+'shell.mjs';
 assert.equal(valid(u,response(u)),true);n++;assert.equal(valid(u,response(u,{headers:{get:()=> 'text/html'}})),false);n++;assert.equal(valid(u,response(u,{redirected:true})),false);n++;assert.equal(valid(u,response(u,{status:206})),false);n++;assert.equal(valid(u,response(u,{url:origin+'/login'})),false);n++;assert.equal(valid(scope+'graphics-inventory.json',response(scope+'graphics-inventory.json')),true);n++;
 let p;handlers.install({waitUntil:x=>p=x});await p;assert.ok(written.length>50);n++;assert.equal(deleted.length,0);n++;
 bad={headers:{get:()=> 'text/html'}};handlers.install({waitUntil:x=>p=x});await assert.rejects(p);n++;assert.deepEqual(deleted,['notre-univers-family-offline-1.0.0-rc-prep.37-fishing.1']);n++;
 console.log(n+' contrôles de protection du cache contre les pages de connexion réussis');
}

{
 const {storagePreflight,inspectDeviceStorage,GRAPHICS_HEADROOM,GRAPHICS_V3_BYTES}=await import('./candidate.mjs');let n=0;const good={secure:true,controlled:true,estimate:{quota:GRAPHICS_HEADROOM+100,usage:100},persisted:true};
 assert.equal(storagePreflight(good).readyToTry,true);n++;assert.equal(storagePreflight(good).available,GRAPHICS_HEADROOM);n++;assert.equal(storagePreflight({...good,secure:false}).readyToTry,false);n++;assert.equal(storagePreflight({...good,controlled:false}).readyToTry,false);n++;assert.equal(storagePreflight({...good,estimate:{quota:GRAPHICS_V3_BYTES,usage:0}}).storage,'low');n++;assert.equal(storagePreflight({...good,estimate:{quota:1,usage:2}}).available,0);n++;assert.equal(storagePreflight({...good,estimate:null}).storage,'unknown');n++;assert.equal(storagePreflight({...good,estimate:{quota:Infinity,usage:0}}).available,null);n++;assert.equal(storagePreflight(good).publicationAuthorized,false);n++;
 let mutations=0;const mock={estimate:async()=>good.estimate,persisted:async()=>false,persist:async()=>{mutations++;return true}};const report=await inspectDeviceStorage({storage:mock,secure:true,controlled:true});assert.equal(report.readyToTry,true);n++;assert.equal(report.persisted,false);n++;assert.equal(mutations,0);n++;
 const refused=await inspectDeviceStorage({storage:{estimate:async()=>{throw Error('refus')},persisted:async()=>{throw Error('refus')}},secure:true,controlled:true});assert.equal(refused.storage,'unknown');n++;assert.equal(refused.persisted,null);n++;console.log(n+' contrôles du diagnostic de stockage sans modification réussis');
}


{const {scienceObservationIds}=await import('./science-lab.mjs');let s=newScience();const observed=new Set();for(const a of [{type:'heat',value:0},{type:'heat',value:20},{type:'object',value:'cork'},{type:'object',value:'stone'},{type:'light',value:'cardboard'},{type:'lamp',value:true},{type:'light',value:'glass'}]){const next=scienceState(s,a);for(const n of scienceObservationIds(s,next,a))observed.add(n);s=next}assert.deepEqual([...observed].sort(),[0,1,2,3,4,5]);assert.deepEqual(scienceObservationIds(s,s,{type:'hypothesis'}),[]);const off=newScience(),card=scienceState(off,{type:'light',value:'cardboard'});assert.deepEqual(scienceObservationIds(off,card,{type:'light'}),[]);console.log('Three science manipulation-only observation assertions passed.')}

// RC17 -> RC37: legacy map migration must not mutate the existing snapshot on read.
{
 const old={'name:older':'Arthur','name:younger':'Giulia','name:adult1':'Papa','name:adult2':'Maman','data:older':{completed:7},'data:younger':{completed:3}};
 const raw=JSON.stringify(old),legacy=JSON.stringify({older:{x:2,y:2},younger:{x:2,y:1}});
 const m=new Map([[DATA_KEY,raw],['notre-univers-immersive-preview-v1',legacy],['drawing','legacy-giulia']]);
 const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const migrated=snapshot(s);check(migrated['map-positions'].older.x===2);check(m.get(DATA_KEY)===raw);check(m.get('notre-univers-immersive-preview-v1')===legacy);
 writeData(s,'name:older','Arthur');for(const [k,v] of Object.entries(old))check(JSON.stringify(snapshot(s)[k])===JSON.stringify(v));
 const bk=createBackup(s,async t=>createHash('sha256').update(t).digest('hex'));const payload=JSON.stringify(old);await bk.restore(JSON.stringify({format:'notre-univers-family',schema:1,payload,sha256:createHash('sha256').update(payload).digest('hex')}),()=>true);
 check(snapshot(s)['map-positions'].older.x===2);check(m.get('drawing')==='legacy-giulia');check(m.get('notre-univers-immersive-preview-v1')===legacy);
}


// Fishing progress is part of the existing collection and backup; old snapshots still validate.
{
 const {newFishingProgress,checkpointFishing,newFishingTrip}=await import('./fishing-trip.mjs');
 const {validateCollection}=await import('./collection.mjs');
 const prior={schema:1,solo:['dog'],shared:['tri']};
 assert.deepEqual(validateCollection(prior),prior);
 const fishing=checkpointFishing(newFishingProgress(),{...newFishingTrip(),stage:'sonar',errors:1});
 const next=validateCollection({...prior,fishing});
 writeData(storage,'collection',next);
 assert.deepEqual((await backup.inspect(await backup.pack())).collection,next);
 assert.deepEqual(snapshot(storage).collection.solo,['dog']);
 assert.throws(()=>validateCollection({...prior,fishing:{...fishing,level:99}}));
 console.log('Fishing checkpoint and previous collection backup safely validated');
}

await import("./fishing-trip.test.mjs");
