import {newTraffic,advanceTraffic,trafficComplete,trafficSignal,trafficPosition} from './drive-traffic.mjs';
import {drawCockpit, cockpitGuidance, wheelSteering, drawDriveMiniMap, rearCameraActive} from './drive-cockpit.mjs';
// One original vehicle drawing for the repair puzzle, interactive cutaway,
// and the player's overhead car. No real-world repair instructions.
export const VEHICLES=Object.freeze([
 {id:'city',name:'Citadine',color:'#f09942',dark:'#b35b24',roof:'city'},
 {id:'terrain',name:'Tout-terrain',color:'#4eaa7a',dark:'#28634c',roof:'terrain'},
 {id:'sport',name:'Sportive',color:'#4195cf',dark:'#205c95',roof:'sport'}
].map(Object.freeze));
export const CAR_PARTS=Object.freeze([
 ['Carrosserie','La carrosserie protège les passagers.'],
 ['Roue avant','La roue avant est près du capot.'],['Roue arrière','La roue arrière est près du coffre.'],
 ['Phare','Le phare éclaire la route devant la voiture.'],['Volant','Le volant permet de choisir la direction.'],
 ['Moteur','Le moteur fournit l’énergie qui permet de faire avancer la voiture.'],
 ['Batterie','La batterie fournit de l’électricité à différents équipements.'],
 ['Pare-brise','Le pare-brise protège les occupants et permet de voir la route.'],
 ['Siège','Le siège permet au passager de s’installer.']
].map(Object.freeze));
export const CAR_SLOTS=Object.freeze([
 {x:50,y:44,w:72,h:62},{x:72,y:74,w:18,h:34},{x:28,y:74,w:18,h:34},
 {x:83,y:44,w:10,h:17},{x:59,y:29,w:11,h:18},{x:74,y:37,w:15,h:20},
 {x:65,y:51,w:10,h:16},{x:67,y:20,w:13,h:21},{x:43,y:34,w:13,h:24}
].map(Object.freeze));
export const repairCount=level=>[5,7,9][Math.max(0,Math.min(2,Math.trunc(level)||0))];
const getVehicle=id=>VEHICLES.find(v=>v.id===id)||VEHICLES[0];
// Small, versioned, per-profile garage preferences. Old saves need no migration.
export const GARAGE_PAINTS=Object.freeze({
 original:{name:'Couleur d’origine'},red:{name:'Rouge',color:'#d7534b',dark:'#963732'},blue:{name:'Bleu',color:'#4298ce',dark:'#235c8d'},green:{name:'Vert',color:'#4eaa7a',dark:'#28634c'},yellow:{name:'Jaune',color:'#e4b83a',dark:'#a17b23'},purple:{name:'Violet',color:'#9b78c7',dark:'#684b90'},white:{name:'Blanc',color:'#e2e8e4',dark:'#a5b0aa'}
});
export const GARAGE_RIMS=Object.freeze({classic:'Classiques',sport:'Sport',star:'Étoile'});
export const GARAGE_MISSIONS=Object.freeze({wheel:'La roue abîmée',light:'Le phare éteint',wash:'La voiture boueuse',window:'La vitre sale'});
const garageIds=VEHICLES.map(v=>v.id);
const own=(o,k)=>Object.hasOwn(o,k);
export function newGarageProfile(){return {schema:1,selected:'city',cars:{},completed:[]}}
export function validateGarageProfile(p){
 if(!p||p.schema!==1||Object.keys(p).length!==4||!garageIds.includes(p.selected)||!p.cars||typeof p.cars!=='object'||Array.isArray(p.cars)||!Array.isArray(p.completed)||new Set(p.completed).size!==p.completed.length||p.completed.some(m=>!own(GARAGE_MISSIONS,m)))throw Error('Garage invalide');
 for(const [id,c] of Object.entries(p.cars)){if(!garageIds.includes(id)||!c||Object.keys(c).length!==3||!own(GARAGE_PAINTS,c.paint)||!own(GARAGE_RIMS,c.rims)||typeof c.stripes!=='boolean')throw Error('Personnalisation invalide')}
 return p
}
export function garageCarOptions(p,id=p.selected){validateGarageProfile(p);if(!garageIds.includes(id))throw Error('Véhicule inconnu');return p.cars[id]||{paint:'original',rims:'classic',stripes:false}}
export function selectGarageVehicle(p,id){validateGarageProfile(p);if(!garageIds.includes(id))throw Error('Véhicule inconnu');return {...p,selected:id}}
export function customizeGarage(p,id,patch){const options={...garageCarOptions(p,id),...patch};return validateGarageProfile({...p,selected:id,cars:{...p.cars,[id]:options}})}
export function recordGarageMission(p,id){validateGarageProfile(p);if(!own(GARAGE_MISSIONS,id))throw Error('Mission inconnue');return {...p,completed:[...new Set([...p.completed,id])]}}
export function configuredVehicle(p,id=p.selected){const base=getVehicle(id),options=garageCarOptions(p,id),paint=GARAGE_PAINTS[options.paint];return {...base,...(paint.color?{color:paint.color,dark:paint.dark}:{}),...options}}
function path(ctx,points,fill,stroke='#263d44',width=.85){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()
}
function oval(ctx,x,y,rx,ry,fill,stroke='#263d44',width=.6){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
export function drawCarPart(ctx,i,vehicle=VEHICLES[0],count=9){
 const v=typeof vehicle==='string'?getVehicle(vehicle):vehicle;
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 if(i===0){
  const high=v.roof==='terrain'?15:v.roof==='sport'?25:19;
  const g=ctx.createLinearGradient(0,high,0,71);g.addColorStop(0,v.color);g.addColorStop(.65,v.color);g.addColorStop(1,v.dark);
  // Real arch openings are drawn around the wheels; no wheels are baked into the body.
  ctx.beginPath();ctx.moveTo(15,61);ctx.lineTo(17,44);ctx.lineTo(25,40);ctx.lineTo(34,high+7);ctx.quadraticCurveTo(45,high,55,high+2);ctx.lineTo(63,high+6);ctx.lineTo(70,36);ctx.lineTo(83,40);ctx.quadraticCurveTo(85,48,85,61);ctx.lineTo(81,69);ctx.lineTo(80,69);ctx.ellipse(72,74,8.5,17,0,Math.PI,0);ctx.lineTo(36.5,69);ctx.ellipse(28,74,8.5,17,0,Math.PI,0);ctx.lineTo(19,69);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#263d44';ctx.lineWidth=1;ctx.stroke();
  const glass='#c9e6ef';
  path(ctx,[[31,39],[37,high+9],[46,high+7],[46,39]],glass);
  path(ctx,[[48,39],[48,high+7],[58,high+9],[65,39]],count>=9?'#d8edf0':glass);
  ctx.strokeStyle=v.dark;ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(47,40);ctx.lineTo(47,65);ctx.moveTo(65,40);ctx.lineTo(64,65);ctx.stroke();
  ctx.fillStyle='#edf4f0';ctx.fillRect(43,44,3.8,1.3);ctx.fillRect(60,44,3.8,1.3);
  ctx.fillStyle='#ca493e';ctx.fillRect(15.7,46,3,7);if(v.stripes){ctx.fillStyle='#fff5d5';ctx.fillRect(20,59,61,2);ctx.fillRect(20,63,61,1.3)}
  if(count>=7){ctx.fillStyle='#d5e0dc';ctx.fillRect(65,39,14,17);ctx.strokeStyle='#50706d';ctx.strokeRect(65,39,14,17)}
  if(count<9){ctx.fillStyle='#54646c';ctx.fillRect(41,32,5,7)}
 }else if(i===1||i===2){
  const x=i===1?72:28;oval(ctx,x,74,8,16,'#202b34');oval(ctx,x,74,5.1,10.2,'#bfc9ce');oval(ctx,x,74,2.1,4.2,'#6f8a93');
  const spokes=v.rims==='sport'?7:v.rims==='star'?5:4;for(let j=0;j<spokes;j++){const a=j*Math.PI*2/spokes;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*2,74+Math.sin(a)*4);ctx.lineTo(x+Math.cos(a)*4.5,74+Math.sin(a)*9);ctx.strokeStyle='#627883';ctx.lineWidth=.9;ctx.stroke()}
 }else if(i===3){path(ctx,[[79,39],[86,42],[86,48],[80,48]],'#fff0ab','#70868b');ctx.fillStyle='#fffdf2';ctx.fillRect(81,42,3,2)}
 else if(i===4){oval(ctx,59,29,4.2,8.4,'#293943');oval(ctx,59,29,2.8,5.6,'#b8d7dc');ctx.strokeStyle='#293943';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(55,29);ctx.lineTo(63,29);ctx.moveTo(59,29);ctx.lineTo(59,36);ctx.stroke()}
 else if(i===5){path(ctx,[[67,31],[79,31],[80,44],[68,44]],'#71858b');ctx.fillStyle='#aabec3';for(let j=0;j<3;j++)ctx.fillRect(69+j*3,33,2,8);ctx.fillStyle='#334a50';ctx.fillRect(71,29,6,3)}
 else if(i===6){path(ctx,[[60,44],[69,44],[69,57],[60,57]],'#415861');ctx.fillStyle='#bf4544';ctx.fillRect(61,42,2,3);ctx.fillStyle='#26343b';ctx.fillRect(66,42,2,3);ctx.fillStyle='#e7e9df';ctx.fillRect(61,48,7,4)}
 else if(i===7){path(ctx,[[62,11],[70,32],[66,32],[59,13]],'#9bcbdc','#3e6e7c');ctx.strokeStyle='#f6fbfb';ctx.beginPath();ctx.moveTo(62,15);ctx.lineTo(67,28);ctx.stroke()}
 else if(i===8){path(ctx,[[39,25],[44,25],[46,36],[49,41],[39,41]],'#697f88');ctx.fillStyle='#c1cdd0';ctx.fillRect(40,26,2,11)}
 ctx.restore()
}
export function vehiclePartCanvas(i,vehicle,count){
 const p=CAR_SLOTS[i],c=document.createElement('canvas');c.width=Math.round(p.w*6);c.height=Math.round(p.h*3);c.className='garage-part-art';c.setAttribute('aria-hidden','true');
 const ctx=c.getContext('2d');ctx.scale(c.width/p.w,c.height/p.h);ctx.translate(-p.x+p.w/2,-p.y+p.h/2);drawCarPart(ctx,i,vehicle,count);return c
}
export function vehicleOutlineCanvas(vehicle,count){
 const c=document.createElement('canvas');c.width=640;c.height=320;c.className='garage-outline';c.setAttribute('aria-hidden','true');const ctx=c.getContext('2d');ctx.scale(6.4,3.2);ctx.globalAlpha=.22;for(let i=0;i<count;i++)drawCarPart(ctx,i,vehicle,count);return c
}
export function mountCarExplore(root,{back,valid=()=>true,speak=()=>{},garage=newGarageProfile(),saveGarage=()=>{}}){
 let dead=false,vehicle=configuredVehicle(garage),last='',selectedPart=null,stage=null;const alive=()=>!dead&&valid()&&root.isConnected;
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n};
 const button=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(alive())fn()};return b};
 root.classList.add('car-explore');el('h2','Découvre ta voiture');button(root,'Retour au garage',back);
 const picker=el('div');picker.className='garage-car-picker';for(const v of VEHICLES)button(picker,v.name,()=>{try{const next=selectGarageVehicle(garage,v.id);saveGarage(next);garage=next;vehicle=configuredVehicle(garage);render()}catch(e){info.textContent=e.message}}).dataset.car=v.id;
 stage=el('div');const info=el('p','Touche une pièce pour découvrir son rôle.');info.setAttribute('aria-live','polite');button(root,'Écouter Rex',()=>speak(last||info.textContent));
 function choosePart(i){selectedPart=i;last=CAR_PARTS[i][1];info.textContent=last;speak(last);render()}
 function render(){stage.replaceChildren();const board=el('div','',stage);board.className='garage-explore-board';const c=el('canvas','',board);c.width=640;c.height=320;const ctx=c.getContext('2d');ctx.scale(6.4,3.2);for(let i=0;i<CAR_PARTS.length;i++)drawCarPart(ctx,i,vehicle,9);if(selectedPart!==null){const p=CAR_SLOTS[selectedPart];ctx.strokeStyle='#fcdb4b';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h,2);ctx.stroke()}c.onclick=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*100/r.width,y=(e.clientY-r.top)*100/r.height;const hits=CAR_SLOTS.map((p,i)=>({...p,i})).filter(p=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.y-y)<=p.h/2).sort((a,b)=>a.w*a.h-b.w*b.h);if(hits.length)choosePart(hits[0].i)};const buttons=el('div','',stage);buttons.className='garage-part-list';for(let i=0;i<CAR_PARTS.length;i++){const b=button(buttons,CAR_PARTS[i][0],()=>choosePart(i));b.dataset.carPart=String(i);b.setAttribute('aria-pressed',String(selectedPart===i))};picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.car===vehicle.id)))}
 render();return ()=>{dead=true;root.classList.remove('car-explore')}
}
// Original low-speed driving missions. Geometry uses an overhead toy road.
const roundCentre=[485,250],roundRadius=126;
const arcPoints=Array.from({length:13},(_,i)=>{const a=(180-i*15)*Math.PI/180;return [roundCentre[0]+roundRadius*Math.cos(a),roundCentre[1]+roundRadius*Math.sin(a)]});
export const DRIVE_COURSES=[
 {name:'Premiers mètres',points:[[100,245],[800,245]],width:108,checkpoints:[[350,245],[620,245]],park:[780,245],stop:null},
 {name:'Le village',points:[[100,390],[700,390],[700,125]],width:102,checkpoints:[[420,390],[700,350],[700,225]],park:[700,145],stop:[540,390]},
 {name:'Le grand circuit',points:[[110,390],[760,390],[760,100],[150,100],[150,245]],width:98,checkpoints:[[410,390],[760,300],[600,100],[280,100]],park:[150,225],stop:[760,180]},
 {name:'Livraison à l’école',points:[[100,365],[430,365],[430,145],[795,145]],branches:[[[430,365],[795,365]],[[430,145],[430,66]]],width:100,checkpoints:[[300,365],[430,285],[430,180],[650,145]],park:[780,145],stop:[375,365],objective:'Apporte les livres à l’école.',destination:'school',rules:[{id:'school-light',type:'light',point:[430,245],direction:[0,-1]},{id:'school-crossing',type:'crossing',point:[545,145],direction:[1,0]}],places:[{x:645,y:56,label:'ÉCOLE',color:'#dca269'},{x:651,y:269,label:'GARAGE',color:'#8db2bd'}]},
 {name:'Le rond-point',points:[[105,250],[305,250],...arcPoints.slice(0,7),[660,250],[800,250]],branches:[arcPoints.slice(6),[[485,124],[485,54]],[[485,376],[485,451]]],width:92,checkpoints:[[280,250],[390,333],[485,376],[573,339],[690,250]],park:[780,250],stop:[303,250],roundabout:true,objective:'Rejoins la place du village par le rond-point.',destination:'village',places:[{x:666,y:78,label:'VILLAGE',color:'#d2a27b'}]},
 {name:'Mission au port de pêche',objective:'Apporte une caisse vide au port de pêche.',destination:'fishing',points:[[100,350],[730,350],[730,120]],branches:[[[414,350],[414,92]]],width:100,checkpoints:[[285,350],[580,350],[730,280],[730,180]],park:[730,138],stop:null,rules:[{id:'port-light',type:'light',point:[414,350],direction:[1,0]},{id:'port-crossing',type:'crossing',point:[730,245],direction:[0,-1]}],places:[{x:580,y:80,label:'PORT',color:'#88b5bd'},{x:500,y:193,label:'MARCHÉ',color:'#dca269'}]},
 {name:'Retour au laboratoire',objective:'Rapporte le matériel au laboratoire.',destination:'science',points:[[110,130],[405,130],[405,380],[795,380]],branches:[[[405,130],[795,130]],[[405,380],[260,380]]],width:98,checkpoints:[[270,130],[405,240],[405,330],[690,380]],park:[780,380],stop:null,rules:[{id:'lab-light',type:'light',point:[350,130],direction:[1,0]},{id:'lab-crossing',type:'crossing',point:[610,380],direction:[1,0]}],places:[{x:700,y:260,label:'LABO',color:'#a9baa1'},{x:160,y:260,label:'MAISON',color:'#d5b08b'}]}
];
export const DRIVE_VARIANTS=4;
const variantCache=new Map();
export function selectDriveCourse(level=0,variant=0){
 level=Math.max(0,Math.min(DRIVE_COURSES.length-1,Math.trunc(level)||0));variant=((Math.trunc(variant)||0)%DRIVE_VARIANTS+DRIVE_VARIANTS)%DRIVE_VARIANTS;
 const base=DRIVE_COURSES[level];if(!variant)return base;const key=level+':'+variant;if(variantCache.has(key))return variantCache.get(key);
 let course;
 if(level===0){
  const paths=[null,[[100,335],[440,335],[620,220],[800,220]],[[100,145],[380,145],[580,275],[800,275]],[[100,275],[340,275],[520,185],[660,250],[800,250]]],points=paths[variant];
  course={...base,name:['','La petite côte','Le chemin du lac','La promenade'][variant],points,checkpoints:points.slice(1,-1),park:[780,points.at(-1)[1]]};
 }else{
  const sx=variant===1?1:variant===2?.86:.93,flip=variant===1||variant===3,sy=flip?-1:1;
  const point=([x,y])=>[450+(x-450)*sx,250+(y-250)*sy],dir=([x,y])=>{const n=Math.hypot(x*sx,y*sy);return [x*sx/n,y*sy/n]};
  const stops=level===5?[[270,350],[590,350]]:level===6?[[230,130],[405,280]]:base.stop?[base.stop]:[];
  course={...base,name:base.name+['',' · retour',' · autre trajet',' · détour'][variant],points:base.points.map(point),branches:(base.branches||[]).map(p=>p.map(point)),checkpoints:base.checkpoints.map(point),park:point(base.park),stop:stops.length?point(stops[0]):null,stops:stops.map(point),rules:(base.rules||[]).map(r=>({...r,point:point(r.point),direction:dir(r.direction)})),places:(base.places||[]).map(p=>{const [x,y]=point([p.x,p.y]);return {...p,x,y}}),...(base.roundabout?{roundaboutCentre:point(roundCentre),roundaboutScale:sx}:{})};
 }
 variantCache.set(key,course);return course;
}
export function newDriveProgress(){return {level:0,completed:0,streak:0}}
export function validateDriveProgress(p){if(!p||!Number.isInteger(p.level)||p.level<0||p.level>=DRIVE_COURSES.length||!Number.isInteger(p.completed)||p.completed<0||p.completed>100000||(p.streak!==undefined&&(!Number.isInteger(p.streak)||p.streak<0||p.streak>2)))throw Error('Progression de conduite invalide');return p}
export function completeDrive(p,result){
 validateDriveProgress(p);if(!result||!Number.isInteger(result.safetyErrors)||result.safetyErrors<0||!Number.isInteger(result.minorErrors)||result.minorErrors<0||!Number.isFinite(result.travelled)||result.travelled<0||!Number.isFinite(result.routeLength)||result.routeLength<=0)throw Error('Bilan de conduite invalide');
 let {level,streak=0}=p;
 if(result.travelled>2*result.routeLength||result.safetyErrors>=3){level=Math.max(0,level-1);streak=0}
 else if(result.safetyErrors===0&&result.minorErrors<=2){if(++streak===3){level=Math.min(DRIVE_COURSES.length-1,level+1);streak=0}}
 else streak=0;
 return {level,completed:Math.min(100000,p.completed+1),streak};
}
export function courseStops(course){return course.stops??(course.stop?[course.stop]:[])}
export function driveRouteLength(c){return c.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-c.points[i][0],p[1]-c.points[i][1]),0)}
export function driveOutcome(s){
 const safety=new Set(s.safetyErrors||[]);
 courseStops(s.course).forEach((_,i)=>{if(!(s.stopsDone?.[i]??s.stopDone))safety.add('stop:'+i)});
 for(const r of s.course.rules||[]){const t=s.traffic?.[r.id];if(!t?.passed||t.unsafeAttempted)safety.add(r.type+':'+r.id)}
 return {safetyErrors:safety.size,minorErrors:s.minorErrors||0,travelled:s.travelled||0,routeLength:driveRouteLength(s.course)};
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segmentDistance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
export function roadPaths(course){return [course.points,...(course.branches||[])]}
function roadDistance(course,x,y){return Math.min(...roadPaths(course).flatMap(points=>points.slice(1).map((b,i)=>segmentDistance(x,y,points[i],b))))}
export function onRoad(course,x,y){return roadDistance(course,x,y)<=course.width/2-(course.limits?.margin??13)}
export const CAR_SHOULDER=22;
export function driveZone(course,x,y,tolerance=0){
 const d=roadDistance(course,x,y);
 if(tolerance>0){if(d<=course.width/2)return 'road';if(d<=course.width/2+tolerance)return 'shoulder';return 'outside'}
 return d<=course.width/2-(course.limits?.margin??13)?'road':'outside';
}
function stopDistance(c,x,y,tolerance,stop=c.stop){
 if(!tolerance)return distance([x,y],stop);
 const a=c.points.slice(0,-1).findIndex((p,i)=>segmentDistance(...stop,p,c.points[i+1])<2);
 if(a<0)return distance([x,y],stop);
 const p=c.points[a],q=c.points[a+1],len=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/len,dy=(q[1]-p[1])/len;
 const rx=x-stop[0],ry=y-stop[1];
 return Math.abs(-rx*dy+ry*dx)<=c.width/2+tolerance ? Math.abs(rx*dx+ry*dy):Infinity;
}
export function newDrive(level=0,variant=0){const course=selectDriveCourse(level,variant);return {course,x:course.points[0][0],y:course.points[0][1],angle:0,speed:0,clock:0,shoulderTolerance:CAR_SHOULDER,traffic:newTraffic(course),checkpoint:0,stopsDone:courseStops(course).map(()=>false),stopDone:!courseStops(course).length,safetyErrors:[],minorErrors:0,travelled:0,boundaryBlocked:false,done:false,message:''}}
export function driveStep(s,keys,delta){
 if(s.done)return s;const dt=Math.max(0,Math.min(.05,delta)),c=s.course;let next={...s,clock:(s.clock||0)+dt,message:''};
 const brake=keys.brake,reverse=keys.reverse,accel=keys.accel&&!reverse,limits=c.limits||{},tolerance=s.shoulderTolerance||0;
 next.speed=brake?s.speed*Math.max(0,1-12*dt):Math.max(-(limits.reverse??55),Math.min(limits.forward??115,s.speed+(accel?(limits.acceleration??115):reverse?-90:0)*dt));
 if(!accel&&!reverse&&!brake)next.speed*=Math.max(0,1-2.5*dt);
 if(Math.abs(next.speed)<1)next.speed=0;
 const buttons=(keys.right?1:0)-(keys.left?1:0);const turn=buttons||Math.max(-1,Math.min(1,Number.isFinite(keys.steer)?keys.steer:0));if(Math.abs(next.speed)>3)next.angle+=turn*dt*(limits.turn??2.15)*Math.sign(next.speed);
 let x=s.x+Math.cos(next.angle)*next.speed*dt,y=s.y+Math.sin(next.angle)*next.speed*dt;
 let zone=driveZone(c,x,y,tolerance);
 if(tolerance&&(zone==='shoulder'||driveZone(c,s.x,s.y,tolerance)==='shoulder')){
  next.speed=Math.max(-36,Math.min(48,next.speed));x=s.x+Math.cos(next.angle)*next.speed*dt;y=s.y+Math.sin(next.angle)*next.speed*dt;zone=driveZone(c,x,y,tolerance);
 }
 if(zone==='outside'){next.speed=0;next.message='Tu es un peu trop loin. Tourne doucement ou recule.';if(tolerance){next.minorErrors=(s.minorErrors||0)+(s.boundaryBlocked?0:1);next.boundaryBlocked=true}}
 else{next.x=x;next.y=y;if(tolerance&&Math.hypot(x-s.x,y-s.y)>.01)next.boundaryBlocked=false;if(zone==='shoulder')next.message='Pas grave ! Reviens tranquillement sur la route.'}
 if(tolerance){
  const stops=courseStops(c),done=[...(s.stopsDone??stops.map(()=>s.stopDone))],safety=new Set(s.safetyErrors||[]);
  for(let i=0;i<stops.length;i++){if(done[i])continue;const d=stopDistance(c,next.x,next.y,tolerance,stops[i]);
   if(d<42){if(Math.abs(next.speed)<4&&(brake||!accel&&!reverse)){done[i]=true;next.message='Bravo, arrêt respecté !'}else next.message='STOP : freine et arrête-toi.'}
   if(!done[i]&&d<20&&Math.abs(next.speed)>=4){safety.add('stop:'+i);next.x=s.x;next.y=s.y;next.speed=0;next.message='Attention au STOP ! Arrête-toi avant de repartir.'}
  }
  next.stopsDone=done;next.stopDone=done.every(Boolean);next.safetyErrors=[...safety];
 }else{
  if(!next.stopDone&&stopDistance(c,next.x,next.y,tolerance)<42){
   if(Math.abs(next.speed)<4&&(brake||!accel&&!reverse)){next.stopDone=true;next.message='Bravo, arrêt respecté !'}else next.message='STOP : freine et arrête-toi.'
  }
  if(!next.stopDone&&c.stop&&stopDistance(c,next.x,next.y,tolerance)<20&&Math.abs(next.speed)>=4){next.x=s.x;next.y=s.y;next.speed=0;next.message='STOP : arrête-toi avant de repartir.'}
 }
 next=advanceTraffic(s,next,dt);
 if(tolerance)next.travelled=(s.travelled||0)+Math.hypot(next.x-s.x,next.y-s.y);
 const cp=c.checkpoints[next.checkpoint];if(cp&&distance([next.x,next.y],cp)<43){next.checkpoint++;if(!next.message)next.message='Point de passage validé !'}
 const parked=distance([next.x,next.y],c.park)<(tolerance?44:30),allPoints=next.checkpoint===c.checkpoints.length,allRules=next.stopDone&&trafficComplete(next);
 if(parked){
  if(allPoints&&(tolerance||allRules)&&Math.abs(next.speed)<4&&(!tolerance||brake||!accel&&!reverse)){next.done=true;next.speed=0;next.message='Bravo, tu as terminé le parcours !'}
  else if(allPoints&&(tolerance||allRules))next.message='Freine pour te garer.';
  else next.message='Suis tous les points et respecte les règles de la route.';
 }
 return next;
}
const TREE_CACHE=new WeakMap();
function courseTrees(c){if(!TREE_CACHE.has(c)){const trees=[];for(let i=0;i<36;i++){const x=28+(i*137)%845,y=24+(i*97)%452;if(!roadPaths(c).some(points=>points.slice(1).some((b,j)=>segmentDistance(x,y,points[j],b)<c.width/2+26)))trees.push([x,y])}TREE_CACHE.set(c,trees)}return TREE_CACHE.get(c)}
function drawTrafficMap(ctx,s){
 const c=s.course;
 for(const rule of c.rules||[]){const [x,y]=rule.point,[dx,dy]=rule.direction,state=trafficSignal(rule,s.traffic?.[rule.id]);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  if(rule.type==='crossing'){ctx.fillStyle='#fff9e6';for(let i=-c.width/2+9;i<c.width/2-5;i+=12)ctx.fillRect(-14,i,28,6)}
  else{ctx.fillStyle='#fff9e6';ctx.fillRect(-12,-c.width/2+3,4,c.width-6)}
  ctx.restore();const sx=x-dy*(c.width/2+13),sy=y+dx*(c.width/2+13);
  ctx.fillStyle='#31484f';ctx.fillRect(sx-8,sy-19,16,38);
  if(rule.type==='light'){['red','amber','green'].forEach((k,i)=>{ctx.beginPath();ctx.arc(sx,sy-12+i*12,5,0,Math.PI*2);ctx.fillStyle=k===state?({red:'#ff5250',amber:'#ffc74c',green:'#56f595'})[k]:'#667579';ctx.fill()})}
  else{ctx.fillStyle='#3d79a2';ctx.fillRect(sx-11,sy-11,22,22);ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('↟',sx,sy);if(state==='walking'){const [px,py]=trafficPosition(rule,s.traffic?.[rule.id]);ctx.fillStyle='#283c51';ctx.fillRect(px-3,py+4,6,9);ctx.fillStyle='#e7bb55';ctx.fillRect(px-5,py-5,10,11);ctx.fillStyle='#b98157';ctx.beginPath();ctx.arc(px,py-8,5,0,Math.PI*2);ctx.fill()}}
 }
}
export function mountDriving(root,{back,valid=()=>true,vehicle=null,load=()=>newDriveProgress(),save=()=>{},speak=()=>{},garage=newGarageProfile(),saveGarage=()=>{},onVisit=null}){
 let dead=false,running=false,frame=0,last=0,keys={},s,car=configuredVehicle(garage,vehicle||garage.selected),progress=validateDriveProgress(load()),announced='',saveFailed=false,view='cockpit',lights=false,indicator='',wheelPointer=null,wheelTurn=0,visualTurn=0,nextTimer=0;
 const alive=()=>!dead&&valid()&&root.isConnected;
 const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t)n.textContent=t;p.append(n);return n};
 const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=()=>{if(alive())fn()};return b};
 root.classList.add('garage-driving');el('h2','Au volant');const nav=el('div');nav.className='garage-drive-nav';btn(nav,'Retour au garage',back);const switchView=btn(nav,'Vue du dessus',()=>{view=view==='map'?'cockpit':'map';wheelPointer=null;wheelTurn=0;visualTurn=0;switchView.textContent=view==='map'?'Vue conducteur':'Vue du dessus';switchView.setAttribute('aria-pressed',String(view==='cockpit'));board.setAttribute('aria-label',view==='cockpit'?'Vue depuis le siège du conducteur, glisse le volant pour tourner':'Circuit de conduite vu du dessus');if(view==='cockpit')speak('Glisse le volant vers la gauche ou la droite pendant que tu accélères.');draw()});switchView.dataset.driveView='toggle';switchView.setAttribute('aria-pressed','true');
 const cars=el('div');cars.className='garage-car-picker';for(const v of VEHICLES)btn(cars,v.name,()=>{try{const selected=selectGarageVehicle(garage,v.id);saveGarage(selected);garage=selected;car=configuredVehicle(garage);draw();cars.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.car===v.id)))}catch(e){message.textContent=e.message}}).dataset.car=v.id;
 const level=el('p','');level.className='garage-drive-level';const frameBox=el('div');frameBox.className='garage-drive-frame';const stage=el('div','',frameBox);stage.className='garage-drive-stage';const board=el('canvas','',stage);board.width=900;board.height=500;board.className='garage-drive-board';board.setAttribute('aria-label','Vue depuis le siège du conducteur : glisse le volant pour tourner');board.setAttribute('role','img');
 const message=el('p','');message.setAttribute('aria-live','polite');message.className='garage-drive-status';
 const actions=el('div','',stage);actions.className='garage-drive-actions';
 const steering=el('div','',actions);steering.className='garage-steering-controls';const pedals=el('div','',actions);pedals.className='garage-pedal-controls';
 const control=(parent,name,label,short,cls)=>{const b=btn(parent,short,()=>{});b.dataset.drive=name;b.className=cls||'';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');b.style.touchAction='none';let pointer=null;b.onpointerdown=e=>{if(!alive()||s.done||pointer!==null)return;e.preventDefault();pointer=e.pointerId;keys[name]=true;try{b.setPointerCapture(e.pointerId)}catch{};b.setAttribute('aria-pressed','true');start()};const release=e=>{if(e.pointerId!==pointer)return;pointer=null;keys[name]=false;b.setAttribute('aria-pressed','false')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;b.resetDrivePointer=()=>{pointer=null;b.setAttribute('aria-pressed','false')};return b};
 control(steering,'left','Tourner à gauche','←','drive-left');control(steering,'right','Tourner à droite','→','drive-right');control(pedals,'reverse','Reculer','Reculer','drive-reverse');control(pedals,'brake','Freiner','Frein','drive-brake');control(pedals,'accel','Accélérer','Gaz','drive-accel');
 const hint=el('div','',stage);hint.className='garage-drive-hint';hint.setAttribute('aria-hidden','true');
 const mini=el('canvas','',stage);mini.width=270;mini.height=150;mini.className='garage-drive-minimap';mini.setAttribute('role','img');mini.setAttribute('aria-label','Plan du parcours complet, avec la voiture, les points de passage et le parking');const miniCtx=mini.getContext('2d');
 const options=el('div');options.className='garage-drive-options';
 const accessory=(name,label,fn)=>{const b=btn(options,label,fn);b.dataset.driveAccessory=name;b.setAttribute('aria-pressed','false');return b};
 const lightButton=accessory('lights','Phares',()=>{lights=!lights;lightButton.setAttribute('aria-pressed',String(lights));draw()});
 const leftSignal=accessory('left','Clignotant gauche',()=>changeIndicator('left')),rightSignal=accessory('right','Clignotant droit',()=>changeIndicator('right'));
 function changeIndicator(side){indicator=indicator===side?'':side;leftSignal.setAttribute('aria-pressed',String(indicator==='left'));rightSignal.setAttribute('aria-pressed',String(indicator==='right'));draw()}
 board.style.touchAction='none';
 function wheelInput(e){const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*900/r.width;wheelTurn=wheelSteering(x);visualTurn=wheelTurn;draw()}
 board.onpointerdown=e=>{if(view!=='cockpit'||!alive()||s.done||wheelPointer!==null)return;const r=board.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(y<.67||x<.28||x>.72)return;e.preventDefault();wheelPointer=e.pointerId;try{board.setPointerCapture(e.pointerId)}catch{};wheelInput(e);start()};
 board.onpointermove=e=>{if(e.pointerId===wheelPointer)wheelInput(e)};
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===wheelPointer){wheelPointer=null;wheelTurn=0;visualTurn=0;draw()}};
btn(options,'Écouter Rex',()=>speak(message.textContent||'Accélère et tourne. Freine dans la zone de stationnement.'));const pause=btn(options,'Pause',()=>{running?halt():start()});btn(options,'Recommencer',()=>{if(!saveFailed)reset(progress.level)});const next=btn(options,'Circuit suivant',()=>{if(saveFailed)commit();if(!saveFailed)reset(progress.level)});next.dataset.driveNext='true';next.hidden=true;const visitLabels={school:'Visiter l’école',village:'Explorer le village',fishing:'Visiter le port de pêche',science:'Visiter le laboratoire'};const visit=onVisit?btn(options,'Visiter',()=>{if(s.done&&!saveFailed&&s.course.destination)onVisit(s.course.destination)}):null;if(visit){visit.hidden=true;visit.dataset.driveVisit='true'}
 const ctx=board.getContext('2d');
 function announce(t){if(!t||t===announced)return;announced=t;message.textContent=t;if(alive())speak(t)}
 function draw(){
  if(!s)return;const c=s.course,rear=rearCameraActive(s,keys);const guidance=rear?{direction:'reverse',label:'↶ Marche arrière'}:cockpitGuidance(s);hint.textContent=guidance.label;hint.dataset.direction=guidance.direction;hint.hidden=view!=='cockpit'||s.done;mini.hidden=view!=='cockpit';if(view==='cockpit'){drawDriveMiniMap(miniCtx,s,car);mini.dataset.x=String(s.x);mini.dataset.y=String(s.y);mini.dataset.checkpoint=String(s.checkpoint)}board.dataset.camera=view==='map'?'map':rear?'rear':'front';board.dataset.zone=driveZone(c,s.x,s.y,s.shoulderTolerance);root.dataset.driveView=view;board.dataset.view=view;board.dataset.wheel=String(visualTurn);board.dataset.lights=String(lights);board.dataset.indicator=indicator;
  if(view==='cockpit'){drawCockpit(ctx,s,car,{steer:visualTurn,lights,indicator,trees:courseTrees(c),rear})}else{ctx.clearRect(0,0,900,500);ctx.fillStyle='#8cba79';ctx.fillRect(0,0,900,500);
  // Village details remain outside the navigable road.
  for(const [x,y] of courseTrees(c)){ctx.fillStyle='#6b864c';ctx.beginPath();ctx.arc(x+5,y+5,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#477844';ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a4cc80';ctx.beginPath();ctx.arc(x-4,y-5,8,0,Math.PI*2);ctx.fill()}
  ctx.lineJoin='round';ctx.lineCap='round';const road=()=>{ctx.beginPath();for(const points of roadPaths(c))points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))};road();ctx.strokeStyle='#eee3c5';ctx.lineWidth=c.width+13;ctx.stroke();ctx.strokeStyle='#66777a';ctx.lineWidth=c.width;ctx.stroke();ctx.setLineDash([17,17]);ctx.strokeStyle='#f3e8c1';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);
  if(c.roundabout){ctx.fillStyle='#5e925b';ctx.beginPath();ctx.ellipse(...(c.roundaboutCentre||roundCentre),67*(c.roundaboutScale||1),67,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f5e1b4';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#e7e2c2';ctx.textAlign='center';ctx.font='bold 14px sans-serif';ctx.fillText('ROND-POINT',...(c.roundaboutCentre||roundCentre))}
  for(const p of c.places||[]){ctx.fillStyle='#5d704c55';ctx.fillRect(p.x-42,p.y-17,91,58);ctx.fillStyle=p.color;ctx.fillRect(p.x-40,p.y-20,80,54);ctx.fillStyle='#8c5142';ctx.beginPath();ctx.moveTo(p.x-48,p.y-20);ctx.lineTo(p.x,p.y-40);ctx.lineTo(p.x+48,p.y-20);ctx.closePath();ctx.fill();ctx.fillStyle='#e6f4fb';for(const dx of [-28,17])ctx.fillRect(p.x+dx,p.y-9,15,17);ctx.fillStyle='#57483e';ctx.fillRect(p.x-7,p.y+9,14,25);ctx.fillStyle='#fff7e0';ctx.fillRect(p.x-39,p.y+35,78,19);ctx.fillStyle='#253e3c';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(p.label,p.x,p.y+49)}
  drawTrafficMap(ctx,s);

  for(const [i,p] of c.checkpoints.entries()){ctx.fillStyle=i<s.checkpoint?'#55ce83':'#ffce57';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p[0],p[1],i===s.checkpoint?21:15,0,Math.PI*2);ctx.fill();ctx.stroke()}
  for(const [i,p] of courseStops(c).entries()){ctx.fillStyle=(s.stopsDone?.[i]??s.stopDone)?'#45ad70':'#b74343';ctx.beginPath();ctx.arc(p[0],p[1],23,0,Math.PI*2);ctx.fill();ctx.fillStyle='white';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('STOP',p[0],p[1])}
  ctx.fillStyle='#a7d8f0';ctx.strokeStyle='#f7fcff';ctx.lineWidth=3;ctx.fillRect(c.park[0]-27,c.park[1]-27,54,54);ctx.strokeRect(c.park[0]-27,c.park[1]-27,54,54);ctx.fillStyle='#244e6a';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',c.park[0],c.park[1]);
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);ctx.fillStyle='#24333866';ctx.fillRect(-21,-10,49,25);ctx.fillStyle='#24343c';for(const x of [-16,13])for(const y of [-12,8])ctx.fillRect(x,y,9,5);ctx.fillStyle=car.color;ctx.strokeStyle=car.dark;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-22,-11,44,22,6);ctx.fill();ctx.stroke();ctx.fillStyle='#bddfe8';ctx.fillRect(-9,-8,17,16);ctx.fillStyle='#264b5b';ctx.fillRect(4,-8,4,16);if(car.stripes){ctx.fillStyle='#fff4c9';ctx.fillRect(10,-2,10,2);ctx.fillRect(-21,-2,9,2)}ctx.fillStyle='#fff3c0';ctx.fillRect(18,-8,4,5);ctx.fillRect(18,3,4,5);ctx.fillStyle='#c84b42';ctx.fillRect(-22,-8,3,5);ctx.fillRect(-22,3,3,5);if(lights){ctx.fillStyle='#fff4a944';ctx.beginPath();ctx.moveTo(20,-9);ctx.lineTo(66,-23);ctx.lineTo(66,23);ctx.lineTo(20,9);ctx.closePath();ctx.fill()}if(indicator&&Math.floor((s.clock||0)*2)%2===0){ctx.fillStyle='#ffcb48';const y=indicator==='left'?-10:7;ctx.fillRect(16,y,6,4);ctx.fillRect(-23,y,5,4)}ctx.restore();}
  board.dataset.traffic=JSON.stringify(s.traffic);board.dataset.car=car.id;board.dataset.paint=car.paint;board.dataset.rims=car.rims;board.dataset.stripes=String(car.stripes);board.dataset.driveX=String(s.x);board.dataset.driveY=String(s.y);board.dataset.driveSpeed=String(s.speed);board.dataset.driveAngle=String(s.angle);board.dataset.checkpoint=String(s.checkpoint);level.textContent='Niveau '+(s.level+1)+' · '+c.name+' · '+s.checkpoint+' / '+c.checkpoints.length+' points';board.dataset.level=String(s.level);board.dataset.variant=String(s.variant);board.dataset.streak=String(progress.streak||0);
 }
 function cancelNext(){clearTimeout(nextTimer);nextTimer=0}
 function scheduleNext(){cancelNext();if(!document.hidden)nextTimer=setTimeout(()=>{if(alive()&&!document.hidden&&s.done&&!saveFailed)reset(progress.level)},4500)}
 function commit(){
  const before=progress,result=driveOutcome(s),candidate=completeDrive(progress,result);
  try{save(candidate)}catch(e){saveFailed=true;if(visit)visit.hidden=true;message.textContent='Sauvegarde impossible. Réessaie.';next.textContent='Réessayer la sauvegarde';return}
  progress=candidate;saveFailed=false;next.textContent='Circuit suivant';
  if(visit&&s.course.destination){visit.textContent=visitLabels[s.course.destination];visit.hidden=false}
  const good=result.safetyErrors===0&&result.minorErrors<=2&&result.travelled<=2*result.routeLength;
  const feedback=candidate.level>before.level?'Bravo ! Tu passes au niveau '+(candidate.level+1)+' !':candidate.level<before.level?'On va réessayer un circuit plus simple.':good?(candidate.streak?'Bravo ! Circuit réussi, '+candidate.streak+' sur 3 réussites.':'Bravo ! Trois circuits réussis !') :result.safetyErrors?'Circuit terminé. Réessaie en respectant les STOP, les feux et les piétons.':'Circuit terminé. Réessaie tranquillement.';
  message.textContent=feedback;scheduleNext();draw();speak(feedback);
 }
 function loop(t){if(!running||!alive())return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;const previous=s;const controls={...keys,steer:wheelTurn};visualTurn=((controls.right?1:0)-(controls.left?1:0))||wheelTurn;s=driveStep(s,controls,dt);draw();if(s.message&&s.message!==previous.message){message.textContent=s.message;if(!s.done&&/^(STOP|Attention|Feu|Passage|La personne|Bravo)/.test(s.message))announce(s.message)}if(s.done){halt();commit();next.hidden=false;return}frame=requestAnimationFrame(loop)}
 function start(){if(running||s.done||!alive())return;running=true;last=0;pause.textContent='Pause';frame=requestAnimationFrame(loop)}
 function halt(){running=false;cancelAnimationFrame(frame);keys={};wheelPointer=null;wheelTurn=0;visualTurn=0;last=0;pause.textContent='Reprendre';actions.querySelectorAll('button').forEach(b=>b.resetDrivePointer?.());if(s)draw()}
 function reset(level){cancelNext();halt();const variant=progress.completed%DRIVE_VARIANTS;s={...newDrive(level,variant),level,variant};announced='';saveFailed=false;next.hidden=true;if(visit)visit.hidden=true;message.textContent=(s.course.objective?s.course.objective+' ':'')+'Suis le chemin jaune. Accélère, tourne, recule ou freine.';cars.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.car===car.id)));draw()}
 const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'accel',ArrowDown:'brake',' ':'brake',r:'reverse'};
 const down=e=>{if(!alive()||!keymap[e.key]||['INPUT','TEXTAREA'].includes(e.target?.tagName))return;e.preventDefault();keys[keymap[e.key]]=true;start()};
 const up=e=>{if(keymap[e.key])keys[keymap[e.key]]=false};const hide=()=>{if(document.hidden){halt();cancelNext()}else if(s.done&&!saveFailed)scheduleNext()};window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',halt);document.addEventListener('visibilitychange',hide);reset(progress.level);
 return ()=>{dead=true;cancelNext();halt();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',halt);document.removeEventListener('visibilitychange',hide);root.classList.remove('garage-driving')};
}
