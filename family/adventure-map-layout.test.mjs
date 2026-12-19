import assert from 'node:assert/strict';
import {DESTINATION_LAYOUT,ROAD_NODES,MAP_START,CAR_ROUTES,roadDistance,roadPathFrom,advanceMap,followTrail,distance,groundRoute,pointAlong,birdFlight,walkable,validateIllustratedPositions,roadRoute,onFerry} from './adventure-map-layout.mjs';
import {createMapPresence,publishPresence} from './immersive-world-presence.mjs';
assert.equal(Object.keys(DESTINATION_LAYOUT).length,13);
assert.ok(DESTINATION_LAYOUT.dinos.anchor.x<25&&DESTINATION_LAYOUT.dinos.anchor.y<25);
assert.ok(DESTINATION_LAYOUT.fishing.anchor.x>60&&DESTINATION_LAYOUT.fishing.anchor.y>60);
for(const [id,d] of Object.entries(DESTINATION_LAYOUT)){const target=ROAD_NODES[d.road];assert.ok(walkable(target),id);assert.ok(groundRoute(MAP_START,target),id)}
for(const route of CAR_ROUTES)for(let t=0;t<200;t+=.25)assert.ok(roadDistance(pointAlong(route,t))<1e-8);
let rex=pointAlong(CAR_ROUTES[0],14.5),route=roadPathFrom(rex,ROAD_NODES.observatory);
while(route.length){const a=advanceMap(rex,route,.34);rex=a.position;route=a.path;assert.ok(roadDistance(rex)<1e-7)}
assert.ok(groundRoute(MAP_START,{x:15,y:72}));assert.deepEqual(roadRoute(MAP_START,ROAD_NODES.island),[]);assert.ok(groundRoute(MAP_START,ROAD_NODES.island).some(q=>q.x===ROAD_NODES.isleLanding.x));assert.ok(onFerry({x:31,y:27}));assert.equal(groundRoute(MAP_START,{x:80,y:91}),null);
let seed=9;const bird=birdFlight(()=>((seed=seed*16807%2147483647)/2147483647));let offRoad=false;for(let i=0;i<1000;i++){const q=bird(.05);assert.ok(q.x>=4&&q.x<=96&&q.y>=5&&q.y<=86);offRoad||=roadDistance(q)>5}assert.ok(offRoad);
assert.deepEqual(validateIllustratedPositions({older:MAP_START}),{older:MAP_START});assert.throws(()=>validateIllustratedPositions({older:{x:80,y:97}}));assert.throws(()=>validateIllustratedPositions({unknown:MAP_START}));
const grid=[[0,0],[0,0]],mode=createMapPresence(grid,{map:'adventure-art-v1'}),legacy=createMapPresence(grid);let message;const link={send:m=>message=m};assert.ok(publishPresence(link,'older',{x:1,y:1},0,grid,'adventure-art-v1'));assert.ok(mode.receive(message,'older'));assert.equal(legacy.receive(message,'older'),false);
console.log('Illustrated map: 13 destinations, connected paths, all car samples on road, solo Rex, free birds, terrain, presence mode and saved positions OK.');

// Regression from the tablet video: at the bend near the lab Rex used to
// oscillate at the western junction, never boarding the ferry.
for(const dt of [1/60,1/30,.06]){
 let leader=ROAD_NODES.green,follower={x:leader.x-4.2,y:leader.y+1},turns=[];
 for(const goal of [ROAD_NODES.island,ROAD_NODES.green]){
  let path=groundRoute(leader,goal),crossed=false;
  turns.push(leader);
  for(let i=0;i<Math.ceil(10/dt);i++){
   const next=advanceMap(leader,path,dt*11);
   turns.push(...path.slice(0,path.length-next.path.length));
   path=next.path;leader=next.position;
   const step=followTrail(follower,turns,leader,dt*12,4.2);
   assert.ok(distance(step.position,follower)<=dt*12+.00001);
   follower=step.position;turns=step.turns;
   assert.ok(walkable(follower));
   if(onFerry(follower))crossed=true;
  }
  assert.ok(crossed);
  assert.deepEqual(leader,goal);
  assert.ok(distance(follower,goal)<=4.201);
 }
}
console.log('Rex follows across the ferry in both directions at three frame rates.');
