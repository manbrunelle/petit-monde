import test from 'node:test';
import assert from 'node:assert/strict';
import {project,unproject,screenToWorld,zoomAt,pan,recenter,route,advance,DESTINATIONS} from './immersive-world-engine.mjs';
test('projection reversible',()=>{for(const p of [{x:0,y:0},{x:4,y:9},{x:-2,y:3}])assert.deepEqual(unproject(project(p)),p)});
test('zoom anchored and bounded',()=>{const c={x:100,y:80,zoom:1},p={x:180,y:120};assert.deepEqual(screenToWorld(p,zoomAt(c,p,2)),screenToWorld(p,c));assert.equal(zoomAt(c,p,100).zoom,2.5);assert.equal(zoomAt(c,p,.01).zoom,.45)});
test('pan and recenter',()=>{assert.deepEqual(pan({x:1,y:2,zoom:1},4,-2),{x:5,y:0,zoom:1});const p={x:4,y:7};assert.deepEqual(screenToWorld({x:400,y:300},recenter(p,800,600)),p)});
test('routing avoids blocked cells',()=>{const g=[[0,1,0],[0,0,0]],p=route(g,{x:0,y:0},{x:2,y:0});assert.equal(p.length,5);assert.ok(p.every(a=>g[a.y][a.x]===0));assert.equal(route(g,{x:0,y:0},{x:1,y:0}),null);assert.equal(route([[0,1,0]],{x:0,y:0},{x:2,y:0}),null)});
test('movement respects distance and waypoints',()=>{const a=advance({x:0,y:0},[{x:0,y:1},{x:1,y:1}],1.5);assert.deepEqual(a,{position:{x:.5,y:1},path:[{x:1,y:1}]});assert.deepEqual(advance(a.position,a.path,1),{position:{x:1,y:1},path:[]})});
test('all current destinations unique',()=>{assert.equal(DESTINATIONS.length,13);assert.equal(new Set(DESTINATIONS).size,13)});

test('all prototype entrances reachable from spawn',()=>{const places=DESTINATIONS.map((id,i)=>({id,x:3+(i%4)*5,y:3+Math.floor(i/4)*5}));const trees=Array.from({length:24},(_,i)=>({x:1+(i*7)%22,y:1+(i*11)%22})).filter(p=>p.x!==12&&!places.some(a=>a.x===p.x&&Math.abs(a.y-p.y)<=1)&&!(p.x===2&&p.y===2)&&p.x%5!==2&&p.y%5!==4);const grid=Array.from({length:24},(_,y)=>Array.from({length:24},(_,x)=>+(x===0||y===0||x===23||y===23||(x===12&&y!==6&&y!==16)||trees.some(p=>p.x===x&&p.y===y)||places.some(p=>p.x===x&&p.y===y))));for(const p of places)assert.ok(route(grid,{x:2,y:2},{x:p.x,y:p.y+1}),p.id)});
