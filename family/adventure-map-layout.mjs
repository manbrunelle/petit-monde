// Coordinate system of the original 1600 × 900 adventure-map illustration.
// Percentages keep the artwork, destination signs, roads and actors aligned at every zoom.
const p=(x,y)=>({x,y});
export const ROAD_NODES=Object.freeze({
 island:p(17,17),dig:p(27,20),isleEast:p(34,24),isleBridge:p(37,34),west:p(29,40),
 green:p(20,43),left:p(10,48),village:p(13,64),bend:p(23,65),bridge:p(25,75),south:p(36,79),
 garage:p(37,42),plazaW:p(45,45),plazaN:p(50,39),plazaE:p(60,45),plazaS:p(54,56),
 reserve:p(57,25),forest:p(66,22),upper:p(73,24),observatory:p(86,19),
 mechanic:p(72,40),right:p(81,43),body:p(91,44),garden:p(84,58),coast:p(91,66),
 harbor:p(76,70),pier:p(70,74),southEast:p(61,69),middle:p(43,63),lower:p(37,58)
});
const roads=[
 ['island','dig','isleEast','isleBridge','west','garage','plazaW','plazaN','plazaE','plazaS','plazaW'],
 ['west','green','left','village','bend','bridge','south','middle','lower','west'],
 ['plazaN','reserve','forest','upper','observatory'],['upper','mechanic','plazaE'],
 ['mechanic','right','body','coast','garden','right'],['garden','harbor','pier','southEast','plazaS'],
 ['middle','plazaS'],['bend','lower'],['coast','harbor']
];
const edges=new Map(Object.keys(ROAD_NODES).map(k=>[k,new Set()]));
export const ROAD_SEGMENTS=[];
for(const road of roads)for(let i=1;i<road.length;i++){const a=road[i-1],b=road[i];if(edges.get(a).has(b))continue;edges.get(a).add(b);edges.get(b).add(a);ROAD_SEGMENTS.push([ROAD_NODES[a],ROAD_NODES[b]])}
export const DESTINATION_LAYOUT=Object.freeze({
 dinos:{label:'Île des dinosaures',anchor:p(13,13),road:'island'},
 fossils:{label:'Chantier de fouilles',anchor:p(29,15),road:'dig'},
 animals:{label:'Réserve des animaux',anchor:p(56,12),road:'reserve'},
 space:{label:'Observatoire spatial',anchor:p(87,12),road:'observatory'},
 science:{label:'Laboratoire',anchor:p(16,35),road:'green'},
 vehicles:{label:'Garage des véhicules',anchor:p(35,34),road:'garage'},
 school:{label:'École des explorateurs',anchor:p(49,31),road:'plazaN'},
 mechanic:{label:'Atelier mécanique',anchor:p(68,34),road:'mechanic'},
 body:{label:'Atelier du corps',anchor:p(91,35),road:'body'},
 village:{label:'Mon village',anchor:p(16,57),road:'village'},
 geography:{label:'Paysages et cartes',anchor:p(22,79),road:'bridge'},
 experiments:{label:'Jardin des expériences',anchor:p(83,55),road:'garden'},
 fishing:{label:'Port et Méditerranée',anchor:p(82,73),road:'harbor'}
});
export const MAP_START=ROAD_NODES.village;
export const distance=(a,b)=>Math.hypot((a.x-b.x)*16,(a.y-b.y)*9)/16;
function nearestNode(q){return Object.keys(ROAD_NODES).reduce((a,b)=>distance(q,ROAD_NODES[a])<=distance(q,ROAD_NODES[b])?a:b)}
export function roadRoute(from,to){const start=nearestNode(from),end=nearestNode(to);const cost=new Map([[start,0]]),previous=new Map(),remaining=new Set(edges.keys());while(remaining.size){const cur=[...remaining].reduce((a,b)=>(cost.get(a)??Infinity)<=(cost.get(b)??Infinity)?a:b);if(!cost.has(cur))return [];if(cur===end){const route=[cur];while(previous.has(route[0]))route.unshift(previous.get(route[0]));return route.map(n=>({...ROAD_NODES[n]}))}remaining.delete(cur);for(const n of edges.get(cur)){const d=cost.get(cur)+distance(ROAD_NODES[cur],ROAD_NODES[n]);if(d<(cost.get(n)??Infinity)){cost.set(n,d);previous.set(n,cur)}}}return []}
function projection(q,a,b){const dx=(b.x-a.x),dy=(b.y-a.y)*9/16,den=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*9/16*dy)/den));return p(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)}
export function roadDistance(q){return Math.min(...ROAD_SEGMENTS.map(([a,b])=>distance(q,projection(q,a,b))))}
export function closestRoad(q){return ROAD_SEGMENTS.map(([a,b])=>projection(q,a,b)).reduce((a,b)=>distance(q,a)<=distance(q,b)?a:b)}
// Connected road itineraries: only road segments, including the return leg.
const carLoops=[['west','garage','plazaW','plazaN','plazaE','plazaS','plazaW','garage','west','green','left','village','bend','lower','west'],['plazaN','reserve','forest','upper','mechanic','plazaE','plazaS','southEast','pier','harbor','garden','right','mechanic','plazaE','plazaN'],['mechanic','right','body','coast','harbor','garden','right','mechanic']];
export const CAR_ROUTES=carLoops.map(loop=>loop.map(n=>ROAD_NODES[n]));
export function pointAlong(route,t){const lengths=route.slice(1).map((b,i)=>distance(route[i],b)),total=lengths.reduce((a,b)=>a+b,0);let d=((t%total)+total)%total;for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1){const a=route[i],b=route[i+1],f=d/lengths[i];return {...p(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f),face:b.x<a.x?-1:1}}d-=lengths[i]}return {...route[0],face:1}}
export function advanceMap(pos,route,speed){let q={...pos},path=[...route];while(path.length){const n=path[0],d=distance(q,n);if(d<=speed){q={...n};path.shift();speed-=d}else{q=p(q.x+(n.x-q.x)*speed/d,q.y+(n.y-q.y)*speed/d);break}}return {position:q,path}}
// Bird destinations are sampled anywhere in the panorama, not from the road graph.
export function birdFlight(random=Math.random){const waypoint=()=>p(4+random()*92,5+random()*79);let from=waypoint(),to=waypoint(),progress=0;return dt=>{progress+=dt/Math.max(3,distance(from,to)/7);if(progress>=1){from=to;to=waypoint();progress=0}const s=progress*progress*(3-2*progress);return {...p(from.x+(to.x-from.x)*s,from.y+(to.y-from.y)*s+Math.sin(progress*Math.PI)*2),face:to.x<from.x?-1:1}}}
// Walkable terrain envelopes: grass, paths, plazas and bridges, not open water.
const land=[
 [[4,10],[13,6],[25,8],[35,14],[37,25],[31,29],[12,26],[4,20]],
 [[38,12],[50,5],[70,6],[87,9],[96,20],[98,45],[93,65],[85,69],[72,69],[62,65],[46,68],[37,77],[29,82],[17,76],[5,68],[3,44],[10,32],[30,31],[37,32]],
 [[22,68],[28,69],[42,78],[52,88],[48,93],[37,93],[27,82]]
];
function inPolygon(q,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [x,y]=poly[i],[a,b]=poly[j];if((y>q.y)!==(b>q.y)&&q.x<(a-x)*(q.y-y)/(b-y)+x)inside=!inside}return inside}
export function walkable(q){return Number.isFinite(q?.x)&&Number.isFinite(q?.y)&&q.x>=2&&q.x<=98&&q.y>=2&&q.y<=94&&(roadDistance(q)<1.9||land.some(poly=>inPolygon(q,poly)))}
export function groundRoute(from,to){if(!walkable(to))return null;
 const segmentClear=(a,b)=>{const count=Math.max(2,Math.ceil(distance(a,b)*3));for(let i=0;i<=count;i++)if(!walkable(p(a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count)))return false;return true};
 if(segmentClear(from,to))return [to];const route=roadRoute(from,to);return route.length&&segmentClear(from,route[0])&&segmentClear(route.at(-1),to)?[...route,to]:null;
}
export function roadPathFrom(from,to){
 const seg=ROAD_SEGMENTS.reduce((a,b)=>distance(from,projection(from,...a))<=distance(from,projection(from,...b))?a:b);
 const start=projection(from,...seg),goal=ROAD_NODES[nearestNode(to)];
 const candidates=seg.map(end=>[start,...roadRoute(end,goal)]);
 const length=route=>route.slice(1).reduce((sum,q,i)=>sum+distance(route[i],q),distance(from,route[0]));
 return candidates.sort((a,b)=>length(a)-length(b))[0];
}
export function destinationByPoint(q,tolerance=5){return Object.entries(DESTINATION_LAYOUT).map(([id,a])=>({id,...a,d:distance(q,a.anchor)})).sort((a,b)=>a.d-b.d).find(a=>a.d<tolerance)||null}

export function validateIllustratedPositions(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.entries(v).some(([id,q])=>!['adult1','adult2','older','younger'].includes(id)||!q||Object.keys(q).length!==2||!walkable(q)))throw Error('Positions de la carte illustrée invalides');return v}
