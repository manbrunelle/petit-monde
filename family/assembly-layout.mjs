// Normalized, reusable coordinates for schematic assembly boards.
// Planet orbits and anatomical proportions are educational, not to scale.
const table=Object.freeze({
 fossils:Object.freeze([{x:20,y:31,w:25,h:40},{x:49,y:35,w:43,h:34},{x:80,y:39,w:35,h:35},{x:39,y:69,w:22,h:40},{x:65,y:72,w:25,h:39}].map(Object.freeze)),
 mechanic:Object.freeze([{x:50,y:43,w:70,h:56},{x:72,y:74,w:22,h:36},{x:28,y:74,w:22,h:36},{x:83,y:44,w:15,h:24},{x:59,y:29,w:16,h:26}].map(Object.freeze)),
 body:Object.freeze([{x:50,y:14,w:14,h:19},{x:43,y:34,w:20,h:23},{x:60,y:43,w:12,h:17},{x:43,y:57,w:14,h:20},{x:56,y:76,w:19,h:25}].map(Object.freeze))
});
const angles=[315,180,75,0,225,315,150,120];
export const ORBITS=Object.freeze(angles.map((degrees,i)=>Object.freeze({rx:8+i*5,ry:10+i*4.5,angle:degrees*Math.PI/180})));
export const PLANET_DIAMETERS=Object.freeze([26,34,36,28,58,54,42,40]);
export function orbitPoint(i,angle=ORBITS[i]?.angle){const r=ORBITS[i];if(!r||!Number.isFinite(angle))throw Error('Orbite inconnue');return {x:50+r.rx*Math.cos(angle),y:50+r.ry*Math.sin(angle)}}
export function assemblyPosition(id,i){if(id==='space')return {...orbitPoint(i),w:12,h:12};const p=table[id]?.[i];if(!p)throw Error('Emplacement inconnu');return p}
export function orbitFrames(i,steps=64){if(!Number.isInteger(steps)||steps<8)throw Error('Animation invalide');return Array.from({length:steps+1},(_,j)=>{const p=orbitPoint(i,ORBITS[i].angle+j/steps*Math.PI*2);return {left:p.x+'%',top:p.y+'%',transform:'translate(-50%,-50%)'}})}
// Resolve overlapping hit boxes by distance to their center rather than DOM order.
export function nearestDrop(point,targets){let best=null,distance=Infinity;for(const t of targets){if(t.disabled||point.x<t.left||point.x>t.right||point.y<t.top||point.y>t.bottom)continue;const d=Math.hypot(point.x-(t.left+t.right)/2,point.y-(t.top+t.bottom)/2);if(d<distance){distance=d;best=t}}return best}
