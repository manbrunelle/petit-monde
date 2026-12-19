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


import {constrainCamera,cameraMomentum} from './immersive-world-engine.mjs';
test('camera cannot leave the diamond even on an extreme pan',()=>{
 for(const z of [.45,1,2.5])for(const [width,height] of [[1024,600],[1024,768],[600,1024]]){
  const c=recenter({x:2,y:2},width,height,z);
  assert.deepEqual(constrainCamera(c,width,height),c);
  for(const [x,y] of [[1e5,1e5],[-1e5,1e5],[1e5,-1e5],[-1e5,-1e5]]){
   const q=screenToWorld({x:width/2,y:height/2},constrainCamera(pan(c,x,y),width,height));
   assert.ok(q.x>=-1e-8&&q.x<=23+1e-8&&q.y>=-1e-8&&q.y<=23+1e-8);
  }
 }
});
test('inertia decays, respects bounded timestep and halts at a boundary',()=>{
 let camera=recenter({x:10,y:10},1024,600),velocity={x:300,y:-100};
 const result=cameraMomentum(camera,velocity,1,1024,600);
 assert.deepEqual(result.camera,pan(camera,15,-5));
 assert.ok(Math.hypot(result.velocity.x,result.velocity.y)<Math.hypot(velocity.x,velocity.y));
 for(let i=0;i<100;i++)({camera,velocity}=cameraMomentum(camera,velocity,.016,1024,600));
 assert.deepEqual(velocity,{x:0,y:0});
 assert.deepEqual(cameraMomentum(recenter({x:0,y:0},1024,600),{x:0,y:1000},.05,1024,600).velocity,{x:0,y:0});
});

import {createWorldLayout,isWater,isBridge,isRoad,worldRoute,createPatrols,patrolPosition,followCamera,buildingAt} from './immersive-world-engine.mjs';
test('world paths cross the river only by the two existing bridges and preserve entrances',()=>{
 const {grid,places}=createWorldLayout();
 for(const {x,y,id} of places){const p=worldRoute(grid,{x:2,y:2},{x,y:y+1});assert.ok(p,id);assert.ok(p.every(a=>grid[a.y][a.x]===0));for(const a of p.filter(a=>a.x===12))assert.ok(isBridge(a.x,a.y))}
 for(const y of [6,16]){assert.ok(isRoad(12,y));assert.ok(isRoad(11,y)&&isRoad(13,y));assert.equal(grid[y][12],0)}
 for(let y=1;y<23;y++)if(isWater(12,y))assert.equal(grid[y][12],1)
});
test('ground patrols stay on the collision grid and turn back without teleportation',()=>{
 const {grid}=createWorldLayout(),patrols=createPatrols(grid);assert.equal(patrols.length,3);
 for(const p of patrols){for(let d=0;d<2*(p.path.length-1);d+=.07){const a=patrolPosition(p.path,d),b=patrolPosition(p.path,d+.07);assert.equal(grid[Math.round(a.y)][Math.round(a.x)],0);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.071)}assert.deepEqual(patrolPosition(p.path,2*(p.path.length-1)),p.path[0])}
});
test('building hit test uses visual depth and camera follows only outside the safe viewing area',()=>{
 const c=recenter({x:5,y:5},1024,600),p={x:5,y:5};assert.deepEqual(followCamera(c,p,1024,600,.05),c);
 let camera=c;for(let i=0;i<80;i++)camera=followCamera(camera,{x:14,y:8},1024,600,.05);
 const screen=project({x:14,y:8});assert.ok(screen.x*camera.zoom+camera.x<=1024*.73);assert.ok(screen.y*camera.zoom+camera.y<=600*.77);
 const places=[{x:5,y:5,id:'rear'},{x:5,y:6,id:'front'}];assert.equal(buildingAt(places,{x:488,y:280},c).id,'front')
});

import {LANDMARKS,BIOMES,terrainBiome,drawTerrainTile,drawLandmark,drawLandmarkLabel,roadConnections,landmarkIds} from './immersive-world-art.mjs';
test('all thirteen buildings have distinct original facade drawings',()=>{
 assert.deepEqual(landmarkIds(),DESTINATIONS);assert.equal(new Set(Object.values(LANDMARKS).map(v=>v.style)).size,13);
 function capture(){const calls=[];return {calls,ctx:new Proxy({},{get:(_,key)=>(...args)=>{calls.push([key,...args])},set:(_,key,value)=>{calls.push([key,value]);return true}})}}
 const signatures=new Set();
 for(const id of DESTINATIONS){const {ctx,calls}=capture();assert.equal(drawLandmark(ctx,id,{night:true,selected:true}),true);drawLandmarkLabel(ctx,id,id);assert.ok(calls.length>35);signatures.add(JSON.stringify(calls))}
 assert.equal(signatures.size,13);assert.equal(drawLandmark(capture().ctx,'absent'),false);
});
test('terrain zones and connecting roads are cosmetic and keep the original layout',()=>{
 const zones=new Set();const layout=createWorldLayout();
 for(let y=0;y<24;y++)for(let x=0;x<24;x++){const biome=terrainBiome(x,y);assert.ok(Object.hasOwn(BIOMES,biome));zones.add(biome);if(!isRoad(x,y))assert.deepEqual(roadConnections(x,y),[])}
 assert.equal(zones.size,7);assert.equal(roadConnections(12,6).length>0,true);assert.equal(roadConnections(12,16).length>0,true);
 for(const {x,y,id} of layout.places){assert.ok(worldRoute(layout.grid,{x:2,y:2},{x,y:y+1}),id);assert.equal(layout.grid[y][x],1)}
 const calls=[];const ctx=new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args]),set:(_,key,value)=>{calls.push([key,value]);return true}});
 for(const [x,y] of [[12,5],[12,6],[2,4],[8,5],[20,20]])drawTerrainTile(ctx,x,y,'winter',0,true);
 assert.ok(calls.length>30);
});

await import('./adventure-map-layout.test.mjs');
