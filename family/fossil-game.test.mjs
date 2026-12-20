import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FOSSIL_SPECIES,MAX_FOSSIL_LEVEL,fossilRound,fossilAction,fossilPhase,fossilMetrics,createFossilDeck} from './fossil-game.mjs';
import {newLabProgress,recordLabAttempt,labDifficulty,validateLabProgress} from './discovery-labs.mjs';
import {credits} from './paleo-credits.mjs';
test('ten different illustrated species before repeating, including across deck reset',()=>{
 const next=createFossilDeck(()=>.2);const first=Array.from({length:10},next);
 assert.equal(new Set(first).size,10); assert.notEqual(first.at(-1),next());
 assert.ok(FOSSIL_SPECIES.every(d=>credits[d.name]));
});
test('all six levels require excavation, reconstruction and identification',()=>{
 for(let level=0;level<=MAX_FOSSIL_LEVEL;level++)for(const d of FOSSIL_SPECIES){
  let s=fossilRound(level,d,()=>.37); const n=4+level;
  assert.equal(s.groups.length,n);assert.equal(new Set(s.groups.flatMap(g=>g.bones)).size,9);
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
 for(let i=0;i<18;i++)p=recordLabAttempt(p,'older','fossils',0,0,{moves:6,minimum:6});
 assert.equal(labDifficulty(p,'older','fossils').level,5);
 assert.equal(labDifficulty(p,'younger','fossils').level,0);
 assert.equal(labDifficulty(p,'older','geography').level,0);
 p=recordLabAttempt(p,'older','fossils',7,0,{moves:13,minimum:6});
 assert.equal(labDifficulty(p,'older','fossils').level,4);
 assert.deepEqual(p.tactile,['fossils']);
 assert.throws(()=>recordLabAttempt(p,'older','fossils',0,0,{moves:2,minimum:6}));
});
