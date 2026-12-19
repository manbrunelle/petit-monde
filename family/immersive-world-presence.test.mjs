import test from 'node:test';import assert from 'node:assert/strict';import {createMapPresence,publishPresence} from './immersive-world-presence.mjs';
const grid=[[0,1],[0,0]];
test('presence rejects spoofing, obstacles and replay; expires without saving',()=>{let t=0;const p=createMapPresence(grid,{now:()=>t});const m={type:'map-presence',profile:'older',position:{x:0,y:1},sequence:1};assert.equal(p.receive(m,'younger'),false);assert.equal(p.receive({...m,position:{x:1,y:0}},'older'),false);assert.equal(p.receive(m,'older'),true);assert.equal(p.receive(m,'older'),false);assert.deepEqual(p.visible(),[{profile:'older',x:0,y:1}]);t=10000;assert.deepEqual(p.visible(),[])});
test('publish only valid coordinates',()=>{const messages=[],link={send:m=>messages.push(m)};assert.equal(publishPresence(link,'older',{x:1,y:0},1,grid),false);assert.equal(publishPresence(link,'older',{x:0,y:1},1,grid),true);assert.equal(messages.length,1)});


import {createPresenceMotion} from './immersive-world-presence.mjs';
import {createWorldLayout} from './immersive-world-engine.mjs';
test('remote walking goes through the bridge and never writes an invalid tile',()=>{
 const {grid}=createWorldLayout(),motion=createPresenceMotion(grid),p=(x,y)=>[{profile:'older',x,y}];
 motion.sync(p(11,6));assert.deepEqual(motion.tick(0),[{profile:'older',x:11,y:6,walking:false}]);
 motion.sync(p(13,6));let crossed=false;
 for(let i=0;i<20;i++){const [a]=motion.tick(.05);assert.equal(grid[Math.round(a.y)][Math.round(a.x)],0);if(Math.round(a.x)===12){assert.equal(Math.round(a.y),6);crossed=true}}
 assert.ok(crossed);assert.deepEqual(motion.tick(.05),[{profile:'older',x:13,y:6,walking:false}]);
 motion.sync(p(12,5));assert.deepEqual(motion.tick(.1),[]);
});
test('retargeting mid-step and expiry cannot cut across blocked terrain',()=>{
 const {grid}=createWorldLayout(),m=createPresenceMotion(grid);const update=(x,y)=>m.sync([{profile:'younger',x,y}]);
 update(11,6);update(13,6);m.tick(.1);update(11,4);let a;
 for(let i=0;i<30;i++){[a]=m.tick(.05);assert.equal(grid[Math.round(a.y)][Math.round(a.x)],0)}
 assert.deepEqual(a,{profile:'younger',x:11,y:4,walking:false});
 update(13,6);assert.deepEqual(m.tick(.01,true),[{profile:'younger',x:13,y:6,walking:false}]);m.sync([]);assert.deepEqual(m.tick(.1),[])
});
