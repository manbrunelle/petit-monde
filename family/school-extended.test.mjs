import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {SKILLS,newSchool,record,progress,dueSkills,nextSkill,addDays,exerciseFor,validateSchool} from './school.mjs';
import {EXTENDED,ADVENTURES} from './school-content.mjs';
import {GUIDED as ALL_GUIDED} from './handwriting.mjs';
const GUIDED=ALL_GUIDED.slice(0,13);
import {createBackup,snapshot,writeData} from './backup.mjs';
import {legacyBot} from './solo.mjs';
import {createSession,advance} from './game-session.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
check(Object.keys(SKILLS).length>=25);check(Object.keys(EXTENDED).length===16);check(ADVENTURES.length===5);
for(const k of Object.keys(EXTENDED))for(let level=0;level<6;level++){
 const e=exerciseFor(k,level,42);check(e.options.length===3&&new Set(e.options).size===3&&e.options.includes(e.answer));check(e.prompt.length>0&&e.lesson.length>0&&e.steps.length>0);
 for(let seed=0;seed<64;seed++){const x=exerciseFor(k,level,Math.imul(seed+1,2654435761)>>>0);assert.ok(x.options.includes(x.answer)&&new Set(x.options).size===3,k)}
 check(JSON.stringify(e)===JSON.stringify(exerciseFor(k,level,42)));
}
for(const k of ['tens','problems','money','time']){const e=exerciseFor(k,0,42);check(!!e.visual)}
check(exerciseFor('dictation',0,42).listen!==null);
check(addDays('2026-12-31',1)==='2027-01-01');check(addDays('2028-02-28',1)==='2028-02-29');throws(()=>addDays('2026-02-30',1));
let s=newSchool(),d='2026-12-15';s=record(s,'tens',{correct:true,assisted:false,day:d});
check(progress(s,'tens').due==='2026-12-16');check(progress(s,'tens').interval===1);check(!dueSkills(s,d).includes('tens'));
s=record(s,'tens',{correct:true,assisted:false,day:d});check(progress(s,'tens').due==='2026-12-16');
check(dueSkills(s,'2026-12-16').includes('tens'));check(nextSkill(s,'2026-12-16')==='tens');
s=record(s,'tens',{correct:true,assisted:false,day:'2026-12-16'});check(progress(s,'tens').interval===2);check(progress(s,'tens').due==='2026-12-18');
s=record(s,'tens',{correct:true,assisted:false,day:'2026-12-18'});check(progress(s,'tens').interval===4);check(progress(s,'tens').due==='2026-12-22');
s=record(s,'tens',{correct:true,assisted:true,day:'2026-12-22'});check(progress(s,'tens').interval===1);check(progress(s,'tens').due==='2026-12-23');
check(progress(s,'phonemes').total===0);check(progress(s,'tens').autonomous===4);
for(let i=0;i<10;i++)s=record(s,'phonemes',{correct:true,assisted:false,day:d});check(progress(s,'phonemes').level===1);check(progress(s,'tens').level===0);
const previous=newSchool();previous.skills.number={level:1,total:10,correct:10,helped:0,autonomous:10,recent:[],last:d};check(validateSchool(previous).skills.number.level===1);
throws(()=>validateSchool({...s,skills:{tens:{...s.skills.tens,interval:31}}}));
check(GUIDED.length===13);for(const g of GUIDED)check(g.strokes.every(st=>st.length>=2&&st.every(([x,y])=>x>=0&&x<=300&&y>=0&&y<=160)));
const map=new Map([['drawing','historical']]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
writeData(storage,'school:older',s);const b=createBackup(storage,async t=>createHash('sha256').update(t).digest('hex')),archive=await b.pack();check((await b.inspect(archive))['school:older'].skills.tens.due==='2026-12-23');await b.restore(await b.pack({}),()=>true);check(snapshot(storage)['school:older'].skills.phonemes.level===1);check(map.get('drawing')==='historical');
let m=createSession('memory',{deck:[0,1,2,0,1,2],players:2,solo:true,junior:true});
for(let i=0;i<100&&!m.state.finished;i++){const st=m.state;const a=st.turn===1?legacyBot('memory',st,m.actions,true):st.open.length===2?{type:'close',player:0}:{type:'flip',index:st.deck.findIndex((_,j)=>!st.matched.includes(j)&&!st.open.includes(j)),player:0};assert.ok(a);const next=advance(m,a);assert.notEqual(next,m);m=next}
check(m.state.finished);
console.log(n+' tests compétences étendues, révisions et Memory réussis');

// Journal rewards are derived, not persisted or randomly granted.
{const {explorerJournal}=await import('./explorer-journal.mjs'),{newCollection,earn}=await import('./collection.mjs'),{newLabProgress}=await import('./discovery-labs.mjs');const day='2026-12-16';let s=newSchool(),cards=newCollection(),labs=newLabProgress();const get=()=>explorerJournal(s,day,cards,labs);assert.ok(get().badges.every(b=>!b.earned));assert.equal(get().tip.target,'school');s=record(s,'number',{correct:true,assisted:true,day});assert.equal(get().autonomous,0);assert.equal(get().badges.find(b=>b.id==='first').earned,true);for(let i=0;i<5;i++)s=record(s,'number',{correct:true,assisted:false,day});assert.equal(get().badges.find(b=>b.id==='autonomy').earned,true);for(const id of ['tri','fossil','diplo','fire','train'])cards=earn(cards,id);cards=earn(cards,'tri');assert.equal(get().personal,5);assert.equal(get().badges.find(b=>b.id==='collector').earned,true);labs={...labs,tactile:['fossils','mechanic','body']};assert.equal(get().badges.find(b=>b.id==='builder').earned,true);const before=JSON.stringify([s,cards,labs]);get();assert.equal(JSON.stringify([s,cards,labs]),before);console.log('9 contrôles carnet et badges réels réussis')}

{
 const {configure,freshExercise,questionSignature,validateSchool,progress}=await import('./school.mjs');let s=configure(newSchool(),{stage:'CP'},true),n=0;const day='2026-12-16';const k='number';
 for(let i=0;i<8;i++){const e=freshExercise(s,k,17),sig=questionSignature(e);if(i){assert.notEqual(sig,progress(s,k).lastQuestion);n++}s=record(s,k,{correct:true,assisted:false,day,signature:sig});assert.ok(progress(s,k).questionHistory.length<=4);n++}
 const p=progress(s,k);assert.equal(new Set(p.questionHistory).size,p.questionHistory.length);n++;assert.deepEqual(validateSchool(s),s);n++;assert.throws(()=>validateSchool({...s,skills:{...s.skills,[k]:{...p,questionHistory:['a','a']}}}));n++;const next=record(s,'letters',{correct:false,assisted:true,day,signature:'letters-test'});assert.deepEqual(progress(next,k),p);n++;assert.equal(progress(next,'letters').questionHistory[0],'letters-test');n++;console.log(n+' contrôles de mémoire adaptative des exercices réussis');
}

{
 const {personalizedPlan,configure,DAILY_SKILLS}=await import('./school.mjs');let n=0;const day='2026-12-16';
 for(const stage of ['GS','CP','CE1','CE2']){const state=configure(newSchool(),{stage},true),before=JSON.stringify(state),p=personalizedPlan(state,day);assert.equal(p.length,3);n++;assert.equal(new Set(p).size,3);n++;assert.ok(p.every(k=>DAILY_SKILLS[stage].includes(k)));n++;assert.ok(new Set(p.map(k=>SKILLS[k].area)).size>=2);n++;assert.equal(JSON.stringify(state),before);n++}
 let state=configure(newSchool(),{stage:'CP'},true);state=record(state,'tens',{correct:false,assisted:true,day:'2026-12-14'});assert.equal(personalizedPlan(state,day)[0],'tens');n++;assert.equal(personalizedPlan(state,day,1).length,1);n++;assert.throws(()=>personalizedPlan(state,day,0));n++;assert.throws(()=>personalizedPlan(state,'2026-02-30'));n++;assert.equal(state.daily.done,0);n++;console.log(n+' contrôles des séances personnalisées par niveau scolaire réussis');
}

{
 const {personalizedPlan,configure,DAILY_SKILLS}=await import('./school.mjs');let n=0;const day='2026-12-16',start='2026-12-12';
 for(const stage of ['GS','CP','CE1','CE2']){let state=configure(newSchool(),{stage},true);const groups={};for(const k of DAILY_SKILLS[stage]){(groups[SKILLS[k].area]??=[]).push(k)}const keys=Object.values(groups).find(a=>a.length>=2);if(!keys)continue;for(const k of keys.slice(0,2))state=record(state,k,{correct:false,assisted:true,day:start});const before=JSON.stringify(state),plan=personalizedPlan(state,day);assert.ok(plan.slice(0,2).every(k=>keys.slice(0,2).includes(k)));n++;assert.equal(new Set(plan).size,plan.length);n++;assert.equal(JSON.stringify(state),before);n++;assert.equal(state.daily.done,0);n++}
 console.log(n+' contrôles des révisions prioritaires dans les séances réussis');
}


{
 const {freshExercise,practiceLevel,configure,questionSignature}=await import('./school.mjs');let s=configure(newSchool(),{stage:'CP'},true);const day='2026-12-16';
 for(let i=0;i<20;i++)s=record(s,'number',{correct:true,assisted:false,day});
 const old=JSON.stringify(s),normal=freshExercise(s,'number',7),retry=freshExercise(s,'number',7,questionSignature(normal),normal.level-1);
 assert.ok(normal.level>=2);assert.equal(retry.level,normal.level-1);assert.notEqual(questionSignature(normal),questionSignature(retry));assert.equal(JSON.stringify(s),old);assert.equal(practiceLevel(s,'number'),normal.level);
 assert.throws(()=>freshExercise(s,'number',7,'',-1));console.log('6 contrôles de reprise pédagogique simplifiée sans écriture de progression réussis');
}

{
 const {SCHOOL_ROOMS,schoolRoomForSkill}=await import('./school-ui.mjs'),{SKILLS:all}=await import('./school.mjs');
 const ids=SCHOOL_ROOMS.flatMap(r=>r.skills);assert.equal(SCHOOL_ROOMS.length,6);assert.equal(ids.length,Object.keys(all).length);assert.equal(new Set(ids).size,ids.length);
 for(const id of Object.keys(all)){assert.ok(schoolRoomForSkill(id));assert.ok(schoolRoomForSkill(id).skills.includes(id))}
 assert.equal(schoolRoomForSkill('absent'),null);console.log('Six salles et toutes les compétences existantes vérifiées, sans modifier les identifiants.');
}
