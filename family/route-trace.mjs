import {brushSegment} from './sand-dig.mjs';
// Schematic routes on distinct, existing geographical scenery.
export const ROUTE_POINTS=Object.freeze([[65,340],[155,340],[155,235],[278,235],[278,125],[405,125],[560,60]].map(Object.freeze));
export const ROUTE_LAYOUTS=Object.freeze([ROUTE_POINTS,[[65,340],[65,220],[205,220],[205,110],[390,110],[390,60],[560,60]],[[65,340],[240,340],[240,260],[440,260],[440,160],[560,160],[560,60]]].map(a=>Object.freeze(a.map(Object.freeze))));
export const ROUTE_SCENERY=Object.freeze([
 {name:'Le village',slot:'lab.heading.geography',color:'#b9d1ad',landmark:'Jardin',icon:'🌳',marker:'tactile.geography.forest'},
 {name:'La forêt',slot:'lab.option.geography.0.1',color:'#a7c7a1',landmark:'Forêt',icon:'🌲',marker:'tactile.geography.forest'},
 {name:'La montagne',slot:'lab.option.geography.0.2',color:'#cac7ac',landmark:'Montagne',icon:'⛰️',marker:'lab.option.geography.0.2'}
].map(Object.freeze));
export const ROUTE_LANDMARKS=Object.freeze({0:'atlas.10-geographie.maison',4:'atlas.10-geographie.pont',6:'tactile.geography.school'});
export const routeRadius=level=>[32,27,23][Math.max(0,Math.min(2,Math.trunc(level)||0))];
export function distanceToSegment(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;
 const t=den?Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/den)):0;
 return Math.hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)
}
// An uninterrupted stroke must stay inside the current road corridor. Merely
// touching a later checkpoint from across the landscape never advances it.
export function traceRouteSegment(points,count,from,to,radius=32){
 if(!Number.isInteger(count)||count<1||count>points.length||![from?.x,from?.y,to?.x,to?.y,radius].every(Number.isFinite)||radius<=0)return {count,blocked:true};
 let i=count,blocked=false;
 brushSegment(from,to,(x,y)=>{if(blocked||i>=points.length)return;const p={x,y};if(distanceToSegment(p,points[i-1],points[i])>radius){blocked=true;return}const target=points[i];if(Math.hypot(x-target[0],y-target[1])<=radius*.65)i++},7);
 return {count:i,blocked}
}
export function routeDirection(from,to,level=0){
 if(!to)return 'Tu es arrivé à l’école !';
 const dx=to[0]-from[0],dy=to[1]-from[1],horizontal=Math.abs(dx)>Math.abs(dy);
 if(level===0)return horizontal?(dx>0?'Va vers la droite.':'Va vers la gauche.'):(dy<0?'Remonte.':'Descends.');
 return horizontal?(dx>0?'Va vers l’est.':'Va vers l’ouest.'):(dy<0?'Va vers le nord.':'Va vers le sud.')
}
export function routeInstruction(variant,count,level=0){
 const points=ROUTE_LAYOUTS[variant]||ROUTE_POINTS;
 const i=Math.max(1,Math.min(points.length,Math.trunc(count)||1));
 return routeDirection(points[i-1],points[i],level)
}
export function mountRoute(root,{path,variant=0,level=0,progress,advance,graphics,onMistake=()=>{},valid=()=>true}){
 let dead=false,active=null,last=null,ignoreClick=false,ignoreTimer=null;const points=ROUTE_LAYOUTS[variant]||ROUTE_POINTS,scenery=ROUTE_SCENERY[variant]||ROUTE_SCENERY[0],radius=routeRadius(level);
 root.classList.add('route-workspace');root.dataset.routeLandscape=scenery.name;
 const live=()=>!dead&&valid()&&root.isConnected;
 const board=document.createElement('div');board.className='route-board';board.style.cssText='position:relative;width:100%;max-width:640px;aspect-ratio:640/420;border:2px solid #8da78c;border-radius:20px;overflow:hidden;background:'+scenery.color+';margin:0 auto;touch-action:none';root.append(board);
 const backdrop=document.createElement('div');backdrop.className='route-backdrop';backdrop.setAttribute('aria-hidden','true');board.append(backdrop);graphics.attach(backdrop,scenery.slot);
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=420;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.setAttribute('aria-hidden','true');board.append(canvas);
 const ctx=canvas.getContext('2d'),controls=document.createElement('div');controls.className='route-controls';root.append(controls);
 const name=document.createElement('h3');name.textContent=scenery.name;controls.append(name);
 const status=document.createElement('p');status.setAttribute('aria-live','polite');controls.append(status);
 const instruction=document.createElement('p');instruction.setAttribute('aria-live','polite');controls.append(instruction);
 const compass=document.createElement('div');compass.className='route-compass';compass.textContent='N ↑ · E → · S ↓ · O ←';compass.setAttribute('aria-label','Nord en haut, est à droite, sud en bas, ouest à gauche');controls.append(compass);
 const next=document.createElement('button');next.type='button';next.textContent='Avancer sur le chemin';controls.append(next);
 const choice=document.createElement('div');choice.className='route-choices';controls.append(choice);
 const labels={0:'Maison',2:scenery.landmark,4:'Pont',6:'École'},icons={0:'🏠',2:scenery.icon,4:'🌉',6:'🏫'};
 const markerSlots={...ROUTE_LANDMARKS,2:scenery.marker};
 const markers=points.map(([x,y],i)=>{const b=document.createElement('button');b.type='button';b.dataset.route=String(path[i]);b.style.cssText='position:absolute;left:'+x/640*100+'%;top:'+y/420*100+'%;transform:translate(-50%,-50%);width:44px;height:44px;min-width:44px;min-height:44px;padding:2px;border-radius:50%;font-size:20px;touch-action:none';b.textContent=icons[i]||'•';b.setAttribute('aria-label',labels[i]||'Repère '+(i+1));b.onclick=e=>{if(live()&&(!ignoreClick||e.detail===0)&&progress()===i)advance(path[i])};board.append(b);if(markerSlots[i])graphics.attach(b,markerSlots[i]).then(ok=>{if(ok&&b.isConnected)b.classList.add('route-marker-ready')});return b});
 const explorer=document.createElement('span');explorer.className='route-explorer';explorer.textContent='🚶';explorer.setAttribute('aria-hidden','true');board.append(explorer);
 graphics.attachAnimation(explorer,'animation.10-geographie.explorateur-marche').then(ok=>{if(ok&&live()&&explorer.isConnected)explorer.classList.add('sprite-ready')});
 function paint(){
  const count=progress();ctx.clearRect(0,0,640,420);ctx.fillStyle='rgba(234,240,217,.42)';ctx.fillRect(0,0,640,420);
  ctx.fillStyle=variant===2?'#b3b0a1':'rgba(75,130,67,.4)';
  for(const [x,y,r] of [[75,90,35],[140,120,40],[480,300,65],[565,210,40],[345,345,45]]){ctx.beginPath();if(variant===2){ctx.moveTo(x-r,y+r*.7);ctx.lineTo(x,y-r);ctx.lineTo(x+r,y+r*.7);ctx.closePath()}else ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  // The river crosses exactly at the bridge checkpoint. The road remains continuous over it.
  const [bridgeX,bridgeY]=points[4];ctx.fillStyle='rgba(77,154,184,.75)';ctx.fillRect(bridgeX-15,0,30,420);
  const road=(n,color,width)=>{ctx.beginPath();points.slice(0,n).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
  const visible=level>=2?Math.min(points.length,count+1):points.length;
  if(count>1&&count<path.length-1){const [x,y]=points[count-1],target=points[count];const horizontal=Math.abs(target[0]-x)>Math.abs(target[1]-y);const bx=horizontal?x:Math.min(600,x+70),by=horizontal?Math.max(35,y-65):y;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.strokeStyle='#bd9c66';ctx.lineWidth=28;ctx.stroke();ctx.font='28px sans-serif';ctx.fillText('🚧',bx-14,by+10)}
  road(visible,'#9b7952',42);road(visible,'#f5dbad',32);road(count,'#397b50',12);
  ctx.save();ctx.translate(bridgeX,bridgeY);ctx.fillStyle='#95633a';ctx.fillRect(-18,-12,36,24);ctx.strokeStyle='#d9b685';ctx.lineWidth=2;for(let x=-15;x<=15;x+=6){ctx.beginPath();ctx.moveTo(x,-12);ctx.lineTo(x,12);ctx.stroke()}ctx.restore();
  markers.forEach((b,i)=>{b.disabled=i!==count;b.style.pointerEvents=i===count?'auto':'none';b.style.background=i<count?'#d1ebd0':i===count?'#fff5ce':'#f4f3e8';b.style.opacity=i>count?'.75':'1';b.setAttribute('aria-current',i===count?'step':'false')});
  const [x,y]=points[Math.max(0,Math.min(points.length-1,count-1))];explorer.style.left=x/640*100+'%';explorer.style.top=y/420*100+'%';
  status.textContent=count+' / '+path.length+' repères parcourus';const to=points[count];instruction.textContent=routeInstruction(variant,count,level);next.disabled=count>=path.length;choice.replaceChildren();
  if(to&&count>1&&count<path.length-1){const wrong=document.createElement('button');wrong.type='button';wrong.textContent='🚧 Chemin barré';wrong.onclick=()=>{if(live()){onMistake();instruction.textContent='Ce chemin est bloqué. Observe la direction indiquée.'}};const right=document.createElement('button');right.type='button';right.textContent=instruction.textContent;right.onclick=()=>{if(live()&&progress()===count)advance(path[count])};choice.append(...(count%2?[wrong,right]:[right,wrong]))}
 }
 const coord=e=>{const r=board.getBoundingClientRect();return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*420/r.height}};
 const closeTo=(p,point)=>Math.hypot(p.x-point[0],p.y-point[1])<=radius;
 const clear=()=>{active=null;last=null};
 const preventResidualClick=()=>{ignoreClick=true;clearTimeout(ignoreTimer);ignoreTimer=setTimeout(()=>{ignoreClick=false},350)};
 board.onpointerdown=e=>{if(!live()||active!==null||e.button!==0)return;const p=coord(e),i=progress()-1;if(i<0||!closeTo(p,points[i]))return;ignoreClick=false;clearTimeout(ignoreTimer);active=e.pointerId;last=p;try{board.setPointerCapture(e.pointerId)}catch{}};
 board.onpointermove=e=>{if(!live()||active!==e.pointerId||!last)return;if(e.pointerType==='mouse'&&!e.buttons){clear();return}const p=coord(e);e.preventDefault();const count=progress(),result=traceRouteSegment(points,count,last,p,radius);if(Math.hypot(p.x-last.x,p.y-last.y)>2)preventResidualClick();for(let i=count;i<result.count&&live();i++)advance(path[i]);if(result.blocked&&live()){onMistake();instruction.textContent='Reste sur le chemin. Repars du dernier repère.';preventResidualClick();clear();return}last=p};
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{if(active===e.pointerId)clear()};
 next.onclick=()=>{if(live()&&progress()<path.length)advance(path[progress()])};paint();return {refresh:paint,close(){dead=true;clear();clearTimeout(ignoreTimer);next.disabled=true;choice.replaceChildren();for(const b of markers)b.disabled=true;graphics.attachAnimation(explorer,null);explorer.classList.remove('sprite-ready')}}
}
