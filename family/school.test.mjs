import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ORIGINAL_SKILLS as SKILLS,newSchool,validateSchool,configure,overrideDay,record,recordPractice,progress,levelFor,nextSkill,unlocked,exerciseFor,localDay,addDays,dueSkills,completeMission,DAILY_SKILLS,schoolSummary} from './school.mjs';
import {createBackup,writeData,snapshot} from './backup.mjs';
import {createSession,advance} from './game-session.mjs';
import {newTournament,saveTournamentMatch,validateTournament,standings,recordResult} from './tournaments.mjs';
import {ARCADES,newArcade,arcadeStep,validateArcade} from './arcade.mjs';
let n=0;const check=x=>{assert.ok(x);n++};const throws=f=>{assert.throws(f);n++};
const day='2026-12-15',tomorrow='2026-12-16';let s=newSchool();
check(!unlocked(s,day));check(localDay(new Date(2026,11,15,12))===day);
throws(()=>configure(s,{gate:0},false));throws(()=>overrideDay(s,day,false));
s=record(s,'number',{correct:true,assisted:false,day,gate:true});check(!unlocked(s,day));check(nextSkill(s,day,true)!=='number');
s=record(s,'letters',{correct:false,assisted:true,day,gate:true});check(unlocked(s,day));check(!unlocked(s,tomorrow));check(progress(s,'letters').autonomous===0);
s=overrideDay(s,tomorrow,true);check(unlocked(s,tomorrow));check(!unlocked(s,'2026-12-17'));
for(let i=0;i<9;i++)s=record(s,'number',{correct:true,assisted:false,day});
check(progress(s,'number').level===1);check(progress(s,'addition').level===0);
for(let i=0;i<20;i++)s=record(s,'number',{correct:true,assisted:false,day});check(levelFor(s,'number')===2);
s=configure(s,{stage:'CE2'},true);for(let i=0;i<30;i++)s=record(s,'number',{correct:true,assisted:false,day});check(levelFor(s,'number')===5);
for(let i=0;i<10;i++)s=record(s,'number',{correct:true,assisted:true,day});check(levelFor(s,'number')===4);
for(let i=0;i<10;i++)s=record(s,'number',{correct:false,assisted:false,day});check(levelFor(s,'number')===3);
check(progress(s,'letters').total===1);s=recordPractice(s);check(s.practice===1);throws(()=>record(s,'trace',{correct:true,assisted:false,day}));
throws(()=>validateSchool({...s,skills:{fake:{}}}));throws(()=>configure(s,{gate:3},true));check(unlocked(configure(s,{gate:0},true),day));
for(const k of Object.keys(SKILLS).filter(k=>k!=='trace'))for(let level=0;level<6;level++){const e=exerciseFor(k,level,42);check(e.options.includes(e.answer)&&new Set(e.options).size===3&&!!e.lesson);check(JSON.stringify(e)===JSON.stringify(exerciseFor(k,level,42)))}
let t=newTournament(['older','younger','adult1'],'morpion'),game=createSession('morpion');t=saveTournamentMatch(t,0,game);check(t.matches[0].result===null);throws(()=>recordResult(t,0,'older'));
for(const index of [0,3,1,4,2]){game=advance(game,{type:'move',index,player:game.state.turn});t=saveTournamentMatch(t,0,game)}
check(t.matches[0].result==='older');check(standings(t)[0].points===3);check(validateTournament(t).matches[0].session.revision===5);throws(()=>saveTournamentMatch(t,0,createSession('morpion')));throws(()=>validateTournament({...t,matches:t.matches.map((m,i)=>i===0?{...m,result:'younger'}:m)}));
for(const g of ARCADES){let a=newArcade(g,true,true);for(let i=0;i<150&&!a.finished;i++)a=arcadeStep(a,[g==='racing'?{lane:1,speed:5}:{y:180},null]);check(a.frame>0);check(validateArcade(a).game===g);throws(()=>validateArcade({...a,frame:-1}));if(g==='racing')check(a.distance[0]>0);else check(a.ball.x!==300||a.scores.some(Boolean))}
let race=newArcade('racing');race.distance=[999,0];race=arcadeStep(race,[{lane:0,speed:5},null]);check(race.finished&&race.scores[0]===1);
let pong=newArcade('pong',false,true);pong.scores=[2,0];pong.ball={x:599,y:10,vx:4,vy:0};pong=arcadeStep(pong,[null,null]);check(pong.finished&&pong.scores[0]===3);
const map=new Map([['drawing','legacy']]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
writeData(storage,'school:older',s);writeData(storage,'arcades',{'older:pong':pong});writeData(storage,'tournaments',[t]);const b=createBackup(storage,async text=>createHash('sha256').update(text).digest('hex')),archive=await b.pack();const restored=await b.inspect(archive);check(restored['school:older'].practice===1);check(restored.arcades['older:pong'].finished);check(restored.tournaments[0].matches[0].result==='older');await b.restore(await b.pack({}),()=>true);check(snapshot(storage)['school:older'].practice===1);check(snapshot(storage).arcades['older:pong'].finished);check(map.get('drawing')==='legacy');
console.log(n+' tests école, arcades et tournois automatiques réussis');

for(const invalid of ['2026-02-29','2026-04-31','2026-13-01','2026-00-01','2026-12-00']){
 throws(()=>validateSchool({...newSchool(),daily:{day:invalid,done:0,override:false}}));
 throws(()=>record(newSchool(),'number',{correct:true,assisted:false,day:invalid}));
 throws(()=>completeMission(newSchool(),'letter',invalid));
 throws(()=>dueSkills(newSchool(),invalid));throws(()=>nextSkill(newSchool(),invalid));
}
check(addDays('2028-02-28',1)==='2028-02-29');check(addDays('2026-12-31',1)==='2027-01-01');let midnight=record(newSchool(),'number',{correct:true,assisted:false,gate:true,day});midnight=record(midnight,'letters',{correct:true,assisted:false,gate:true,day:tomorrow});check(midnight.daily.day===tomorrow&&midnight.daily.done===1);console.log('28 contrôles ciblés du calendrier pédagogique réussis');

let cp=configure(newSchool(),{stage:'CP'},true);check(DAILY_SKILLS.CP.includes('blend')&&DAILY_SKILLS.CP.includes('dictation'));for(let i=0;i<DAILY_SKILLS.CP.length;i++){const k=nextSkill(cp,day,true);cp=record(cp,k,{correct:true,assisted:false,day,gate:true})}check(DAILY_SKILLS.CP.every(k=>progress(cp,k).total===1));const overview=schoolSummary(cp,tomorrow);check(Object.values(overview.areas).reduce((n,a)=>n+a.total,0)===DAILY_SKILLS.CP.length);check(Object.values(overview.areas).reduce((n,a)=>n+a.autonomous,0)===DAILY_SKILLS.CP.length);check(overview.review.length===3&&overview.stage==='CP');throws(()=>schoolSummary(cp,'2026-02-31'));console.log('6 contrôles ciblés du parcours quotidien et bilan pédagogique réussis');

// Android speech initialization and cancellation regression.
import {speech} from './school-ui.mjs';
{const calls=[];let voices=[];const env={SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{getVoices:()=>voices,cancel:()=>calls.push('cancel'),resume:()=>calls.push('resume'),speak:u=>calls.push(u)}};assert.equal(speech('Bonjour','fr',env),true);assert.deepEqual(calls.slice(0,2),['cancel','resume']);assert.equal(calls[2].lang,'fr-FR');voices=[{lang:'fr-FR',localService:true}];assert.equal(speech('Deux','fr',env),true);assert.equal(calls[5].voice,voices[0]);assert.equal(speech('Bonjour','fr',{}),false);env.speechSynthesis.speak=()=>{throw Error('audio unavailable')};assert.equal(speech('Bonjour','fr',env),false);console.log('Seven speech initialization and failure assertions passed.');}
