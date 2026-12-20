// Three independent miniature vehicles. All geometry and illustrations are original.
// Each piece and its target use the very same coordinates.
const part=(id,name,clue,rect,z=1)=>({id,name,clue,rect,z});
export const FLEET_MODELS=Object.freeze({
 truck:{name:'Camion',color:'#dc8a47',dark:'#a85d36',parts:[
  part('chassis','Châssis','Le châssis soutient la cabine et le chargement.',[455,300,644,44],0),
  part('cab','Cabine','Le conducteur s’installe dans la cabine à l’avant.',[683,209,204,182],1),
  part('cargo','Caisse de chargement','La caisse transporte les marchandises.',[352,195,432,172],1),
  part('front-wheel','Roue avant','La roue avant guide le véhicule.',[703,329,116,116],3),
  part('rear-wheel','Roue arrière','Les roues arrière supportent le chargement.',[239,329,116,116],3),
  part('second-wheel','Deuxième roue arrière','Un camion peut avoir plusieurs essieux arrière.',[370,329,116,116],3),
  part('windshield','Pare-brise','Le pare-brise permet au conducteur de voir devant.',[700,171,126,79],2),
  part('headlight','Phare','Le phare éclaire la route à l’avant.',[773,254,45,34],4),
  part('mirror','Rétroviseur','Le rétroviseur aide à observer autour du camion.',[793,192,60,55],4)
 ]},
 tractor:{name:'Tracteur',color:'#609b55',dark:'#38663e',parts:[
  part('frame','Châssis','Le châssis porte le moteur et la cabine.',[449,303,538,54],0),
  part('cab','Cabine','L’agriculteur conduit depuis la cabine.',[380,188,198,193],1),
  part('bonnet','Capot du moteur','Sous le capot se trouve le moteur du tracteur.',[583,251,264,95],2),
  part('rear-wheel','Grande roue arrière','La grande roue aide le tracteur à avancer sur la terre.',[323,312,157,157],4),
  part('front-wheel','Petite roue avant','Les roues avant orientent le tracteur.',[658,342,96,96],4),
  part('exhaust','Pot d’échappement','Il évacue les gaz du moteur, sur ce modèle miniature.',[535,160,40,153],3),
  part('hitch','Attelage','L’attelage relie un outil ou une remorque au tracteur.',[182,306,95,65],2),
  part('window','Vitre de cabine','Les vitres permettent de voir autour du tracteur.',[384,164,152,112],3),
  part('headlight','Phare','Le phare éclairerait le chemin devant le tracteur.',[710,235,37,35],4)
 ]},
 moto:{name:'Moto',color:'#4c91c5',dark:'#2f5f95',parts:[
  part('frame','Cadre','Le cadre relie les parties principales de la moto.',[464,255,430,180],0),
  part('front-wheel','Roue avant','La roue avant permet de changer de direction.',[691,331,119,119],3),
  part('rear-wheel','Roue arrière','La roue arrière transmet le mouvement au sol.',[226,331,119,119],3),
  part('engine','Moteur','Le moteur fournit l’énergie pour avancer.',[443,285,163,108],2),
  part('tank','Réservoir','Ce réservoir miniature représente la réserve de carburant.',[488,202,165,83],3),
  part('seat','Selle','La selle est le siège du conducteur.',[352,204,153,39],4),
  part('handlebar','Guidon','Le guidon permet de diriger la moto.',[597,136,135,58],4),
  part('fork','Fourche avant','La fourche relie le guidon à la roue avant.',[635,251,139,184],1),
  part('headlight','Phare','Le phare sert à éclairer à l’avant de la moto.',[665,180,66,59],4)
 ]}
});
export const FLEET_IDS=Object.keys(FLEET_MODELS);
export const fleetCount=level=>[5,7,9][Math.max(0,Math.min(2,Math.trunc(level)||0))];
export function fleetParts(id,level=2){const m=FLEET_MODELS[id];if(!Object.hasOwn(FLEET_MODELS,id))throw Error('Véhicule inconnu');return m.parts.slice(0,fleetCount(level))}
// Target buttons sit on distinctive, non-overlapping features even when cutaway pieces overlap.
const ANCHORS={truck:{cab:[616,243],'windshield':[700,165],'headlight':[773,254],mirror:[798,185]},tractor:{frame:[476,307],cab:[365,246],bonnet:[596,263],window:[384,164]},moto:{frame:[325,269],engine:[443,288],fork:[625,262],tank:[488,201],seat:[352,203]}};
export function fleetAnchor(id,p){return ANCHORS[id]?.[p.id]||p.rect.slice(0,2)}
const initialEntry=()=>({level:0,streak:0,assemblies:0,missions:0});
export const newFleetProfile=()=>({schema:1,vehicles:Object.fromEntries(FLEET_IDS.map(id=>[id,initialEntry()]))});
export function validateFleetProfile(p){
 if(!p||p.schema!==1||Object.keys(p).length!==2||!p.vehicles||Object.keys(p.vehicles).length!==FLEET_IDS.length)throw Error('Progression des véhicules invalide');
 for(const id of FLEET_IDS){const e=p.vehicles[id];if(!e||Object.keys(e).length!==4||!Number.isInteger(e.level)||e.level<0||e.level>2||!Number.isInteger(e.streak)||e.streak<0||e.streak>2||!['assemblies','missions'].every(k=>Number.isSafeInteger(e[k])&&e[k]>=0&&e[k]<=100000))throw Error('Progression des véhicules invalide')}
 return p
}
export function recordFleetAssembly(p,id,attempts,errors,assisted=false){
 validateFleetProfile(p);if(!FLEET_IDS.includes(id)||!Number.isInteger(attempts)||!Number.isInteger(errors)||attempts<0||errors<0)throw Error('Assemblage invalide');
 const e=p.vehicles[id],min=fleetCount(e.level);if(attempts<min||errors!==attempts-min)throw Error('Assemblage incomplet');
 let level=e.level,streak=e.streak;if(attempts>min*2){level=Math.max(0,level-1);streak=0}else if(errors<=2&&!assisted){streak++;if(streak>=3){level=Math.min(2,level+1);streak=0}}else streak=0;
 return validateFleetProfile({...p,vehicles:{...p.vehicles,[id]:{...e,level,streak,assemblies:Math.min(100000,e.assemblies+1)}}})
}
export function recordFleetMission(p,id){validateFleetProfile(p);if(!FLEET_IDS.includes(id))throw Error('Véhicule inconnu');const e=p.vehicles[id];return validateFleetProfile({...p,vehicles:{...p.vehicles,[id]:{...e,missions:Math.min(100000,e.missions+1)}}})}
export function newFleetAssembly(id,level=0){return {id,level,placed:[],attempts:0,errors:0,assisted:false,done:false,feedback:'Choisis une pièce, puis place-la sur le véhicule.'}}
export function placeFleetPiece(s,piece,target){
 if(s.done)return s;const parts=fleetParts(s.id,s.level),p=parts.find(x=>x.id===piece);if(!p||s.placed.includes(piece))return s;
 const attempts=s.attempts+1;if(piece!==target)return {...s,attempts,errors:s.errors+1,feedback:'Pas ici. '+p.clue};
 const placed=[...s.placed,piece],done=placed.length===parts.length;return {...s,attempts,placed,done,feedback:done?'Bravo ! Tu as assemblé le '+FLEET_MODELS[s.id].name.toLowerCase()+' !':'Bien joué ! '+p.clue}
}
const rect=(ctx,x,y,w,h,r,fill,stroke='#34484d')=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2.2;ctx.stroke()}};
const poly=(ctx,p,fill,stroke='#34484d')=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2.5;ctx.stroke()}};
const circle=(ctx,x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
function tire(ctx,x,y,r,kind){circle(ctx,x,y,r,'#25323a');circle(ctx,x,y,r*.84,'#3e4a50');if(kind==='tractor'){for(let i=0;i<14;i++){ctx.save();ctx.translate(x,y);ctx.rotate(i*Math.PI/7);rect(ctx,-r*.10,-r*.97,r*.20,r*.20,3,'#59666a',null);ctx.restore()}}circle(ctx,x,y,r*.58,'#b8c5c6');circle(ctx,x,y,r*.43,'#657c80');for(let i=0;i<6;i++){ctx.save();ctx.translate(x,y);ctx.rotate(i*Math.PI/3);rect(ctx,-r*.055,-r*.48,r*.11,r*.25,2,'#d7e2e0',null);ctx.restore()}circle(ctx,x,y,r*.15,'#96a8a9')}
function glass(ctx,p){const g=ctx.createLinearGradient(0,110,0,250);g.addColorStop(0,'#e1f4f4');g.addColorStop(1,'#6fa4bb');poly(ctx,p,g,'#55727e')}
function bodyGradient(ctx,m){const g=ctx.createLinearGradient(0,100,0,320);g.addColorStop(0,m.color);g.addColorStop(.7,m.color);g.addColorStop(1,m.dark);return g}
export function drawFleetPart(ctx,id,piece){
 const m=FLEET_MODELS[id],c=bodyGradient(ctx,m);ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 if(id==='truck'){
  switch(piece){
   case 'chassis':rect(ctx,136,280,637,34,8,'#46595d');rect(ctx,208,310,186,10,3,'#839795');break;
   case 'cab':poly(ctx,[[585,285],[585,127],[699,122],[740,142],[782,204],[782,284],[750,294],[585,294]],c);rect(ctx,599,213,126,81,8,m.dark);rect(ctx,652,222,25,5,3,'#d6e0d9',null);rect(ctx,750,282,32,12,4,'#596a70');break;
   case 'cargo':rect(ctx,140,111,420,168,12,'#e5e9d8');rect(ctx,152,124,396,37,4,'#9cc1bc',null);ctx.fillStyle='#b9cac2';for(let x=174;x<540;x+=37)ctx.fillRect(x,167,4,91);rect(ctx,143,266,414,10,3,'#c7aa72');break;
   case 'front-wheel':tire(ctx,703,329,55,'truck');break;
   case 'rear-wheel':tire(ctx,239,329,55,'truck');break;
   case 'second-wheel':tire(ctx,370,329,55,'truck');break;
   case 'windshield':glass(ctx,[[646,139],[696,139],[724,155],[755,202],[646,202]]);ctx.strokeStyle='#fff9';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(660,151);ctx.lineTo(690,151);ctx.stroke();break;
   case 'headlight':rect(ctx,756,240,32,26,6,'#ffe9a2');rect(ctx,761,245,20,7,3,'#fff9d6',null);break;
   case 'mirror':ctx.strokeStyle='#4b6269';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(769,204);ctx.lineTo(798,187);ctx.stroke();rect(ctx,792,169,22,34,6,'#768b92');rect(ctx,798,174,10,22,3,'#d0e7e9',null);break;
  }
 }else if(id==='tractor'){
  switch(piece){
   case 'frame':rect(ctx,220,281,479,43,9,'#4e6467');rect(ctx,242,306,436,12,4,'#293f43');break;
   case 'cab':rect(ctx,287,100,184,184,12,c);rect(ctx,277,100,202,16,6,m.dark);rect(ctx,297,222,164,52,5,m.dark);rect(ctx,418,237,24,6,3,'#d2dcd7',null);break;
   case 'bonnet':poly(ctx,[[458,215],[687,215],[717,232],[717,296],[461,296]],c);rect(ctx,674,241,26,40,5,'#4a6263');for(let i=0;i<4;i++)rect(ctx,680+i*4,247,2,27,1,'#a8b7b2',null);break;
   case 'rear-wheel':tire(ctx,323,312,77,'tractor');break;
   case 'front-wheel':tire(ctx,658,342,47,'tractor');break;
   case 'exhaust':rect(ctx,526,103,18,114,5,'#45565b');rect(ctx,519,147,32,67,7,'#617479');rect(ctx,527,86,27,16,5,'#394e53');break;
   case 'hitch':poly(ctx,[[139,293],[221,293],[221,324],[169,324],[153,336],[139,323]],'#64787d');circle(ctx,155,309,6,'#e3e7d5');break;
   case 'window':glass(ctx,[[304,117],[455,117],[455,212],[304,212]]);ctx.strokeStyle='#53747e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(385,117);ctx.lineTo(385,212);ctx.stroke();break;
   case 'headlight':rect(ctx,696,221,28,25,6,'#fff1b0');break;
  }
 }else{
  switch(piece){
   case 'frame':ctx.strokeStyle=m.dark;ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(263,324);ctx.lineTo(390,227);ctx.lineTo(575,220);ctx.lineTo(514,322);ctx.lineTo(263,324);ctx.stroke();ctx.strokeStyle='#738a8d';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(502,314);ctx.lineTo(660,332);ctx.stroke();break;
   case 'front-wheel':tire(ctx,691,331,58,'moto');break;
   case 'rear-wheel':tire(ctx,226,331,58,'moto');break;
   case 'engine':rect(ctx,376,235,134,91,16,'#7f969b');for(let y=247;y<309;y+=11)rect(ctx,389,y,102,5,2,'#c8d3d1',null);rect(ctx,436,275,70,42,12,'#94a9ac');break;
   case 'tank':poly(ctx,[[408,233],[418,182],[453,165],[515,169],[567,199],[551,237],[446,234]],c);rect(ctx,474,169,24,6,3,'#d7e3dd');break;
   case 'seat':poly(ctx,[[278,190],[419,190],[435,207],[424,218],[284,216]],'#31434b');ctx.strokeStyle='#7d9196';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(287,193);ctx.lineTo(417,193);ctx.stroke();break;
   case 'handlebar':ctx.strokeStyle='#597078';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(545,151);ctx.quadraticCurveTo(595,109,641,145);ctx.lineTo(660,151);ctx.stroke();rect(ctx,533,141,25,13,5,'#26383f');rect(ctx,644,142,24,13,5,'#26383f');break;
   case 'fork':ctx.strokeStyle='#9eb5b7';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(575,170);ctx.lineTo(691,330);ctx.stroke();ctx.strokeStyle='#596e75';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(587,177);ctx.lineTo(651,270);ctx.stroke();break;
   case 'headlight':circle(ctx,665,180,26,'#546b72');circle(ctx,669,180,20,'#fff0ad');circle(ctx,675,174,9,'#fffad8');break;
  }
 }
 ctx.restore()
}
export function drawFleetVehicle(ctx,id,{active=null,placed=[],ghost=true}={}){
 const parts=FLEET_MODELS[id].parts.slice().sort((a,b)=>a.z-b.z);
 for(const p of parts){const pending=active?.includes(p.id)&&!placed.includes(p.id);if(pending&&!ghost)continue;ctx.save();if(pending)ctx.globalAlpha=.22;drawFleetPart(ctx,id,p.id);ctx.restore()}
}
export function fleetPieceCanvas(id,key){const p=FLEET_MODELS[id].parts.find(p=>p.id===key);if(!p)throw Error('Pièce inconnue');const [x,y,w,h]=p.rect,c=document.createElement('canvas');c.width=w;c.height=h;c.className='fleet-piece-art';const ctx=c.getContext('2d');ctx.translate(-x+w/2,-y+h/2);drawFleetPart(ctx,id,key);return c}
