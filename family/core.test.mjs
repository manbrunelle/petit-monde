import assert from 'node:assert/strict';
import {createProgress,recordAnswer,newBoard,playMove} from './core.mjs';
let n=0;
function check(condition){assert.ok(condition);n++}
let p=createProgress();
check(p.level===0);
for(let i=0;i<9;i++)p=recordAnswer(p,{correct:true,assisted:false});
check(p.level===0);
p=recordAnswer(p,{correct:true,assisted:false});
check(p.level===1&&p.attempts.length===0);
for(let i=0;i<10;i++)p=recordAnswer(p,{correct:true,assisted:true});
check(p.level===0&&p.reviews===1);
for(let i=0;i<10;i++)p=recordAnswer(p,{correct:false,assisted:false});
check(p.level===0);
let q=newBoard();
check(playMove(q,0,'O')===q);
q=playMove(q,0,'X');
check(q.cells[0]==='X'&&q.turn==='O');
check(playMove(q,0,'O')===q);
for(const [i,s] of [[3,'O'],[1,'X'],[4,'O'],[2,'X']])q=playMove(q,i,s);
check(q.winner==='X');
check(playMove(q,8,'O')===q);
q=newBoard();
for(const [i,s] of [[0,'X'],[1,'O'],[2,'X'],[4,'O'],[3,'X'],[5,'O'],[7,'X'],[6,'O'],[8,'X']])q=playMove(q,i,s);
check(q.draw&&!q.winner);
console.log(n+' tests réussis');

{
 const {newJuniorCounting,validateJuniorCounting,juniorCountingQuestion,juniorCountingResult}=await import('./core.mjs');let n=0,s=newJuniorCounting();const eq=(a,b)=>{assert.deepEqual(a,b);n++};
 eq(juniorCountingQuestion(s,0),{count:2,options:[1,2,3]});eq(juniorCountingQuestion(s,1).count,1);
 for(let i=0;i<3;i++)s=juniorCountingResult(s,false);eq(s.level,1);eq(s.successes,0);eq(juniorCountingQuestion(s,1).count,4);
 for(let i=0;i<3;i++)s=juniorCountingResult(s,false);eq(s.level,2);eq(juniorCountingQuestion(s,1).options,[1,2,3,4,5]);
 for(let i=0;i<12;i++)s=juniorCountingResult(s,false);eq(s.level,2);s=juniorCountingResult(s,true);eq(s.level,2);s=juniorCountingResult(s,true);eq(s.level,1);
 s=juniorCountingResult(s,false);s=juniorCountingResult(s,true);eq(s.successes,0);eq(s.helped,1);
 for(let i=0;i<5;i++)s=juniorCountingResult(s,true);eq(s.level,0);eq(validateJuniorCounting(s),s);assert.throws(()=>validateJuniorCounting({...s,level:3}));n++;assert.throws(()=>juniorCountingResult(s,'yes'));n++;assert.throws(()=>juniorCountingQuestion(s,-1));n++;console.log(n+' contrôles du comptage adaptatif junior réussis');
}

{
 const {newJuniorCounting,juniorCountingAdvance,juniorCountingQuestion,validateJuniorCounting}=await import('./core.mjs');let n=0,s=newJuniorCounting();s=juniorCountingAdvance(s,true);assert.equal(s.round,1);n++;assert.equal(s.helped,1);n++;assert.equal(juniorCountingQuestion(s,s.round).count,1);n++;s=juniorCountingAdvance(s,true);assert.equal(s.round,2);n++;assert.equal(s.helped,0);n++;s=juniorCountingAdvance(s,false);s=juniorCountingAdvance(s,false);assert.equal(s.round,0);n++;s=juniorCountingAdvance(s,false);assert.equal(s.level,1);n++;assert.equal(s.round,1);n++;assert.deepEqual(validateJuniorCounting(s),s);n++;assert.throws(()=>validateJuniorCounting({...s,round:4}));n++;assert.throws(()=>validateJuniorCounting({...s,extra:true}));n++;console.log(n+' contrôles de reprise du comptage junior réussis');
}
