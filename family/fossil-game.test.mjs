import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FOSSIL_SPECIES,MAX_FOSSIL_LEVEL,fossilRound,fossilAction,fossilPhase,fossilMetrics,createFossilDeck,fossilAnatomy,fossilMarkerLayout,fossilGuessFeedback} from './fossil-game.mjs';
import {newLabProgress,recordLabAttempt,labDifficulty,validateLabProgress} from './discovery-labs.mjs';
import {credits} from './paleo-credits.mjs';
test('ten different illustrated species before repeating, including across deck reset',()=>{
 const next=createFossilDeck(()=>.2);const first=Array.from({length:10},next);
 assert.equal(new Set(first).size,10); assert.notEqual(first.at(-1),next());
 assert.ok(FOSSIL_SPECIES.every(d=>credits[d.name]));
});
test('all twelve levels require excavation, reconstruction and identification',()=>{
 for(let level=0;level<=MAX_FOSSIL_LEVEL;level++)for(const d of FOSSIL_SPECIES){
  let s=fossilRound(level,d,()=>.37); const n=4+level;
  assert.equal(s.groups.length,n);assert.equal(new Set(s.groups.flatMap(g=>g.bones)).size,15);
  assert.equal(s.positions.length,n);assert.ok(s.positions.every(([x,y])=>x>=16&&x<=624&&y>=16&&y<=404));
  assert.equal(fossilPhase(s),'dig');assert.equal(fossilAction(s,{type:'place',part:0,slot:0}),s);
  assert.equal(fossilAction(s,{type:'guess',name:d.name}),s);
  for(let i=0;i<n;i++)s=fossilAction(s,{type:'dig',index:i});
  assert.equal(fossilPhase(s),'assemble'); s=fossilAction(s,{type:'place',part:0,slot:1}); assert.equal(s.errors,1);assert.equal(s.placed.length,0);
  for(let i=0;i<n;i++)s=fossilAction(s,{type:'place',part:i,slot:i});
  assert.equal(fossilPhase(s),'identify'); const wrong=s.options.find(x=>x!==d);
  s=fossilAction(s,{type:'guess',name:wrong.name});assert.equal(s.errors,2);assert.equal(s.identified,false);
  s=fossilAction(s,{type:'guess',name:d.name});assert.equal(fossilPhase(s),'done');
  assert.deepEqual(fossilMetrics(s),{minimum:n+1,moves:n+3});
  assert.equal(fossilAction(s,{type:'guess',name:d.name}),s);
 }
});
test('same three-success ladder as maze, difficulty cap and reduction, profile isolation, old saves',()=>{
 let p={...newLabProgress(),tactile:['fossils'],adaptive:{older:{fossils:{level:1,streak:-1}}}};
 validateLabProgress(p);
 for(let i=0;i<36;i++)p=recordLabAttempt(p,'older','fossils',0,0,{moves:6,minimum:6});
 assert.equal(labDifficulty(p,'older','fossils').level,11);
 assert.equal(labDifficulty(p,'younger','fossils').level,0);
 assert.equal(labDifficulty(p,'older','geography').level,0);
 p=recordLabAttempt(p,'older','fossils',7,0,{moves:13,minimum:6});
 assert.equal(labDifficulty(p,'older','fossils').level,10);
 assert.deepEqual(p.tactile,['fossils']);
 assert.throws(()=>recordLabAttempt(p,'older','fossils',0,0,{moves:2,minimum:6}));
});

test('15 individual non-empty anatomical parts for every species and accessible markers on phone and tablet',()=>{
 for(const d of FOSSIL_SPECIES){
  const {parts,anchors}=fossilAnatomy(d);
  assert.equal(parts.length,15);assert.ok(parts.every(p=>p.length>0));
  for(const [w,h] of [[288,180],[340,185],[760,400]]){
   const points=fossilMarkerLayout(anchors,w,h);
   assert.equal(points.length,15);
   for(const [i,[x,y]] of points.entries()){
    const px=x*w/640,py=y*h/340;assert.ok(px>=19&&px<=w-19&&py>=19&&py<=h-19,d.name);
    for(const [j,[nx,ny]] of points.entries())if(i!==j)assert.ok(Math.hypot((nx-x)*w/640,(ny-y)*h/340)>=38,d.name);
   }
  }
 }
});
test('wrong choices explain the rejected species and right choices narrate the description',()=>{
 const tri=FOSSIL_SPECIES.find(d=>d.name==='Triceratops');
 assert.match(fossilGuessFeedback(tri,'Tyrannosaurus'),/pas de cornes/);
 assert.match(fossilGuessFeedback(tri,'Tyrannosaurus'),/Trois cornes/);
 assert.match(fossilGuessFeedback(tri,'Triceratops'),/Bravo.*Trois cornes/);
 for(const d of FOSSIL_SPECIES)for(const guess of FOSSIL_SPECIES)assert.ok(fossilGuessFeedback(d,guess.name).includes(d.clue));
});
