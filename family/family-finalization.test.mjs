import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateBookmarks,bookmark,setBookmark,readingPage} from './bookmarks.mjs';
import {createBackup,writeData,writeDataMany,snapshot,DATA_KEY} from './backup.mjs';
import {startAdventure} from './adventures.mjs';
import {newCollection} from './collection.mjs';
import {CARDS} from './collection.mjs';
import {GAMES} from './games.mjs';
import {STORY_PLOTS,originalStory,GENRES} from './media-enrich.mjs';
import {describeBackup} from './backup.mjs';
import {SKILLS,newSchool,configure,record,practiceLevel,freshExercise,questionSignature,levelFor} from './school.mjs';
import {rexAnswer} from './rex.mjs';
import {GUIDED} from './handwriting.mjs';
import {checkpointArcade} from './arcade-ui.mjs';
import {newArcade} from './arcade.mjs';
import {VISITS} from './visits.mjs';
import {ACCESSORIES,FLOORS,setAccessory,setFloor,avatar,OBJECTS,build,newVillage} from './village.mjs';
import {LABS} from './discovery-labs.mjs';
import {ANIMATIONS} from './animation-studio.mjs';
import {ATLAS,atlasQuestion} from './atlas.mjs';
import {auditCatalog} from './graphics-production.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
const c=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8')),audit=auditCatalog(c);check(audit.boundSlots===686);check(audit.boundAssets===649);
for(const card of CARDS)check(!!c.slots['collection.card.'+card.id]);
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
let adaptive=configure(newSchool(),{stage:'CP'},true);const day='2026-12-15';for(let i=0;i<10;i++)adaptive=record(adaptive,'number',{correct:true,assisted:false,day});check(levelFor(adaptive,'number')===1);for(let i=0;i<4;i++)adaptive=record(adaptive,'number',{correct:true,assisted:false,day});check(practiceLevel(adaptive,'number')===2);for(let i=0;i<2;i++)adaptive=record(adaptive,'number',{correct:false,assisted:true,day});check(practiceLevel(adaptive,'number')===0&&levelFor(adaptive,'number')===1);const q0=freshExercise(adaptive,'number',17),q1=freshExercise(adaptive,'number',17,questionSignature(q0));check(questionSignature(q0)!==questionSignature(q1));for(const theme of GENRES){check(STORY_PLOTS[theme].length===2);for(const length of ['short','medium','long']){const opt={hero:'older',companion:'sibling',theme,audience:['older'],length},a=originalStory({...opt,variant:0},'a'.repeat(32)),b=originalStory({...opt,variant:1},'b'.repeat(32));check(a.pages.length==={short:3,medium:5,long:7}[length]);check(a.pages.map(x=>x.text).join(' ')!==b.pages.map(x=>x.text).join(' '));check(new Set(a.pages.map(x=>x.text)).size===a.pages.length)}}throws(()=>originalStory({hero:'older',companion:'dog',theme:'sea',audience:['older'],variant:2}));const preview=describeBackup({'name:older':'Test'},{'name:older':'Avant','data:older':{completed:2}});check(preview.profiles===1&&preview.changed===1&&preview.absent.includes('data:older'));
console.log(n+' tests ciblés associations, marque-pages, Rex et sauvegardes réussis');
