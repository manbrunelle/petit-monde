// Original isometric map art. Pure visual additions: no terrain/collision changes.
import {isWater,isBridge,isRoad,DESTINATIONS,WORLD_SIZE} from './immersive-world-engine.mjs';
export const BIOMES=Object.freeze({
 meadow:{ground:'#a9c77d',light:'#c5d995',detail:'#7fa35c'},
 village:{ground:'#b6ce91',light:'#d7e2aa',detail:'#89a76d'},
 volcanic:{ground:'#b3a17b',light:'#d6c39b',detail:'#8a795f'},
 coastal:{ground:'#d5ca99',light:'#e5dab2',detail:'#ada575'},
 forest:{ground:'#90b67a',light:'#b2ce90',detail:'#69985d'},
 rocky:{ground:'#acb5a2',light:'#ced3bd',detail:'#8a9584'},
 garden:{ground:'#9ebc79',light:'#c2d79c',detail:'#7c9a54'}
});
export function terrainBiome(x,y){
 if(y<=7&&x>=6&&x<=10)return 'volcanic';
 if((y<=7&&x>=16)||Math.abs(x-12)<=1)return 'coastal';
 if(y>=15&&x>=13)return 'garden';
 if(y>=11&&x>=7&&x<=11)return 'rocky';
 if((y>=7&&y<=11&&x<=6)||(x<=5&&y>=16))return 'forest';
 if(x<=5&&y<=6||y>=16&&x<=8)return 'village';
 return 'meadow';
}
export const LANDMARKS=Object.freeze({
 school:{style:'schoolhouse',top:-90},dinos:{style:'volcano',top:-94},vehicles:{style:'fire-depot',top:-80},fishing:{style:'lighthouse',top:-96},
 animals:{style:'reserve',top:-76},science:{style:'laboratory',top:-85},fossils:{style:'excavation',top:-76},mechanic:{style:'workshop',top:-80},
 space:{style:'observatory',top:-94},body:{style:'clinic',top:-82},geography:{style:'globe',top:-85},experiments:{style:'greenhouse',top:-80},village:{style:'home',top:-82}
});
function poly(ctx,points,color,stroke=null){ctx.beginPath();for(const [i,p] of points.entries())i?ctx.lineTo(...p):ctx.moveTo(...p);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function ellipse(ctx,x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function rect(ctx,x,y,w,h,fill,stroke=null){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h)}}
function line(ctx,points,color,width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function round(ctx,x,y,w,h,r,fill){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.fillStyle=fill;ctx.fill()}
const diamond=[[0,-24],[48,0],[0,24],[-48,0]];
const dirs=[[-1,0,-24,-12],[1,0,24,12],[0,-1,24,-12],[0,1,-24,12]];
export function roadConnections(x,y){return isRoad(x,y)?dirs.filter(([dx,dy])=>x+dx>=0&&x+dx<WORLD_SIZE&&y+dy>=0&&y+dy<WORLD_SIZE&&(isRoad(x+dx,y+dy)||isBridge(x+dx,y+dy))).map(([,,px,py])=>[px,py]):[]}
export function drawTerrainTile(ctx,x,y,season='summer',clock=0,reduced=false){
 const water=isWater(x,y),bridge=isBridge(x,y),road=isRoad(x,y),biome=terrainBiome(x,y),p=BIOMES[biome];
 const ground=season==='winter'&&!['coastal','volcanic'].includes(biome)?'#dce7dc':season==='autumn'&&['meadow','forest','garden'].includes(biome)?'#c2ba80':p.ground;
 poly(ctx,diamond,water?'#4cacc2':ground);
 if(water){
  poly(ctx,[[0,-24],[13,-17],[-35,7],[-48,0]],'#79cbd2');poly(ctx,[[35,-7],[48,0],[0,24],[-13,17]],'#297f9e');
  for(let i=0;i<3;i++){const u=-24+((x*13+y*11+i*17+(reduced?0:clock*3))%45);line(ctx,[[u,-u*.17-5],[u+9,-u*.17-8]],'rgba(225,252,239,.53)',1.3)}
  return;
 }
 if(bridge){
  poly(ctx,[[-48,0],[0,-24],[48,0],[0,24]],'#846344');poly(ctx,[[-30,-14],[-16,-21],[34,4],[20,12]],'#e1b979');poly(ctx,[[-33,-12],[-18,-20],[32,5],[17,14]],'#d5a663');
  for(let i=-2;i<=2;i++){const u=i*10;line(ctx,[[u-11,u/2+6],[u+11,u/2-5]],'#9c754a',1)}
  line(ctx,[[-43,-3],[6,22]],'#76513a',3);line(ctx,[[-7,-23],[42,2]],'#76513a',3);
  for(const [a,b] of [[-43,-3],[-18,9],[6,22],[-7,-23],[17,-10],[42,2]])line(ctx,[[a,b],[a,b-8]],'#79573c',2);
  return;
 }
 // Interlinked paths, not a checkerboard of uniformly coloured tiles.
 if(road){const connects=roadConnections(x,y);for(const q of connects){line(ctx,[[0,0],q],'#bda97c',20);line(ctx,[[0,0],q],'#e7d2a4',16)}ellipse(ctx,0,0,9,7,'#e7d2a4');return}
 for(let i=0;i<5;i++){
  const u=((x*37+y*17+i*23)%65)-32,v=((x*13+y*31+i*11)%23)-11;
  // Keep the decorative bits well inside the diamond.
  if(Math.abs(u)/48+Math.abs(v)/24>.78)continue;
  if(biome==='rocky'||biome==='volcanic'){ellipse(ctx,u,v,3.8,1.9,p.detail);ellipse(ctx,u-1,v-1,2.1,1,p.light)}
  else if(biome==='coastal'){line(ctx,[[u,v],[u+4,v-1]],'#f5ebc7',1.2)}
  else if(biome==='garden'&&i%2===0){ellipse(ctx,u,v+2,3.3,1.3,p.detail);ellipse(ctx,u,v,1.9,1.9,['#fff0c1','#e7a781','#d985aa'][i%3])}
  else {line(ctx,[[u-2,v],[u,v-4],[u+2,v]],p.detail,1.2);ellipse(ctx,u+4,v+2,1.8,.8,p.light)}
 }
}
function foundation(ctx,w=39){ellipse(ctx,2,7,w,14,'rgba(39,53,40,.16)');poly(ctx,[[-w,0],[0,-19],[w,0],[0,20]],'#d6c69d','#c2ad84')}
function buildingBox(ctx,{w=29,h=48,front='#eccc99',side='#b89365',roof='#ad6252',flat=false}={}){
 poly(ctx,[[-w,0],[0,15],[0,15-h],[-w,-h]],side,'#8e8067');
 poly(ctx,[[0,15],[w,0],[w,-h],[0,15-h]],front,'#8e8067');
 const pitch=flat?4:20;poly(ctx,[[-w-5,-h],[-5,-h-pitch],[w+5,-h],[0,15-h]],roof);
 poly(ctx,[[-w-5,-h],[-5,-h-pitch],[0,15-h],[0,9-h]],'rgba(60,40,28,.15)');
}
function door(ctx,x,y,w,h,color='#527b73'){round(ctx,x,y,w,h,2,color);rect(ctx,x+w-4,y+h*.55,2,2,'#f9d99b')}
function windowPane(ctx,x,y,w=11,h=13,night=false){rect(ctx,x,y,w,h,'#f8ead2','#a48b6b');rect(ctx,x+2,y+2,w-4,h-4,night?'#ffe5a0':'#81b5be');line(ctx,[[x+w/2,y+2],[x+w/2,y+h-2]],'#f7e8d0',1)}
function roofBand(ctx,y,color='#e9dcaa'){line(ctx,[[-27,y],[0,y+13],[27,y]],color,2)}
function cross(ctx,x,y,color='#c85d60'){rect(ctx,x-3,y-10,6,20,color);rect(ctx,x-10,y-3,20,6,color)}
export function drawLandmark(ctx,id,{night=false,selected=false}={}){
 if(!Object.hasOwn(LANDMARKS,id))return false;
 ctx.save();foundation(ctx);if(selected){ctx.strokeStyle='#fff5ba';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,6,41,17,0,0,Math.PI*2);ctx.stroke()}
 switch(id){
 case 'school':
  buildingBox(ctx,{w:34,h:48,front:'#f4d5a0',side:'#cba579',roof:'#c46d56'});
  for(const x of [-25,-11,11,24])windowPane(ctx,x,-29,10,14,night);
  door(ctx,-7,-13,15,28,'#5f9388');rect(ctx,-11,-66,22,18,'#f5e1b6');ellipse(ctx,0,-57,7,7,'#fff6d7');line(ctx,[[0,-57],[0,-62]],'#53646a',1.5);line(ctx,[[0,-57],[4,-56]],'#53646a',1.5);
  poly(ctx,[[-15,-66],[0,-79],[15,-66]],'#a95549');roofBand(ctx,-40);break;
 case 'dinos':
  poly(ctx,[[-40,3],[-25,-24],[-17,-64],[-6,-83],[9,-81],[21,-62],[31,-23],[40,3],[0,16]],'#8f7a63');
  poly(ctx,[[-17,-64],[-6,-83],[9,-81],[21,-62],[12,-42],[5,-67],[-3,-51]],'#b59b75');poly(ctx,[[-8,-81],[9,-81],[5,-68],[-2,-59],[-5,-73]],'#e89859');ellipse(ctx,0,-82,8,2.8,'#d27a4d');
  for(const [x,y] of [[-23,-11],[13,-15],[29,1],[-28,5]])ellipse(ctx,x,y,6,3,'#9b8b72');
  poly(ctx,[[-27,9],[-8,4],[4,10],[-14,16]],'#e1bd82');line(ctx,[[-22,10],[-13,7],[-4,10]],'#fbefd0',3);break;
 case 'vehicles':
  buildingBox(ctx,{w:35,h:45,front:'#e7b6a4',side:'#b88d7e',roof:'#b94e4f',flat:true});roofBand(ctx,-38,'#f9dfba');
  for(const x of [-27,8]){rect(ctx,x,-29,19,32,'#637c84','#e9d8bd');for(let j=0;j<3;j++)line(ctx,[[x+2,-21+j*7],[x+17,-21+j*7]],'#acc4c4',1.4)}
  rect(ctx,-9,-64,18,18,'#b44b4e');rect(ctx,-5,-61,10,5,'#f9d6a5');break;
 case 'fishing':
  poly(ctx,[[-39,1],[0,-18],[39,1],[0,18]],'#bf9b66');for(let i=-2;i<=2;i++)line(ctx,[[i*9-14,i*4.5+7],[i*9+14,i*4.5-7]],'#a08052',1);
  buildingBox(ctx,{w:23,h:25,front:'#d4e4dc',side:'#8eb0ab',roof:'#518d9e'});
  rect(ctx,15,-74,15,73,'#e5e3ce','#b4af98');rect(ctx,15,-58,15,9,'#c46758');rect(ctx,15,-35,15,9,'#c46758');rect(ctx,12,-82,21,13,'#c6e8df','#829fa0');poly(ctx,[[10,-82],[22,-94],[35,-82]],'#bc5d4d');ellipse(ctx,-27,8,12,4,'#67adbb');poly(ctx,[[-38,6],[-15,6],[-19,12],[-33,12]],'#936b46');break;
 case 'animals':
  poly(ctx,[[-36,3],[0,-15],[36,3],[0,20]],'#84b676');for(const x of [-33,-16,16,33])line(ctx,[[x,2],[x,-12]],'#8e693d',3);
  line(ctx,[[-33,-9],[0,6],[33,-9]],'#b58d50',3);buildingBox(ctx,{w:24,h:30,front:'#e3c28d',side:'#aa8b64',roof:'#547d55'});door(ctx,-8,-15,14,21,'#936d47');ellipse(ctx,-30,-24,8,12,'#649b5c');ellipse(ctx,28,-20,8,11,'#77ad63');break;
 case 'science':
  buildingBox(ctx,{w:34,h:47,front:'#cae4df',side:'#8eaeae',roof:'#5d8f92',flat:true});for(let i=0;i<3;i++)windowPane(ctx,-28+i*20,-28,14,19,night);door(ctx,-7,-8,14,23);
  rect(ctx,-21,-65,43,12,'#536e7e');for(let i=0;i<4;i++)line(ctx,[[-20+i*10,-64],[-20+i*10,-53]],'#9ec7cf',1);rect(ctx,22,-68,7,21,'#9eb7b7');ellipse(ctx,25,-67,6,2.5,'#edf6d8');break;
 case 'fossils':
  poly(ctx,[[-38,0],[0,-17],[38,0],[0,19]],'#d7ad72');poly(ctx,[[-25,3],[-4,-6],[18,4],[-3,14]],'#b68d5b');for(const [a,b] of [[-15,2],[-8,0],[1,2],[7,4]]){ellipse(ctx,a,b,4,2,'#f0e2bd');line(ctx,[[a-4,b-2],[a+3,b+2]],'#f0e2bd',2)}
  for(const [a,b] of [[-26,-9],[26,-9]])line(ctx,[[a,b],[a,-51]],'#81674b',3);
  poly(ctx,[[-35,-50],[0,-73],[35,-50],[0,-38]],'#e6c690');poly(ctx,[[-35,-50],[-18,-44],[0,-59],[0,-73]],'#d2a96f');line(ctx,[[0,-72],[0,-40]],'#b08b60',2);break;
 case 'mechanic':
  buildingBox(ctx,{w:34,h:42,front:'#bfcbd0',side:'#8f9ea5',roof:'#657b85',flat:true});rect(ctx,-23,-29,45,34,'#51676f','#dce3db');for(let i=0;i<4;i++)line(ctx,[[-21,-20+i*6],[20,-20+i*6]],'#90acb4',1.4);
  rect(ctx,-25,-63,50,13,'#d4ad61');line(ctx,[[-7,-57],[7,-52]],'#5a625e',4);ellipse(ctx,-9,-58,5,4,'#5a625e');ellipse(ctx,29,5,6,6,'#465b5c');break;
 case 'space':
  buildingBox(ctx,{w:32,h:31,front:'#e2e7dc',side:'#a5b2b4',roof:'#8094ac',flat:true});ellipse(ctx,0,-33,31,9,'#7087a1');
  ctx.beginPath();ctx.arc(0,-34,29,Math.PI,0);ctx.fillStyle='#ced9df';ctx.fill();line(ctx,[[0,-62],[0,-35]],'#8195aa',2);door(ctx,-7,-11,14,24,'#5d7e92');
  ctx.save();ctx.translate(14,-60);ctx.rotate(-.64);round(ctx,-5,-25,10,26,2,'#526e9e');rect(ctx,-8,-26,16,5,'#cad8e5');ctx.restore();break;
 case 'body':
  buildingBox(ctx,{w:32,h:45,front:'#f0ded0',side:'#bda79f',roof:'#c38283',flat:true});windowPane(ctx,-23,-31,14,15,night);windowPane(ctx,10,-31,14,15,night);door(ctx,-8,-12,16,28,'#7caaa8');round(ctx,-14,-65,28,21,4,'#fff4dd');cross(ctx,0,-54);break;
 case 'geography':
  buildingBox(ctx,{w:28,h:39,front:'#ded7ba',side:'#b9ad90',roof:'#6b9b8e',flat:true});door(ctx,-7,-12,14,27);ellipse(ctx,0,-57,21,21,'#81bdd0');
  poly(ctx,[[-18,-57],[-10,-69],[-2,-65],[4,-58],[-3,-51],[-10,-43],[-15,-49]],'#6c9d6a');poly(ctx,[[7,-71],[17,-67],[20,-59],[10,-57],[4,-48],[7,-44],[17,-47]],'#78a975');ctx.strokeStyle='#d5e6da';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,-57,9,20,0,0,Math.PI*2);ctx.stroke();break;
 case 'experiments':
  buildingBox(ctx,{w:31,h:32,front:'#c6e4cc',side:'#a3c4b8',roof:'#8fb7a8'});for(let i=-2;i<=2;i++)line(ctx,[[i*10,-31],[i*10,8-Math.abs(i)*3]],'#e8f3d9',2);
  poly(ctx,[[-37,-31],[0,-64],[37,-31],[0,-18]],'rgba(200,231,211,.83)','#7cae97');line(ctx,[[0,-64],[0,-18]],'#f0f8e8',2);door(ctx,-6,-10,12,22,'#80a99b');
  for(const x of [-30,-18,18,30]){ellipse(ctx,x,6,5,3,'#6f9657');ellipse(ctx,x,3,3,3,'#edb974')}break;
 case 'village':
  buildingBox(ctx,{w:32,h:44,front:'#f4ddaa',side:'#c7a978',roof:'#bd7257'});windowPane(ctx,-25,-30,13,16,night);windowPane(ctx,12,-30,13,16,night);door(ctx,-7,-14,14,29,'#668b75');rect(ctx,14,-67,9,18,'#b38b73');rect(ctx,12,-69,13,4,'#926f5c');ellipse(ctx,-30,7,6,3,'#6c9b5b');ellipse(ctx,30,7,6,3,'#6c9b5b');break;
 }
 ctx.restore();return true;
}
export function drawLandmarkLabel(ctx,id,label,{selected=false}={}){
 const width=Math.min(116,Math.max(52,label.length*5.7+12)),y=(LANDMARKS[id]?.top??-85)-15;
 ctx.save();round(ctx,-width/2,y,width,17,5,selected?'#fff1a7':'#fff8e4');ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#28443d';ctx.fillText(label,0,y+8.5,width-7);ctx.restore();
}
export const landmarkIds=()=>DESTINATIONS.filter(id=>Object.hasOwn(LANDMARKS,id));
