import test from 'node:test';
import assert from 'node:assert/strict';
import {shuffledParts,TASKS,newTask,actTask,taskDone} from './tactile-labs.mjs';
test('pieces are permuted without changing semantic slots',()=>{for(const id of ['space','body','mechanic','fossils']){const n=TASKS[id].parts.length;for(const random of [()=>0,()=>.999,Math.random]){const order=shuffledParts(n,random);assert.deepEqual([...order].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));assert.ok(order.some((v,i)=>v!==i));let s=newTask(id);if(id==='fossils')for(const index of TASKS[id].buried)s=actTask(s,{type:'dig',index});for(const part of order)s=actTask(s,{type:'place',part,slot:part});assert.ok(taskDone(s))}}});



test('workshop difficulty is independent by profile and workshop and preserves historical progress',async()=>{const {newLabProgress,recordLabAttempt,labDifficulty}=await import('./discovery-labs.mjs');let s={...newLabProgress(),done:['space'],tactile:['body']};s=recordLabAttempt(s,'older','space',0);s=recordLabAttempt(s,'older','space',0);assert.equal(labDifficulty(s,'older','space').level,1);assert.equal(labDifficulty(s,'younger','space').level,0);assert.equal(labDifficulty(s,'older','body').level,0);s=recordLabAttempt(s,'older','space',3);s=recordLabAttempt(s,'older','space',4);assert.equal(labDifficulty(s,'older','space').level,0);assert.deepEqual(s.done,['space']);assert.deepEqual(s.tactile,['body'])});

// Replaying with identical random draws must still produce a new unsorted tray.
import {test as replayTest} from 'node:test';
import replayAssert from 'node:assert/strict';
replayTest('workshop replay changes the tray even with identical random draws',()=>{
 for(const n of [5,8]){const first=shuffledParts(n,()=>0);const second=shuffledParts(n,()=>0,first);replayAssert.notDeepEqual(second,first);replayAssert.notDeepEqual(second,Array.from({length:n},(_,i)=>i));replayAssert.deepEqual([...second].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));}
});

import {assemblyPosition,ORBITS,orbitPoint,orbitFrames,nearestDrop} from './assembly-layout.mjs';
test('all eight planetary targets belong to distinct concentric orbits from the start',()=>{
 for(let i=0;i<8;i++){const p=assemblyPosition('space',i),r=ORBITS[i];assert.ok(Math.abs(((p.x-50)/r.rx)**2+((p.y-50)/r.ry)**2-1)<1e-8);const frames=orbitFrames(i);assert.deepEqual(frames[0],{left:p.x+'%',top:p.y+'%',transform:'translate(-50%,-50%)'});for(const q of frames){assert.ok(parseFloat(q.left)>0&&parseFloat(q.left)<100);assert.ok(parseFloat(q.top)>0&&parseFloat(q.top)<100)}}
 for(let i=1;i<ORBITS.length;i++){assert.ok(ORBITS[i].rx>ORBITS[i-1].rx);assert.ok(ORBITS[i].ry>ORBITS[i-1].ry)}
});
test('assembly positions stay inside their scene and ambiguous drops pick the nearest center',()=>{
 for(const id of ['body','mechanic','fossils'])for(let i=0;i<TASKS[id].parts.length;i++){const p=assemblyPosition(id,i);assert.ok(p.x-p.w/2>=0&&p.x+p.w/2<=100&&p.y-p.h/2>=0&&p.y+p.h/2<=100)}
 const a={id:1,left:0,right:60,top:0,bottom:60},b={id:2,left:30,right:90,top:0,bottom:60};assert.equal(nearestDrop({x:52,y:30},[a,b]),b);assert.equal(nearestDrop({x:38,y:30},[b,a]),a);assert.equal(nearestDrop({x:200,y:30},[a,b]),null);assert.equal(nearestDrop({x:52,y:30},[{...b,disabled:true},a]),a)
});

import {carve,seeds,newMaze,ROUTE_SCENERY} from './route-trace.mjs';
test('every maze has real forks, dead ends, reciprocal passages and a longer solution at each tier',()=>{
 const reverse={up:'down',down:'up',left:'right',right:'left'};
 for(const [level,layouts] of seeds.entries())for(const seed of layouts){
  const maze=carve(level,seed),{cols,cells,start,goal}=maze;
  const distance=new Map([[start,0]]);
  let forks=0,deadEnds=0;
  for(const [position,d] of distance){
   const links=cells[position];
   if(Object.keys(links).length>2)forks++;
   if(Object.keys(links).length===1&&position!==goal&&position!==start)deadEnds++;
   const s={id:'geography',maze:{...maze,position,moves:d}};
   for(const direction of [...Object.keys(reverse),'constructor','diagonal']){
    const next=actTask(s,{type:'walk',direction});
    if(!Object.hasOwn(links,direction)||position===goal){assert.equal(next,s);continue}
    const to=links[direction];
    assert.equal(next.maze.position,to);
    assert.equal(to-position,{up:-cols,down:cols,left:-1,right:1}[direction]);
    assert.ok(Math.abs(to%cols-position%cols)<=1);
    assert.equal(cells[to][reverse[direction]],position);
    if(!distance.has(to))distance.set(to,d+1);
   }
  }
  assert.equal(distance.size,cells.length);
  assert.ok(forks>=2&&deadEnds>0);
  assert.equal(distance.get(goal),[6,11,18,25,34,45][level]);
  assert.equal(maze.minimum,distance.get(goal));

 }
});
test('each tier deals 15 distinct mazes and solutions before repeating',()=>{
 for(const level of seeds.keys()){
  let last;
  for(let round=0;round<2;round++){
   const designs=new Set(),routes=new Set();
   for(let i=0;i<15;i++){
    const {cells,start,goal,seed}=newMaze(level);
    assert.notEqual(seed,last);
    last=seed;
    designs.add(JSON.stringify(cells));
    function solve(at,previous){
     if(at===goal)return [];
     for(const [key,to] of Object.entries(cells[at])){
      if(to===previous)continue;
      const path=solve(to,at);
      if(path)return [key,...path];
     }
    }
    routes.add(solve(start).join(','));
   }
   assert.equal(designs.size,15);
   assert.equal(routes.size,15);
  }
 }
});
test('three qualifying exits advance, only strictly over double demotes, levels persist per child',async()=>{
 const {recordLabAttempt,labDifficulty,newLabProgress,validateLabProgress}=await import('./discovery-labs.mjs');
 let s=newLabProgress();
 function play(errors,moves=6){
  s=validateLabProgress(JSON.parse(JSON.stringify(recordLabAttempt(s,'older','geography',errors,0,{minimum:6,moves}))));
  return labDifficulty(s,'older','geography');
 }
 assert.deepEqual(play(2),{level:0,streak:1});
 assert.deepEqual(play(3),{level:0,streak:1});
 assert.deepEqual(play(0),{level:0,streak:2});
 assert.deepEqual(play(2),{level:1,streak:0});
 assert.deepEqual(play(4,12),{level:1,streak:0});
 assert.deepEqual(play(0,13),{level:0,streak:0});
 assert.equal(play(5,14).level,0);
 for(let i=1;i<=18;i++)assert.equal(play(1).level,Math.min(5,Math.floor(i/3)));
 assert.equal(labDifficulty(s,'younger','geography').level,0);
 assert.equal(play(6,14).level,4);
 assert.throws(()=>validateLabProgress({...s,adaptive:{older:{body:{level:3,streak:0}}}}));
 assert.throws(()=>validateLabProgress({...s,adaptive:{older:{geography:{level:6,streak:0}}}}));
});
test('maze landscapes and walker exist offline',async()=>{
 const {readFile}=await import('node:fs/promises');
 const inventory=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8'));
 for(const key of [...ROUTE_SCENERY.map(s=>s.slot),'village.avatar.older'])assert.ok(inventory.slots[key],key);
});

test('adaptive clues become less explicit, and assistance prevents falsely autonomous advancement',async()=>{
 const {pieceClue,assemblyLabel}=await import('./tactile-labs.mjs'),{newLabProgress,recordLabAttempt,labDifficulty}=await import('./discovery-labs.mjs');
 for(const id of ['fossils','mechanic','space','body'])for(let i=0;i<TASKS[id].parts.length;i++){assert.ok(pieceClue(id,i).length>10);assert.notEqual(assemblyLabel(id,i,0),'?');assert.equal(assemblyLabel(id,i,2),'?')}
 let s=newLabProgress();for(let i=0;i<2;i++)s=recordLabAttempt(s,'older','body',0,1);assert.equal(labDifficulty(s,'older','body').level,0);
 for(let i=0;i<4;i++)s=recordLabAttempt(s,'older','body',0,0);assert.equal(labDifficulty(s,'older','body').level,2);
 for(let i=0;i<2;i++)s=recordLabAttempt(s,'older','body',0,2);assert.equal(labDifficulty(s,'older','body').level,1);
 assert.equal(labDifficulty(s,'younger','body').level,0);assert.throws(()=>recordLabAttempt(s,'older','body',0,-1));
});
test('science progression verifies an opposite hypothesis with the appropriate object',async()=>{
 const {scienceMission}=await import('./science-lab.mjs');assert.equal(scienceMission(0)[1].target,'stone');assert.equal(scienceMission(1)[1].target,'cork');assert.equal(scienceMission(2)[2].target,'cardboard');assert.equal(scienceMission(2)[2].correct,1);
});

test('front wheel is on the headlight side and rear wheel is opposite',async()=>{const {assemblyPosition}=await import('./assembly-layout.mjs');const front=assemblyPosition('mechanic',1),rear=assemblyPosition('mechanic',2),light=assemblyPosition('mechanic',3);assert.ok(Math.abs(front.x-light.x)<Math.abs(rear.x-light.x));assert.equal(front.y,rear.y)});

 test('every workshop replay preserves all pieces and changes the previous tray',()=>{
 for(const id of ['space','body','mechanic','fossils']){
  const n=TASKS[id].parts.length, expected=Array.from({length:n},(_,i)=>i);
  for(const random of [()=>0,()=>.999]){
   let previous=shuffledParts(n,random);
   for(let replay=0;replay<4;replay++){
    const next=shuffledParts(n,random,previous);
    assert.notDeepEqual(next,previous,id);
    assert.notDeepEqual(next,expected,id);
    assert.deepEqual([...next].sort((a,b)=>a-b),expected,id);
    previous=next;
   }
  }
 }
});
