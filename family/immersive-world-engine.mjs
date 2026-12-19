// Experimental pure world engine; deliberately not loaded by RC16.
export const project=({x,y})=>({x:(x-y)*48,y:(x+y)*24});
export const unproject=({x,y})=>({x:x/96+y/48,y:y/48-x/96});
export const screenToWorld=(p,c)=>unproject({x:(p.x-c.x)/c.zoom,y:(p.y-c.y)/c.zoom});
export function zoomAt(c,p,factor){const z=Math.max(.45,Math.min(2.5,c.zoom*factor)),r=z/c.zoom;return {x:p.x-(p.x-c.x)*r,y:p.y-(p.y-c.y)*r,zoom:z}}
export const pan=(c,dx,dy)=>({...c,x:c.x+dx,y:c.y+dy});
export function recenter(p,width,height,zoom=1){const q=project(p);return {x:width/2-q.x*zoom,y:height/2-q.y*zoom,zoom}}
export function route(grid,start,end,cost=()=>1){
 const valid=p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&grid[p.y]?.[p.x]===0;
 if(!valid(start)||!valid(end))return null;
 const key=p=>p.x+','+p.y, q=[{p:start,d:0}], prev=new Map([[key(start),null]]),dist=new Map([[key(start),0]]);
 while(q.length){let min=0;for(let i=1;i<q.length;i++)if(q[i].d<q[min].d)min=i;
 const {p,d}=q.splice(min,1)[0];if(d!==dist.get(key(p)))continue;
 if(key(p)===key(end)){const out=[];let a=p;while(a){out.push(a);a=prev.get(key(a))}return out.reverse()}
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,y:p.y+dy};if(!valid(n))continue;const step=cost(n,p);if(!Number.isFinite(step)||step<1)continue;const nd=d+step,k=key(n);if(nd<(dist.get(k)??Infinity)){dist.set(k,nd);prev.set(k,p);q.push({p:n,d:nd})}}
 }return null
}
export function advance(position,path,distance){
 if(!Number.isFinite(distance)||distance<0)throw new RangeError('distance');
 let p={...position},i=0;
 while(i<path.length){const n=path[i],d=Math.hypot(n.x-p.x,n.y-p.y);if(d<=distance){p={...n};distance-=d;i++;continue}if(distance>0)p={x:p.x+(n.x-p.x)*distance/d,y:p.y+(n.y-p.y)*distance/d};break}
 return {position:p,path:path.slice(i)}
}
export const DESTINATIONS=Object.freeze(['school','dinos','vehicles','fishing','animals','science','fossils','mechanic','space','body','geography','experiments','village']);


// Keep the viewport centre over the world diamond rather than an arbitrary
// rectangular screen-space box. Recentring on every walkable tile stays exact.
export function constrainCamera(camera,width,height,size=24){
 const focus=screenToWorld({x:width/2,y:height/2},camera),limit=size-1;
 const clamp=v=>Math.max(0,Math.min(limit,v));
 if(focus.x>=0&&focus.x<=limit&&focus.y>=0&&focus.y<=limit)return camera;
 return recenter({x:clamp(focus.x),y:clamp(focus.y)},width,height,camera.zoom);
}
export function cameraMomentum(camera,velocity,dt,width,height,size=24){
 const seconds=Math.max(0,Math.min(.05,dt)),decay=Math.exp(-7*seconds);
 const next=constrainCamera(pan(camera,velocity.x*seconds,velocity.y*seconds),width,height,size);
 const constrained=next.x!==camera.x+velocity.x*seconds||next.y!==camera.y+velocity.y*seconds;
 const v=constrained?{x:0,y:0}:{x:velocity.x*decay,y:velocity.y*decay};
 return {camera:next,velocity:Math.hypot(v.x,v.y)<12?{x:0,y:0}:v};
}

// Shared collision geometry: keep the original entrances and saved coordinates.
export const WORLD_SIZE=24;
export const isBridge=(x,y)=>x===12&&(y===6||y===16);
export const isWater=(x,y)=>x===12&&!isBridge(x,y);
export function isRoad(x,y){return !isWater(x,y)&&(x%5===2||y%5===4||((y===6||y===16)&&x>=10&&x<=14)||((x===11||x===13)&&(y>=4&&y<=6||y>=14&&y<=16)))}
export function createWorldLayout(){
 const places=DESTINATIONS.map((id,i)=>({id,x:3+(i%4)*5,y:3+Math.floor(i/4)*5}));
 const trees=Array.from({length:24},(_,i)=>({x:1+(i*7)%22,y:1+(i*11)%22})).filter(p=>p.x!==12&&!places.some(a=>a.x===p.x&&Math.abs(a.y-p.y)<=1)&&!(p.x===2&&p.y===2)&&p.x%5!==2&&p.y%5!==4);
 const grid=Array.from({length:WORLD_SIZE},(_,y)=>Array.from({length:WORLD_SIZE},(_,x)=>+(x===0||y===0||x===WORLD_SIZE-1||y===WORLD_SIZE-1||isWater(x,y)||trees.some(p=>p.x===x&&p.y===y)||places.some(p=>p.x===x&&p.y===y))));
 return {places,trees,grid}
}
export const worldRoute=(grid,start,end)=>route(grid,start,end,p=>isRoad(p.x,p.y)?1:1.75);
// Sample an out-and-back patrol without teleporting between the endpoints.
export function patrolPosition(path,distance){
 if(!path?.length)return null;if(path.length===1)return {...path[0]};
 const length=path.length-1,cycle=((distance%(2*length))+2*length)%(2*length),at=cycle<=length?cycle:2*length-cycle;
 const i=Math.min(length-1,Math.floor(at)),f=at-i,a=path[i],b=path[i+1];
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
}
export function createPatrols(grid){
 const definitions=[['car',{x:2,y:4},{x:11,y:4},.9],['dino',{x:7,y:4},{x:10,y:6},.55],['animal',{x:2,y:9},{x:7,y:9},.45]];
 return definitions.map(([kind,start,end,speed])=>({kind,speed,path:worldRoute(grid,start,end)})).filter(p=>p.path?.length>1)
}
export function buildingAt(places,screen,camera){
 // Draw order and hit order agree when tall facades overlap.
 return [...places].sort((a,b)=>b.x+b.y-a.x-a.y).find(a=>{const q=project(a),sx=q.x*camera.zoom+camera.x,sy=q.y*camera.zoom+camera.y;return Math.abs(screen.x-sx)<38*camera.zoom&&screen.y>=sy-96*camera.zoom&&screen.y<=sy+17*camera.zoom})||null
}
export function followCamera(camera,p,width,height,dt,size=WORLD_SIZE){
 const q=project(p),sx=q.x*camera.zoom+camera.x,sy=q.y*camera.zoom+camera.y;
 const dx=sx<width*.28?width*.28-sx:sx>width*.72?width*.72-sx:0,dy=sy<height*.25?height*.25-sy:sy>height*.76?height*.76-sy:0;
 const a=1-Math.exp(-11*Math.max(0,Math.min(.1,dt)));
 return constrainCamera(pan(camera,dx*a,dy*a),width,height,size)
}
