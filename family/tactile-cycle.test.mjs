import {brushSegment,FOSSIL_POSITIONS} from './sand-dig.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {TASKS,newTask,actTask,taskDone} from './tactile-labs.mjs';
import {validateLabProgress,finishLab} from './discovery-labs.mjs';
import {SKILLS,newSchool,record,progress,exerciseFor,configure,levelFor} from './school.mjs';
import {CYCLE_SKILLS} from './cycle-content.mjs';
import {newVillage,avatar,validateVillage} from './village.mjs';
import {createBackup,writeData,snapshot} from './backup.mjs';
import {createHash} from 'node:crypto';
import {rexAnswer} from './rex.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
for(const [id,t] of Object.entries(TASKS)){let s=newTask(id);check(!taskDone(s));check(actTask(s,{type:'place',part:0,slot:1})===s);if(t.kind==='dig'){check(actTask(s,{type:'place',part:0,slot:0})===s);for(const index of t.buried){s=actTask(s,{type:'dig',index});check(s.dug.includes(index))}check(actTask(s,{type:'dig',index:t.buried[0]})===s)}
 if(['dig','assemble'].includes(t.kind))for(let i=0;i<t.parts.length;i++){s=actTask(s,{type:'place',part:i,slot:i});check(s.placed.includes(i))}
 if(t.kind==='route'){
  check(actTask(s,{type:'walk',index:s.maze.goal})===s);
  const seen=new Set(),queue=[s];
  while(queue.length){
   s=queue.shift();
   if(taskDone(s))break;
   if(seen.has(s.maze.position))continue;
   seen.add(s.maze.position);
   for(const direction of Object.keys(s.maze.cells[s.maze.position]))queue.push(actTask(s,{type:'walk',direction}));
  }
  check(s.maze.moves===6);
 }
 if(t.kind==='experiment')for(let index=0;index<6;index++){s=actTask(s,{type:'observe',index});check(s.observed.includes(index))}
 check(taskDone(s));check(actTask(s,{type:'observe',index:0})===s)}
let p={schema:1,done:[],tactile:['fossils']};check(finishLab(p,'fossils',3).tactile[0]==='fossils');throws(()=>validateLabProgress({...p,tactile:['bad']}));throws(()=>newTask('bad'));
check(Object.keys(SKILLS).length===30);
for(const k of Object.keys(CYCLE_SKILLS))for(let level=0;level<6;level++){const e=exerciseFor(k,level,42);check(e.options.length===3&&new Set(e.options).size===3&&e.options.includes(e.answer));check(e.lesson.length>10);for(let seed=0;seed<64;seed++){const x=exerciseFor(k,level,Math.imul(seed+1,2654435761)>>>0);assert.ok(x.options.includes(x.answer)&&new Set(x.options).size===3,k)}}
check(exerciseFor('english',0).listenLang==='en');check(exerciseFor('measures',0).visual.kind==='measure');check(exerciseFor('multiplication',0).visual.kind==='groups');
let school=newSchool();for(let i=0;i<30;i++)school=record(school,'english',{correct:true,assisted:false,day:'2026-12-15'});check(levelFor(school,'english')===2);check(progress(school,'grammar').total===0);school=configure(school,{stage:'CE2'},true);for(let i=0;i<30;i++)school=record(school,'english',{correct:true,assisted:false,day:'2026-12-15'});check(levelFor(school,'english')===5);
let village=avatar(newVillage(),'older','🦖','green',true,'explorer');check(village.avatars.older.outfit==='explorer');village=avatar(village,'older','👦','blue',true);check(village.avatars.older.outfit==='explorer');throws(()=>avatar(village,'older','👦','blue',true,'invalid'));check(validateVillage({schema:1,village:{},house:{},avatars:{older:{icon:'👦',color:'blue'}}}).avatars.older.color==='blue');
for(const q of ['anglais','longueur','multiplication'])check(rexAnswer(q).kind==='lesson');
const map=new Map([['drawing','legacy']]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};writeData(storage,'village',village);writeData(storage,'discovery-labs',p);writeData(storage,'school:older',school);const backup=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex'));const data=await backup.inspect(await backup.pack());check(data.village.avatars.older.outfit==='explorer');check(data['discovery-labs'].tactile[0]==='fossils');check(data['school:older'].skills.english.level===5);await backup.restore(await backup.pack({}),()=>true);check(snapshot(storage)['discovery-labs'].tactile[0]==='fossils');check(map.get('drawing')==='legacy');
const inv=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8'));check(inv.assets.length>=329);check(new Set(inv.assets.map(a=>a.id)).size===inv.assets.length);check(new Set(inv.assets.map(a=>a.pack)).size===13);check(inv.assets.every(a=>a.status==='planned'&&a.file.endsWith('.webp')));check(inv.assets.every(a=>a.type==='background'?a.width===1600&&a.height===900&&!a.alpha:a.type==='sprite'?a.width===1536&&a.height===1024&&a.alpha:a.width===512&&a.height===512&&a.alpha));
console.log(n+' tests ciblés manipulations, cycle scolaire, avatars et inventaire réussis');

const stamps=[];brushSegment({x:0,y:0},{x:100,y:0},(x,y)=>stamps.push([x,y]));check(stamps[0][0]===0&&stamps.at(-1)[0]===100);check(stamps.slice(1).every((p,i)=>p[0]-stamps[i][0]<=12));check(FOSSIL_POSITIONS.length===TASKS.fossils.parts.length);console.log('3 contrôles supplémentaires du pinceau continu réussis');
