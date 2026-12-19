import {makeRecoveryBundle,inspectRecoveryBundle,rehearseFamilyRestore} from './recovery-bundle.mjs';
import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {createBackup,snapshot,writeData,DATA_KEY,RESCUE_KEY,PREFIX} from './backup.mjs';
import {legacyVoiceChoices,legacyVoiceAudio,inspectLegacy,verifyLegacyReport,legacyKeepsakes,legacyKeepsakeBook,prepareLegacyKeepsakes} from './legacy-stage.mjs';
import {newMedia,addVoiceWithoutReplace,addBookWithoutReplace,mergeLegacyBooks,packMedia,inspectMedia,visibleBooks} from './media.mjs';
import {legacyCodec} from './legacy-codec.mjs';
import {legacyCreationSupport,legacyModelSVG,editableCreation,cleanEditableCreation} from './legacy-render.mjs';
import {GiuliaCraft} from './legacy-craft.mjs';
import '../graphic-library.js';
let n=0;
const check=(condition)=>{assert.ok(condition);n++};
const rejects=async fn=>{await assert.rejects(fn);n++};
const hash=async s=>createHash('sha256').update(s).digest('hex');
const map=new Map([['drawing','historical'],[PREFIX+'name:older',JSON.stringify('Test')],[PREFIX+'data:older',JSON.stringify({completed:7})],[PREFIX+'pin','private']]);
let quota=false;
const storage={getItem:k=>map.get(k)??null,setItem(k,v){if(quota&&k===DATA_KEY)throw Error('quota');map.set(k,v)},removeItem:k=>map.delete(k)};
const b=createBackup(storage,hash);
check(snapshot(storage)['data:older'].completed===7);
writeData(storage,'data:younger',{completed:2});
check(snapshot(storage)['data:older'].completed===7);
check(map.get(PREFIX+'data:older')==='{"completed":7}');
const original=await b.pack();
check(!original.includes('private'));
check(!original.includes('historical'));
check((await b.inspect(original))['data:younger'].completed===2);
await rejects(()=>b.inspect(original.replace('Test','Changed')));
await rejects(()=>b.pack({'pin':'123456'}));
await rejects(()=>b.pack({'data:older':{completed:-1}}));
await rejects(()=>b.pack({'name:older':' '}));
await rejects(()=>b.restore(original,()=>false));
writeData(storage,'data:older',{completed:9});
await b.restore(original,()=>true);
check(snapshot(storage)['data:older'].completed===7);
check(!!b.rescue());
await rejects(()=>b.restore(original,()=>true));
await b.recover(()=>true);
check(snapshot(storage)['data:older'].completed===9);
await rejects(async()=>b.release(()=>false));
b.release(()=>true);
check(b.rescue()===null);
quota=true;
await rejects(()=>b.restore(original,()=>true));
quota=false;
check(snapshot(storage)['data:older'].completed===9);
check(!!map.get(RESCUE_KEY));
check(map.get('drawing')==='historical'&&map.get(PREFIX+'pin')==='private');
b.release(()=>true);const partial=await b.pack({'name:older':'Autre'});await b.restore(partial,()=>true);check(snapshot(storage)['name:older']==='Autre');check(snapshot(storage)['data:older'].completed===9);check(snapshot(storage)['data:younger'].completed===2);await b.recover(()=>true);check(snapshot(storage)['name:older']==='Test');b.release(()=>true);
writeData(storage,'local-coop-checkpoint',null);await b.restore(await b.pack({'name:older':'Autre'}),()=>true);check(Object.hasOwn(snapshot(storage),'local-coop-checkpoint')&&snapshot(storage)['local-coop-checkpoint']===null);b.release(()=>true);
const codec=legacyCodec({GraphicLibrary:globalThis.GraphicLibrary,GiuliaCraft,crypto:webcrypto});
const stores={'private-music':['tracks'],'sea-pack33':['art'],'farm-pack41':['art'],'school-pack52':['art'],'giulia-graphic-library-v1':['packs','assets','staging'],'giulia-atelier-v1':['pictures'],'giulia-voice-v1':['recordings','phrases']};
const state={settings:{childName:'Synthetic',pin:'1234'},dbs:Object.entries(stores).map(([name,names])=>({name,stores:names.map(name=>({name,rows:[]}))}))};
const get=(db,store)=>state.dbs.find(d=>d.name===db).stores.find(s=>s.name===store).rows;
get('private-music','tracks').push([1,{id:1,title:'Example',blob:new Blob(['audio'],{type:'audio/mpeg'})}]);
get('giulia-atelier-v1','pictures').push([1,{type:'craft-v1',mode:'mosaic',values:Array(36).fill('rouge')}],[2,{type:'craft-free-v1',mode:'sand',values:[{color:'rouge',width:12,points:[[3,5]]}]}]);
const raw=await codec.pack(state);
const restored=await codec.inspect(raw);
check(restored.state.settings.childName==='Synthetic');
check(restored.blobs===1);
check(await restored.state.dbs[0].stores[0].rows[0][1].blob.text()==='audio');
check(restored.state.dbs.length===7);
check(restored.state.dbs.find(d=>d.name==='giulia-atelier-v1').stores[0].rows.length===2);
await rejects(()=>codec.inspect(raw.slice(0,raw.size-1)));
await rejects(()=>codec.inspect(new Blob([raw,'extra'])));
await rejects(async()=>codec.inspect(await codec.pack({...state,settings:{...state.settings,unknown:'no'}})));
await rejects(async()=>codec.inspect(await codec.pack({...state,dbs:state.dbs.slice(1)})));
await rejects(async()=>codec.inspect(await codec.pack({...state,dbs:[...state.dbs,state.dbs[0]]})));
check(globalThis.GraphicLibrary.PACKS.length===11);
const phrase='Bonjour test';get('giulia-voice-v1','recordings').push([phrase,{id:phrase,text:phrase,group:'test',blob:new Blob(['voix fictive'],{type:'audio/webm'})}]);const voiceArchive=await codec.pack(state),voiceState=(await codec.inspect(voiceArchive)).state;const entries=legacyVoiceChoices(voiceState);check(entries.length===1&&entries[0].supported);const voice=legacyVoiceAudio(voiceState,phrase);check(await voice.text()==='voix fictive');const copy=addVoiceWithoutReplace(newMedia(),{person:'adult1',key:'welcome',audio:voice});check(copy.voices.length===1);await rejects(async()=>addVoiceWithoutReplace(copy,{person:'adult1',key:'welcome',audio:voice}));check(legacyVoiceChoices(voiceState).length===1);check((await inspectLegacy(voiceArchive)).fingerprint.length===64);await rejects(async()=>legacyVoiceAudio(voiceState,'inconnu'));
get('giulia-atelier-v1','pictures').push([3,'data:image/png;base64,iVBORw0KGgo=']);const memoryArchive=await codec.pack(state),memoryState=(await codec.inspect(memoryArchive)).state,fp=(await inspectLegacy(memoryArchive)).fingerprint,memories=legacyKeepsakes(memoryState);check(memories.length===4);check(memories.filter(v=>v.supported).length===4);check(legacyCreationSupport(memoryState,{type:'craft-v1',mode:'mosaic',values:Array(36).fill('bleu')}));check(!legacyCreationSupport(memoryState,{type:'craft-v1',mode:'collage',values:Array(6).fill('plume')}));const trace={type:'trace-v1',group:3,index:0,step:150};check(legacyCreationSupport(memoryState,trace));check(legacyModelSVG(trace).includes('50 101'));check(!legacyCreationSupport(memoryState,{...trace,step:201}));const coloring={type:'coloring-v1',id:'poisson',values:Array(6).fill('#e43649')};check(legacyCreationSupport(memoryState,coloring));check(legacyModelSVG(coloring).includes('#e43649'));check(!legacyCreationSupport(memoryState,{...coloring,values:['url(https://example.com)']}));const draw=await legacyKeepsakeBook(memoryState,fp,'giulia-atelier-v1',3);check(draw.pages[0].image.type==='image/png');check(draw.audience.length===1&&draw.audience[0]==='younger');const tune=await legacyKeepsakeBook(memoryState,fp,'private-music',1);check(await tune.pages[0].audio.text()==='audio');check((await legacyKeepsakeBook(memoryState,fp,'private-music',1)).id===tune.id);let savedMemories=addBookWithoutReplace(addBookWithoutReplace(newMedia(),draw),tune);check(visibleBooks(savedMemories,'older').length===0);check(visibleBooks(savedMemories,'younger').length===2);await rejects(async()=>addBookWithoutReplace(savedMemories,tune));await rejects(()=>legacyKeepsakeBook(memoryState,fp,'giulia-atelier-v1',1));check((await inspectMedia(await packMedia(savedMemories))).books.length===2);check(legacyKeepsakes(memoryState).length===4);
const originalRecord={type:'craft-v1',mode:'mosaic',values:Array(36).fill('rouge')};const editable=cleanEditableCreation(originalRecord);editable.values[0]='bleu';check(originalRecord.values[0]==='rouge');check(editableCreation(editable));check(!editableCreation({type:'craft-v1',mode:'collage',values:Array(6).fill(null)}));const portable={type:'craft-v1',mode:'collage',values:['plume',null,null,null,null,null],resources:[{pack:'atelier',slot:'plume',type:'image/png',data:'iVBORw0KGgo='}]};check(editableCreation(portable));check(!editableCreation({...portable,resources:[{...portable.resources[0],slot:'inconnu'}]}));check(!editableCreation({...portable,resources:[{...portable.resources[0],type:'image/svg+xml'}]}));check(!editableCreation({...portable,resources:[...portable.resources,...portable.resources]}));const portableBook={...draw,creation:cleanEditableCreation(portable)};check((await inspectMedia(await packMedia(addBookWithoutReplace(newMedia(),portableBook)))).books[0].creation.resources[0].data===portable.resources[0].data);check(!editableCreation({type:'trace-v1',group:3,index:0,step:300}));const editableBook={...draw,creation:editable};const lib=addBookWithoutReplace(newMedia(),editableBook);check((await inspectMedia(await packMedia(lib))).books[0].creation.values[0]==='bleu');await rejects(async()=>addBookWithoutReplace(newMedia(),{...editableBook,audience:['older']}));
const fullReport=await inspectLegacy(memoryArchive);const {fingerprint:oldFingerprint,...oldReport}=fullReport;check(verifyLegacyReport(fullReport,oldReport).fingerprint===oldFingerprint);await rejects(async()=>verifyLegacyReport(fullReport,{...oldReport,rows:oldReport.rows+1}));await rejects(async()=>verifyLegacyReport(fullReport,{...fullReport,fingerprint:'0'.repeat(64)}));check(memories.every(m=>typeof m.source==='string'&&!m.profileArchive));const separate={...memoryState,dbs:[...memoryState.dbs,{name:'giulia-atelier-v1-p-test',stores:[{name:'pictures',rows:[[1,originalRecord]]}]}]};check(legacyKeepsakes(separate).find(m=>m.profileArchive)?.source==='giulia-atelier-v1-p-test');
console.log(n+' tests sauvegarde et compatibilité réussis');

const recoveryParts=[{name:'notre-univers.json',blob:new Blob([await b.pack()])},{name:'notre-univers-medias.json',blob:new Blob([await packMedia(savedMemories)])},{name:'giulia-original.giulia',blob:memoryArchive}];
const recoveryBundle=await makeRecoveryBundle(recoveryParts),unpacked=await inspectRecoveryBundle(recoveryBundle);
check(unpacked.length===3);check((await b.inspect(await unpacked[0].blob.text()))['data:older'].completed===snapshot(storage)['data:older'].completed);check((await inspectMedia(await unpacked[1].blob.text())).books.length===2);check((await inspectLegacy(unpacked[2].blob)).fingerprint===fp);
await rejects(()=>inspectRecoveryBundle(recoveryBundle.slice(0,recoveryBundle.size-1)));await rejects(()=>inspectRecoveryBundle(new Blob([recoveryBundle,'x'])));await rejects(()=>inspectRecoveryBundle(new Blob([recoveryBundle.slice(0,recoveryBundle.size-1),'x'])));await rejects(()=>makeRecoveryBundle([...recoveryParts,recoveryParts[0]]));await rejects(()=>makeRecoveryBundle(recoveryParts.slice(0,1)));await rejects(()=>makeRecoveryBundle([...recoveryParts,{name:'../pin.json',blob:new Blob(['secret'])}]));await rejects(()=>inspectRecoveryBundle(recoveryBundle,()=>false));await rejects(()=>makeRecoveryBundle(recoveryParts,()=>false));console.log('12 contrôles ciblés du dossier de récupération réussis');

const onlyAudioAndRaster={...memoryState,dbs:memoryState.dbs.map(d=>d.name==='giulia-atelier-v1'?{...d,stores:d.stores.map(s=>({...s,rows:s.rows.filter(([k,v])=>typeof v==='string')}))}:d)};
const prepared=await prepareLegacyKeepsakes(onlyAudioAndRaster,fp,[draw.id]);check(prepared.books.length===1&&prepared.books[0].id===tune.id);check(prepared.skipped.existing===1);const mergedMemories=mergeLegacyBooks(addBookWithoutReplace(newMedia(),draw),prepared.books);check(mergedMemories.added===1&&mergedMemories.state.books.length===2);check(mergeLegacyBooks(mergedMemories.state,prepared.books).skipped===1);await rejects(async()=>mergeLegacyBooks(newMedia(),[{...tune,audience:['older']}]));await rejects(()=>prepareLegacyKeepsakes(onlyAudioAndRaster,fp,[],()=>false));const isolated=await prepareLegacyKeepsakes({...onlyAudioAndRaster,dbs:[...onlyAudioAndRaster.dbs,{name:'giulia-atelier-v1-p-test',stores:[{name:'pictures',rows:[[1,originalRecord]]}]}]},fp,[]);check(isolated.skipped.profile===1&&isolated.books.length===2);console.log('7 contrôles ciblés migration groupée sans remplacement réussis');

const liveBefore=JSON.stringify([...map]),rehearsal=await rehearseFamilyRestore(await b.pack({'name:older':'Copie test'}),storage,()=>true);
check(rehearsal.restored===1);check(rehearsal.preserved>0);check(rehearsal.writesToLiveStorage===0);check(JSON.stringify([...map])===liveBefore);await rejects(()=>rehearseFamilyRestore('invalide',storage,()=>true));await rejects(async()=>rehearseFamilyRestore(await b.pack(),storage,()=>false));console.log('6 contrôles ciblés simulation sans écriture réelle réussis');

{
 const {legacyStageDecision}=await import('./legacy-stage.mjs');
 assert.equal(legacyStageDecision(null,fullReport),'add');assert.equal(legacyStageDecision({report:fullReport},fullReport),'same');
 assert.throws(()=>legacyStageDecision({report:fullReport},{...fullReport,fingerprint:'0'.repeat(64)}));
 assert.throws(()=>legacyStageDecision({report:fullReport},{...fullReport,rows:fullReport.rows+1}));
 const {newSchool,record,progress}=await import('./school.mjs');const {writeData}=await import('./backup.mjs');const m=new Map([['drawing','legacy']]);const st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};const bk=createBackup(st,async t=>createHash('sha256').update(t).digest('hex'));
 let school=record(newSchool(),'number',{correct:true,assisted:false,day:'2026-12-16',signature:'q1'});writeData(st,'school:older',school);
 const partial=await bk.pack({'name:older':'Copie'});await bk.restore(partial,()=>true);assert.deepEqual(progress(snapshot(st)['school:older'],'number').questionHistory,['q1']);assert.equal(m.get('drawing'),'legacy');await bk.recover(()=>true);assert.deepEqual(snapshot(st)['school:older'],school);bk.release(()=>true);
 console.log('7 contrôles de sauvegarde adaptative et réimport non destructif de Giulia réussis');
}

{
 const {newSchool,record}=await import('./school.mjs'),{setBookmark}=await import('./bookmarks.mjs'),{newVillage,setAccessory}=await import('./village.mjs');let n=0;
 let marks=setBookmark({},'older','a'.repeat(32),{page:2,favorite:true});marks=setBookmark(marks,'younger','a'.repeat(32),{page:1});
 const full={'name:adult1':'Parent 1','name:adult2':'Parent 2','name:older':'Enfant A','name:younger':'Enfant B','data:older':{completed:8},'data:younger':{completed:3},'school:older':record(newSchool(),'number',{correct:true,assisted:false,day:'2026-12-16',signature:'q1'}),'reading-bookmarks':marks,village:setAccessory(newVillage(),'older','bag','sac-dos',true),games:{}};
 const live=new Map([[DATA_KEY,JSON.stringify(full)],['historic-drawing','ne pas changer'],[PREFIX+'pin','private']]);const st={getItem:k=>live.get(k)??null,setItem:(k,v)=>live.set(k,v),removeItem:k=>live.delete(k)},bk=createBackup(st,hash),initial=JSON.stringify([...live]);
 const text=await bk.pack();assert.ok(!text.includes('private')&&!text.includes('historic-drawing'));n++;assert.deepEqual(await bk.inspect(text),full);n++;const complete=await rehearseFamilyRestore(text,st,()=>true);assert.equal(complete.restored,Object.keys(full).length);n++;assert.equal(complete.writesToLiveStorage,0);n++;const partial=await rehearseFamilyRestore(await bk.pack({'name:older':'Enfant test'}),st,()=>true);assert.equal(partial.preserved,Object.keys(full).length-1);n++;assert.equal(partial.recovered,Object.keys(full).length);n++;assert.equal(JSON.stringify([...live]),initial);n++;assert.notDeepEqual(marks.older,marks.younger);n++;console.log(n+' contrôles de restauration des quatre profils sans écriture historique réussis');
}

{
 const assert=(await import('node:assert/strict')).default;const {createBackup,DATA_KEY,RESCUE_KEY,PREFIX,snapshot}=await import('./backup.mjs');let n=0;
 const m=new Map([[PREFIX+'name:older',JSON.stringify('Avant')],['historical','keep']]);const st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 let mutate=false,lock=false;const digest=async text=>{if(mutate&&text.includes('Avant')){mutate=false;m.set(PREFIX+'name:older',JSON.stringify('Nouveau'));}if(lock&&text.includes('Nouveau')){lock=false;authorized=false}return hash(text)};let authorized=true;const bk=createBackup(st,digest),archive=await bk.pack({'name:older':'Import'});
 mutate=true;await assert.rejects(()=>bk.restore(archive,()=>authorized),/changé/);n++;assert.equal(snapshot(st)['name:older'],'Nouveau');n++;assert.equal(m.has(DATA_KEY),false);n++;assert.equal(m.has(RESCUE_KEY),false);n++;
 lock=true;await assert.rejects(()=>bk.restore(archive,()=>authorized),/verrouillé/);n++;assert.equal(m.has(RESCUE_KEY),false);n++;assert.equal(m.get('historical'),'keep');n++;
 authorized=true;await bk.restore(archive,()=>authorized);assert.equal(snapshot(st)['name:older'],'Import');n++;assert.ok(m.has(RESCUE_KEY));n++;await bk.recover(()=>true);assert.equal(snapshot(st)['name:older'],'Nouveau');n++;
 console.log(n+' contrôles de sauvegarde concurrente et verrouillage en cours de restauration réussis');
}

{
 const {newJuniorCounting,juniorCountingResult}=await import('./core.mjs');let n=0;let state=newJuniorCounting();for(let i=0;i<3;i++)state=juniorCountingResult(state,false);const m=new Map([['drawing','historical']]),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash);const archive=await bk.pack({'junior-counting':state});assert.deepEqual((await bk.inspect(archive))['junior-counting'],state);n++;await bk.restore(archive,()=>true);assert.deepEqual(snapshot(st)['junior-counting'],state);n++;await bk.recover(()=>true);assert.deepEqual(snapshot(st)['junior-counting'],newJuniorCounting());n++;bk.release(()=>true);await bk.restore(archive,()=>true);bk.release(()=>true);await bk.restore(await bk.pack({'name:older':'Copie'}),()=>true);assert.deepEqual(snapshot(st)['junior-counting'],state);n++;assert.equal(m.get('drawing'),'historical');n++;await assert.rejects(()=>bk.pack({'junior-counting':{level:5,successes:0,helped:0}}));n++;console.log(n+' contrôles de sauvegarde et récupération du comptage junior réussis')
}

{
 const {newJuniorCounting,juniorCountingAdvance}=await import('./core.mjs');let n=0;const m=new Map([['drawing','historical']]),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash),old=newJuniorCounting(),next=juniorCountingAdvance(old,true);await bk.restore(await bk.pack({'junior-counting':next}),()=>true);assert.deepEqual(snapshot(st)['junior-counting'],next);n++;await bk.recover(()=>true);assert.deepEqual(snapshot(st)['junior-counting'],old);n++;bk.release(()=>true);await bk.restore(await bk.pack({'junior-counting':next}),()=>true);bk.release(()=>true);await bk.restore(await bk.pack({'name:older':'Copie'}),()=>true);assert.deepEqual(snapshot(st)['junior-counting'],next);n++;assert.equal(m.get('drawing'),'historical');n++;console.log(n+' contrôles de récupération de la position junior réussis');
}

{
 const {newLabProgress,recordLabAttempt}=await import('./discovery-labs.mjs');let p=newLabProgress();p=recordLabAttempt(p,'older','space',0);p=recordLabAttempt(p,'older','space',0);p=recordLabAttempt(p,'younger','body',0);const m=new Map([['drawing','historical']]),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash);const archive=await bk.pack({'discovery-labs':p});assert.deepEqual((await bk.inspect(archive))['discovery-labs'],p);await bk.restore(archive,()=>true);assert.deepEqual(snapshot(st)['discovery-labs'],p);bk.release(()=>true);await bk.restore(await bk.pack({'name:older':'Copie'}),()=>true);assert.deepEqual(snapshot(st)['discovery-labs'],p);assert.equal(m.get('drawing'),'historical');await assert.rejects(()=>bk.pack({'discovery-labs':{...p,adaptive:{older:{space:{level:9,streak:0}}}}}));console.log('5 contrôles de sauvegarde adaptative des ateliers réussis');
}


{
 const {readMapPositions,validateMapPositions}=await import('./backup.mjs'),{STORAGE_KEY}=await import('./immersive-world-contract.mjs');
 const legacy={older:{x:2,y:2},younger:{x:3,y:4},adult1:{x:12,y:5},ignored:{x:2,y:2}},legacyRaw=JSON.stringify(legacy),m=new Map([[STORAGE_KEY,legacyRaw],['drawing','historical']]),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash);
 const before={older:legacy.older,younger:legacy.younger};assert.deepEqual(readMapPositions(st),before);assert.deepEqual(snapshot(st)['map-positions'],before);
 writeData(st,'name:older','Arthur');assert.deepEqual(snapshot(st)['map-positions'],before);assert.equal(m.get(STORAGE_KEY),legacyRaw);
 const now={...before,older:{x:13,y:6},adult2:{x:11,y:6}};
 writeData(st,'map-positions',now);const archive=await bk.pack();assert.deepEqual((await bk.inspect(archive))['map-positions'],now);
 await bk.restore(await bk.pack({'name:older':'Copie'}),()=>true);assert.deepEqual(readMapPositions(st),now);bk.release(()=>true);
 await bk.restore(await bk.pack({'map-positions':before}),()=>true);assert.deepEqual(readMapPositions(st),before);await bk.recover(()=>true);assert.deepEqual(readMapPositions(st),now);bk.release(()=>true);
 await bk.restore(await bk.pack({'map-positions':{}}),()=>true);assert.deepEqual(readMapPositions(st),{});await bk.recover(()=>true);assert.deepEqual(readMapPositions(st),now);
 assert.equal(m.get(STORAGE_KEY),legacyRaw);assert.equal(m.get('drawing'),'historical');
 for(const bad of [{older:{x:12,y:5}},{unknown:{x:2,y:2}},{older:{x:1.5,y:2}},{older:{x:2,y:2,secret:'x'}}])assert.throws(()=>validateMapPositions(bad));
 console.log('16 contrôles de migration non destructive, sauvegarde et récupération des positions de carte réussis');
}

{
 const {readMapPositions,RESCUE_KEY}=await import('./backup.mjs');const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash),map={older:{x:13,y:6}};
 writeData(st,'map-positions',map);st.setItem(RESCUE_KEY,await bk.pack({'name:older':'Ancienne copie'}));await bk.recover(()=>true);assert.deepEqual(readMapPositions(st),map);console.log('Ancien secours sans carte : position actuelle conservée');
}

{
 const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},bk=createBackup(st,hash);
 const illustrated={older:{x:13,y:64},younger:{x:17,y:17}};
 writeData(st,'map-positions',{older:{x:2,y:2}});writeData(st,'illustrated-map-positions',illustrated);
 const archive=await bk.inspect(await bk.pack());
 assert.deepEqual(archive['illustrated-map-positions'],illustrated);assert.deepEqual(archive['map-positions'],{older:{x:2,y:2}});
 await bk.restore(await bk.pack({'illustrated-map-positions':{}}),()=>true);assert.deepEqual(snapshot(st)['illustrated-map-positions'],{});
 await bk.recover(()=>true);assert.deepEqual(snapshot(st)['illustrated-map-positions'],illustrated);
 assert.deepEqual(snapshot(st)['map-positions'],{older:{x:2,y:2}});
 console.log('Illustrated coordinate saves coexist with and preserve the original map; backup and recovery OK.');
}
{
 const {isOwnMapPositionEvent}=await import('./backup.mjs');
 const url='https://example.test/family/immersive-world-preview.html?embedded=1&art=1&profile=older',expected='https://example.test/family/immersive-world-preview.html';
 const before={'last-child':'older','name:older':'Arthur','illustrated-map-positions':{older:{x:13,y:64},younger:{x:17,y:17}}};
 const updated={...before,'illustrated-map-positions':{...before['illustrated-map-positions'],older:{x:17,y:17}}};
 const event=(a,b,extra={})=>({key:DATA_KEY,url,oldValue:JSON.stringify(a),newValue:JSON.stringify(b),...extra});
 assert.ok(isOwnMapPositionEvent(event(before,updated),'older',expected));
 assert.equal(isOwnMapPositionEvent(event(before,{...updated,'name:older':'Autre'}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,{...updated,'data:older':{completed:1}}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,{...updated,'illustrated-map-positions':{older:{x:17,y:17},younger:{x:13,y:64}}}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,updated,{key:PREFIX+'pin'}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,updated,{url:'https://example.test/family/index.html'}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,updated,{url:url.replace('profile=older','profile=younger')}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,updated),'younger',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,updated,{newValue:null}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,{...before,'illustrated-map-positions':{older:{x:13,y:64}}}),'older',expected),false);
 assert.equal(isOwnMapPositionEvent(event(before,{...updated,'illustrated-map-positions':{...updated['illustrated-map-positions'],older:{x:80,y:97}}}),'older',expected),false);
 console.log('Same-profile position-only iframe storage events distinguished from profile, PIN, progress and cross-tab changes.');
}
