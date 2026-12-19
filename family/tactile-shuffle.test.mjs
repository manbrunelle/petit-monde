import test from 'node:test';
import assert from 'node:assert/strict';
import {shuffledParts,TASKS,newTask,actTask,taskDone} from './tactile-labs.mjs';
test('pieces are permuted without changing semantic slots',()=>{for(const id of ['space','body','mechanic','fossils']){const n=TASKS[id].parts.length;for(const random of [()=>0,()=>.999,Math.random]){const order=shuffledParts(n,random);assert.deepEqual([...order].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));assert.ok(order.some((v,i)=>v!==i));let s=newTask(id);if(id==='fossils')for(const index of TASKS[id].buried)s=actTask(s,{type:'dig',index});for(const part of order)s=actTask(s,{type:'place',part,slot:part});assert.ok(taskDone(s))}}});

test('three geography routes reject shortcuts and accept their own ordered checkpoints',async()=>{const {ROUTE_VARIANTS}=await import('./tactile-labs.mjs');const {ROUTE_LAYOUTS}=await import('./route-trace.mjs');assert.equal(new Set(ROUTE_VARIANTS.map(x=>x.join(','))).size,3);for(let i=0;i<3;i++){let s=newTask('geography',i);assert.equal(ROUTE_LAYOUTS[i].length,7);assert.equal(actTask(s,{type:'walk',index:18}),s);for(const index of ROUTE_VARIANTS[i].slice(1))s=actTask(s,{type:'walk',index});assert.ok(taskDone(s))}});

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

import {traceRouteSegment,ROUTE_LAYOUTS,routeDirection,routeRadius} from './route-trace.mjs';
test('continuous route cannot cross the scenery to a later checkpoint',()=>{
 for(const route of ROUTE_LAYOUTS){let count=1;for(let i=1;i<route.length;i++){const [x,y]=route[i-1],[tx,ty]=route[i];const result=traceRouteSegment(route,count,{x,y},{x:tx,y:ty});assert.equal(result.blocked,false);assert.equal(result.count,i+1);count=result.count}
 const [x,y]=route[0],[tx,ty]=route[2];const shortcut=traceRouteSegment(route,1,{x,y},{x:tx,y:ty});assert.equal(shortcut.blocked,true);assert.ok(shortcut.count<3)}
 assert.ok(routeRadius(2)<routeRadius(0));assert.equal(routeDirection([0,0],[20,0],1),'Va vers l’est.');assert.equal(routeDirection([0,20],[0,0],2),'Va vers le nord.')
});

test('geography reuses valid scenery and landmark assets from the existing inventory',async()=>{
 const {readFile}=await import('node:fs/promises'),{ROUTE_SCENERY,ROUTE_LANDMARKS}=await import('./route-trace.mjs');
 const inventory=JSON.parse(await readFile(new URL('./graphics-inventory.json',import.meta.url),'utf8'));
 for(const key of [...ROUTE_SCENERY.flatMap(s=>[s.slot,s.marker]),...Object.values(ROUTE_LANDMARKS),'animation.10-geographie.explorateur-marche'])assert.ok(inventory.slots[key],key);
})

test('Rex repeats the current route direction and announces the destination',async()=>{
 const {routeInstruction}=await import('./route-trace.mjs');
 assert.equal(routeInstruction(0,1,0),'Va vers la droite.');assert.equal(routeInstruction(0,2,0),'Remonte.');
 assert.equal(routeInstruction(1,1,1),'Va vers le nord.');assert.equal(routeInstruction(2,2,2),'Va vers le nord.');
 assert.equal(routeInstruction(2,7,2),'Tu es arrivé à l’école !');
})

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
