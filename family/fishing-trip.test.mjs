import test from 'node:test';
import assert from 'node:assert/strict';
import {newFishingProgress,validateFishingProgress,newFishingTrip,fishingStep,checkpointFishing,finishFishing,fishingPlan,sonarAt,seaCenter,FISHING_STAGES,FISHING_MAX_LEVEL} from './fishing-trip.mjs';
function complete(profile,errors=0){
 let s=newFishingTrip(profile),p=checkpointFishing(profile,s),seen=[s.stage];
 const step=a=>{const before=s.stage;s=fishingStep(s,a);if(s.stage!==before){seen.push(s.stage);if(s.stage!=='done')p=checkpointFishing(p,s)}};
 for(let i=0;i<errors;i++)step({type:'mistake',message:'test'});
 assert.equal(s.stage,'sew');assert.equal(fishingStep(s,{type:'pull',left:true,right:true}),s);
 for(let i=0;i<s.plan.stitches;i++)step({type:'stitch',index:i});
 assert.equal(s.stage,'pack');assert.equal(fishingStep(s,{type:'pull',left:true,right:false}),s);
 for(let i=0;i<s.plan.pulls;i++)step({type:'pull',left:true,right:true});
 assert.equal(s.stage,'hooks');step({type:'hook',index:0,target:0});step({type:'hook',index:1,target:1});assert.equal(s.stage,'hoist');
 for(let i=0;i<20;i++)step({type:'remote',dir:'up',dt:.1});assert.equal(s.height,1);
 step({type:'transfer',amount:1});for(let i=0;i<20;i++)step({type:'remote',dir:'down',dt:.1});assert.equal(s.stage,'sonar');
 while(sonarAt(s)!=='fish')step({type:'sonar',choice:'search'});step({type:'sonar',choice:'set'});
 assert.equal(s.stage,'set');assert.equal(fishingStep(s,{type:'drive',dt:.1,throttle:true,steer:0}),s);
 step({type:'release'});
 for(let i=0;i<1000&&s.stage==='set';i++){const delta=seaCenter(s.plan,s.progress)-s.x;step({type:'drive',dt:.1,throttle:true,steer:Math.max(-1,Math.min(1,delta*8))})}
 assert.equal(s.stage,'haul');
 for(let i=0;i<s.plan.pulls;i++)step({type:'pull',left:true,right:true});
 assert.equal(s.stage,'unmesh');for(let i=0;i<s.plan.fish.length;i++)step({type:'fish',index:i,target:'crate'});
 assert.equal(s.stage,'repack');for(let i=0;i<s.plan.pulls;i++)step({type:'pull',left:true,right:true});
 assert.deepEqual(seen,[...FISHING_STAGES,'done']);assert.equal(s.errors,errors);return {p:finishFishing(p,s),s};
}
test('all six levels and 15 varied sorties at each level complete in the required order',()=>{
 for(let level=0;level<=FISHING_MAX_LEVEL;level++)for(let trips=0;trips<15;trips++){
  const {p}=complete({...newFishingProgress(),level,trips});assert.equal(p.trips,trips+1);assert.equal(p.clean,1);assert.equal(p.active,null);
 }
 assert.equal(fishingPlan(5,1).stitches,16);assert.equal(fishingPlan(5,1).fish.length,8);assert.ok(new Set(Array.from({length:15},(_,r)=>JSON.stringify(fishingPlan(3,r)))).size>=15);
});
test('three successes with at most two errors unlock the next level; repeated errors reduce difficulty',()=>{
 let p=newFishingProgress();for(let i=0;i<3;i++)p=complete(p,2).p;assert.equal(p.level,1);assert.equal(p.streak,0);assert.equal(p.clean,3);
 p=complete(p,0).p;assert.equal(p.streak,1);p=complete(p,3).p;assert.equal(p.level,1);assert.equal(p.streak,0);p=complete(p,5).p;assert.equal(p.level,0);
});
test('a checkpoint preserves prior steps, no completion before rembasage, bad snapshots rejected',()=>{
 const p=newFishingProgress(),s=newFishingTrip(p);assert.throws(()=>finishFishing(p,s));const cp=checkpointFishing(p,{...s,stage:'haul',errors:2});const resumed=newFishingTrip(cp);assert.equal(resumed.stage,'haul');assert.equal(resumed.errors,2);assert.equal(resumed.pulls,0);assert.throws(()=>validateFishingProgress({...p,active:{stage:'done',errors:0}}));assert.throws(()=>validateFishingProgress({...p,level:6}));assert.throws(()=>validateFishingProgress({...p,clean:1}));
});
test('bad sonar choice, wrong hook, untimely transfer, wrong fish and mixed single strand cannot advance',()=>{
 let s={...newFishingTrip(),stage:'sonar'};assert.notEqual(sonarAt(s),'fish');let t=fishingStep(s,{type:'sonar',choice:'set'});assert.equal(t.stage,'sonar');assert.equal(t.errors,1);
 s={...s,stage:'hooks'};t=fishingStep(s,{type:'hook',index:0,target:1});assert.deepEqual(t.hooks,[]);assert.equal(t.errors,1);
 s={...s,stage:'hoist'};t=fishingStep(s,{type:'transfer',amount:1});assert.equal(t.transfer,0);assert.equal(t.errors,1);
 s={...s,stage:'unmesh'};t=fishingStep(s,{type:'fish',index:0,target:'other'});assert.deepEqual(t.fish,[]);assert.equal(t.errors,1);
 s={...s,stage:'repack'};assert.equal(fishingStep(s,{type:'pull',left:false,right:true}),s);
});
test('offline cache includes both fishing modules',async()=>{const {readFile}=await import('node:fs/promises');const source=await readFile(new URL('./sw.js',import.meta.url),'utf8');for(const file of ['fishing-workshop.mjs','fishing-trip.mjs'])assert.ok(source.includes("'"+file+"'"))});
