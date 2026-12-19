// Coordinate system of the original 1600 × 900 adventure-map illustration.
// Percentages keep the artwork, destination signs, roads and actors aligned at every zoom.
const p=(x,y)=>({x,y});
// Digitized from the full-size carte-aventures.webp (1600 × 900), not the photo.
const px=(x,y)=>p(x/16,y/9);
export const ROAD_NODES=Object.freeze({
 island:px(221,194),dig:px(466,194),isleEast:px(511,213),isleLanding:px(498,216),
 mainlandLanding:px(493,283),west:px(430,331),labFork:px(382,399),green:px(265,383),labBend:px(113,390),left:px(44,424),
 leftLower:px(27,565),leftCurve:px(82,610),village:px(167,642),villageDoor:px(327,592),villageSteps:px(405,647),
 bridgeStart:px(246,689),bridge:px(354,673),bridgeEnd:px(480,672),south:px(585,644),southBend:px(642,607),
 southEast:px(677,559),middle:px(690,526),
 garage:px(550,439),plazaW:px(603,435),plazaNW:px(652,392),plazaN:px(758,363),school:px(754,339),plazaNE:px(868,387),
 plazaE:px(936,442),plazaSE:px(892,505),plazaS:px(802,527),plazaSW:px(700,517),
 reserve:px(894,201),reserveBend:px(907,232),reserveRoad:px(875,262),forest:px(1065,244),upper:px(1140,233),
 observatoryBase:px(1220,267),stairs1:px(1308,216),stairs2:px(1370,171),observatory:px(1435,141),
 mechanic:px(1080,379),mechanicTurn:px(1177,364),rightBend:px(1210,311),right:px(1225,282),body:px(1415,405),libraryBend:px(1318,406),
 bodyTurn:px(1462,442),coast:px(1472,495),coastBend:px(1422,537),garden:px(1250,560),gardenWest:px(1116,552),gardenTurn:px(1014,518),
 harborEntry:px(1059,566),harbor:px(1050,638),pier:px(1139,663),bodyShop:px(949,370),bodyShopJoin:px(981,394)
});
const roads=[
 ['island','dig','isleEast','isleLanding'],
 ['mainlandLanding','west','labFork','green','labBend','left'],
 ['leftLower','leftCurve','village','bridgeStart','bridge','bridgeEnd','south','southBend','southEast','middle','plazaSW'],
 ['villageDoor','villageSteps','bridgeEnd'],
 ['labFork','garage','plazaW','plazaNW','plazaN','plazaNE','plazaE','plazaSE','plazaS','plazaSW','plazaW'],
 ['plazaN','school'],['plazaNE','reserveRoad','reserveBend','reserve','forest','upper','observatoryBase','stairs1','stairs2','observatory'],
 ['plazaNE','bodyShopJoin','bodyShop'],['bodyShopJoin','mechanic','mechanicTurn','rightBend','right','observatoryBase'],
 ['mechanicTurn','libraryBend','body','bodyTurn','coast','coastBend','garden','gardenWest','gardenTurn','plazaE'],
 ['gardenWest','harborEntry','harbor','pier']
];
// Foliage hides a short section of the western footpath; do not drive through it.
roads.push(['left','leftLower']);
const edges=new Map(Object.keys(ROAD_NODES).map(k=>[k,new Set()]));
export const ROAD_SEGMENTS=[];
for(const road of roads)for(let i=1;i<road.length;i++){const a=road[i-1],b=road[i];if(edges.get(a).has(b))continue;edges.get(a).add(b);edges.get(b).add(a);ROAD_SEGMENTS.push([ROAD_NODES[a],ROAD_NODES[b]])}
export const FERRY_SEGMENT=[ROAD_NODES.isleLanding,ROAD_NODES.mainlandLanding];
export const DESTINATION_LAYOUT=Object.freeze({
 dinos:{label:'Île des dinosaures',anchor:px(220,125),road:'island'},
 fossils:{label:'Chantier de fouilles',anchor:px(455,142),road:'dig'},
 animals:{label:'Réserve des animaux',anchor:px(894,83),road:'reserve'},
 space:{label:'Observatoire spatial',anchor:px(1394,72),road:'observatory'},
 science:{label:'Laboratoire',anchor:px(227,302),road:'green'},
 vehicles:{label:'Garage des véhicules',anchor:px(547,355),road:'garage'},
 school:{label:'École des explorateurs',anchor:px(752,270),road:'school'},
 mechanic:{label:'Atelier mécanique',anchor:px(1080,321),road:'mechanic'},
 body:{label:'Atelier du corps',anchor:px(1436,316),road:'body'},
 village:{label:'Mon village',anchor:px(295,527),road:'villageDoor'},
 geography:{label:'Paysages et cartes',anchor:px(365,732),road:'bridge'},
 experiments:{label:'Jardin des expériences',anchor:px(1235,492),road:'garden'},
 fishing:{label:'Port et Méditerranée',anchor:px(1055,596),road:'harbor'}
});
export const MAP_START=ROAD_NODES.village;
export const distance=(a,b)=>Math.hypot((a.x-b.x)*16,(a.y-b.y)*9)/16;
function nearestNode(q){return Object.keys(ROAD_NODES).reduce((a,b)=>distance(q,ROAD_NODES[a])<=distance(q,ROAD_NODES[b])?a:b)}
export function roadRoute(from,to,{ferry=false}={}){const start=nearestNode(from),end=nearestNode(to);const cost=new Map([[start,0]]),previous=new Map(),remaining=new Set(edges.keys());while(remaining.size){const cur=[...remaining].reduce((a,b)=>(cost.get(a)??Infinity)<=(cost.get(b)??Infinity)?a:b);if(!cost.has(cur))return [];if(cur===end){const route=[cur];while(previous.has(route[0]))route.unshift(previous.get(route[0]));return route.map(n=>({...ROAD_NODES[n]}))}remaining.delete(cur);for(const n of [...edges.get(cur),...(ferry&&cur==='isleLanding'?['mainlandLanding']:ferry&&cur==='mainlandLanding'?['isleLanding']:[])]){const d=cost.get(cur)+distance(ROAD_NODES[cur],ROAD_NODES[n]);if(d<(cost.get(n)??Infinity)){cost.set(n,d);previous.set(n,cur)}}}return []}
function projection(q,a,b){const dx=(b.x-a.x),dy=(b.y-a.y)*9/16,den=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*9/16*dy)/den));return p(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)}
export function roadDistance(q){return Math.min(...ROAD_SEGMENTS.map(([a,b])=>distance(q,projection(q,a,b))))}
export function closestRoad(q){return ROAD_SEGMENTS.map(([a,b])=>projection(q,a,b)).reduce((a,b)=>distance(q,a)<=distance(q,b)?a:b)}
// Connected road itineraries: only road segments, including the return leg.
const carLoops=[
 ['plazaW','plazaNW','plazaN','plazaNE','plazaE','plazaSE','plazaS','plazaSW','plazaW'],
 ['plazaW','garage','labFork','green','labBend','left','labBend','green','labFork','garage','plazaW'],
 ['plazaE','gardenTurn','gardenWest','garden','coastBend','coast','bodyTurn','body','libraryBend','mechanicTurn','mechanic','bodyShopJoin','plazaNE','plazaE'],
 ['plazaSW','middle','southEast','southBend','south','bridgeEnd','bridge','bridgeStart','village','bridgeStart','bridge','bridgeEnd','south','southBend','southEast','middle','plazaSW']
];
export const CAR_ROUTES=carLoops.map(loop=>loop.map(n=>ROAD_NODES[n]));
export function pointAlong(route,t){const lengths=route.slice(1).map((b,i)=>distance(route[i],b)),total=lengths.reduce((a,b)=>a+b,0);let d=((t%total)+total)%total;for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1){const a=route[i],b=route[i+1],f=d/lengths[i];return {...p(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f),face:b.x<a.x?-1:1}}d-=lengths[i]}return {...route[0],face:1}}
export function advanceMap(pos,route,speed){let q={...pos},path=[...route];while(path.length){const n=path[0],d=distance(q,n);if(d<=speed){q={...n};path.shift();speed-=d}else{q=p(q.x+(n.x-q.x)*speed/d,q.y+(n.y-q.y)*speed/d);break}}return {position:q,path}}
// Keep the bends Arthur has crossed until Rex reaches them. Re-routing to the
// nearest road node on every frame can repeatedly send Rex back to the same bend.
export function followTrail(rex,turns,leader,budget,gap){
 const path=[...turns,leader];
 let length=0,previous=rex;
 for(const next of path){length+=distance(previous,next);previous=next}
 const moved=advanceMap(rex,path,Math.min(budget,Math.max(0,length-gap)));
 return {position:moved.position,turns:moved.path.slice(0,-1)};
}
// Bird destinations are sampled anywhere in the panorama, not from the road graph.
export function birdFlight(random=Math.random){const waypoint=()=>p(4+random()*92,5+random()*79);let from=waypoint(),to=waypoint(),progress=0;return dt=>{progress+=dt/Math.max(3,distance(from,to)/7);if(progress>=1){from=to;to=waypoint();progress=0}const s=progress*progress*(3-2*progress);return {...p(from.x+(to.x-from.x)*s,from.y+(to.y-from.y)*s+Math.sin(progress*Math.PI)*2),face:to.x<from.x?-1:1}}}
// Walkable terrain envelopes: grass, paths, plazas and bridges, not open water.
const landPixels=[
 [[12,105],[104,91],[190,53],[360,55],[486,87],[526,130],[550,190],[510,220],[78,208],[15,178]],
 [[0,260],[132,242],[377,260],[430,283],[480,272],[555,242],[601,155],[685,112],[1026,130],[1090,200],[1232,210],[1280,140],[1498,95],[1588,250],[1600,490],[1510,565],[1370,560],[1240,580],[1100,576],[1064,620],[1158,654],[1177,689],[1012,690],[896,667],[800,728],[797,824],[908,900],[843,899],[749,814],[655,775],[569,711],[510,690],[380,766],[219,771],[160,717],[0,700]],
];
// Convert polygons to the same image-percent coordinate space.
const land=landPixels.map(poly=>poly.map(([x,y])=>[x/16,y/9]));
export function onFerry(q){return distance(q,projection(q,...FERRY_SEGMENT))<.8&&q.y>25&&q.y<30.7}
function inPolygon(q,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [x,y]=poly[i],[a,b]=poly[j];if((y>q.y)!==(b>q.y)&&q.x<(a-x)*(q.y-y)/(b-y)+x)inside=!inside}return inside}
export function walkable(q){return Number.isFinite(q?.x)&&Number.isFinite(q?.y)&&q.x>=2&&q.x<=98&&q.y>=2&&q.y<=94&&(roadDistance(q)<1.1||distance(q,projection(q,...FERRY_SEGMENT))<.75||land.some(poly=>inPolygon(q,poly)))}
export function groundRoute(from,to){if(!walkable(to))return null;
 const segmentClear=(a,b)=>{const count=Math.max(2,Math.ceil(distance(a,b)*3));for(let i=0;i<=count;i++)if(!walkable(p(a.x+(b.x-a.x)*i/count,a.y+(b.y-a.y)*i/count)))return false;return true};
 if(segmentClear(from,to))return [to];const route=roadRoute(from,to,{ferry:true});return route.length&&segmentClear(from,route[0])&&segmentClear(route.at(-1),to)?[...route,to]:null;
}
export function roadPathFrom(from,to){
 const seg=ROAD_SEGMENTS.reduce((a,b)=>distance(from,projection(from,...a))<=distance(from,projection(from,...b))?a:b);
 const start=projection(from,...seg),goal=ROAD_NODES[nearestNode(to)];
 const candidates=seg.map(end=>{const route=roadRoute(end,goal);return route.length?[start,...route]:null}).filter(Boolean);if(!candidates.length)return [start];
 const length=route=>route.slice(1).reduce((sum,q,i)=>sum+distance(route[i],q),distance(from,route[0]));
 return candidates.sort((a,b)=>length(a)-length(b))[0];
}
export function destinationByPoint(q,tolerance=5){return Object.entries(DESTINATION_LAYOUT).map(([id,a])=>({id,...a,d:distance(q,a.anchor)})).sort((a,b)=>a.d-b.d).find(a=>a.d<tolerance)||null}

export function validateIllustratedPositions(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.entries(v).some(([id,q])=>!['adult1','adult2','older','younger'].includes(id)||!q||Object.keys(q).length!==2||!walkable(q)))throw Error('Positions de la carte illustrée invalides');return v}
