// Experimental pure world engine; deliberately not loaded by RC16.
export const project=({x,y})=>({x:(x-y)*48,y:(x+y)*24});
export const unproject=({x,y})=>({x:x/96+y/48,y:y/48-x/96});
export const screenToWorld=(p,c)=>unproject({x:(p.x-c.x)/c.zoom,y:(p.y-c.y)/c.zoom});
export function zoomAt(c,p,factor){const z=Math.max(.45,Math.min(2.5,c.zoom*factor)),r=z/c.zoom;return {x:p.x-(p.x-c.x)*r,y:p.y-(p.y-c.y)*r,zoom:z}}
export const pan=(c,dx,dy)=>({...c,x:c.x+dx,y:c.y+dy});
export function recenter(p,width,height,zoom=1){const q=project(p);return {x:width/2-q.x*zoom,y:height/2-q.y*zoom,zoom}}
export function route(grid,start,end){
 const valid=p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&grid[p.y]?.[p.x]===0;
 if(!valid(start)||!valid(end))return null;
 const key=p=>p.x+','+p.y, q=[start], prev=new Map([[key(start),null]]);
 for(let i=0;i<q.length;i++){const p=q[i];if(key(p)===key(end)){const out=[];let a=p;while(a){out.push(a);a=prev.get(key(a))}return out.reverse()}
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,y:p.y+dy};if(valid(n)&&!prev.has(key(n))){prev.set(key(n),p);q.push(n)}}}return null
}
export function advance(position,path,distance){
 if(!Number.isFinite(distance)||distance<0)throw new RangeError('distance');
 let p={...position},i=0;
 while(i<path.length){const n=path[i],d=Math.hypot(n.x-p.x,n.y-p.y);if(d<=distance){p={...n};distance-=d;i++;continue}if(distance>0)p={x:p.x+(n.x-p.x)*distance/d,y:p.y+(n.y-p.y)*distance/d};break}
 return {position:p,path:path.slice(i)}
}
export const DESTINATIONS=Object.freeze(['school','dinos','vehicles','fishing','animals','science','fossils','mechanic','space','body','geography','experiments','village']);
