import {brushSegment} from './sand-dig.mjs';
// Schematic path with continuous pointer tracing; no generated assets.
export const ROUTE_POINTS=Object.freeze([[65,340],[155,340],[155,235],[278,235],[278,125],[405,125],[560,60]].map(Object.freeze));
export const ROUTE_LAYOUTS=Object.freeze([ROUTE_POINTS,[[65,340],[65,220],[205,220],[205,110],[390,110],[390,60],[560,60]],[[65,340],[240,340],[240,260],[440,260],[440,160],[560,160],[560,60]]].map(a=>Object.freeze(a.map(Object.freeze))));
export function mountRoute(root,{path,variant=0,progress,advance,graphics,valid=()=>true}){
 let dead=false,active=null,last=null;const points=ROUTE_LAYOUTS[variant]||ROUTE_POINTS;
 const live=()=>!dead&&valid()&&root.isConnected;
 const board=document.createElement('div');board.style.cssText='position:relative;width:100%;max-width:640px;aspect-ratio:640/420;border:2px solid #8da78c;border-radius:20px;overflow:hidden;background:#dce7cf;margin:12px auto;touch-action:none';root.append(board);
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=420;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.setAttribute('aria-hidden','true');board.append(canvas);
 const ctx=canvas.getContext('2d'),status=document.createElement('p');status.setAttribute('aria-live','polite');root.append(status);
 const instruction=document.createElement('p');instruction.setAttribute('aria-live','polite');root.append(instruction);const next=document.createElement('button');next.type='button';next.textContent='Avancer sur le chemin';root.append(next);
 const labels={0:'Maison',2:'Forêt',4:'Pont',6:'École'},icons={0:'🏠',2:'🌳',4:'🌉',6:'🏫'};
 const markers=points.map(([x,y],i)=>{const b=document.createElement('button');b.type='button';b.dataset.route=String(path[i]);b.style.cssText='position:absolute;left:'+x/640*100+'%;top:'+y/420*100+'%;transform:translate(-50%,-50%);min-width:44px;min-height:44px;padding:4px;border-radius:50%;font-size:20px;touch-action:none';b.textContent=icons[i]||'•';b.setAttribute('aria-label',labels[i]||'Repère '+(i+1));b.onclick=()=>{if(live()&&progress()===i)advance(path[i])};board.append(b);if(i===2||i===6)graphics.attach(b,i===2?'tactile.geography.forest':'tactile.geography.school');return b});
 function paint(){const count=progress();ctx.clearRect(0,0,640,420);ctx.fillStyle='#b9d1ad';for(const [x,y,r] of [[75,90,35],[140,120,40],[480,300,65],[565,210,40],[345,345,45]]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#8cc5d9';ctx.fillRect(235,78,86,98);
 const line=(n,color,width)=>{ctx.beginPath();points.slice(0,n).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};line(7,'#bd9c66',38);line(7,'#f2dfaf',29);line(count,'#397b50',12);
 markers.forEach((b,i)=>{b.disabled=i!==count;b.style.pointerEvents=i===count?'auto':'none';b.style.background=i<count?'#d1ebd0':i===count?'#fff5ce':'#f4f3e8';b.style.opacity=i>count?'.75':'1';b.setAttribute('aria-current',i===count?'step':'false')});status.textContent=count+' / '+path.length+' repères parcourus';const from=points[count-1],to=points[count];instruction.textContent=!to?'Tu es arrivé à l’école !':Math.abs(to[0]-from[0])>Math.abs(to[1]-from[1])?(to[0]>from[0]?'Va vers la droite.':'Va vers la gauche.'):(to[1]<from[1]?'Remonte.':'Descends.');next.disabled=count>=path.length}
 const coord=e=>{const r=board.getBoundingClientRect();return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*420/r.height}};
 const closeTo=(p,point)=>Math.hypot(p.x-point[0],p.y-point[1])<=30;
 const clear=()=>{active=null;last=null};
 board.onpointerdown=e=>{if(!live()||active!==null||e.button!==0)return;const p=coord(e),i=progress()-1;if(i<0||!closeTo(p,points[i]))return;active=e.pointerId;last=p;try{board.setPointerCapture(e.pointerId)}catch{}};
 board.onpointermove=e=>{if(!live()||active!==e.pointerId||!last)return;if(e.pointerType==='mouse'&&!e.buttons){clear();return}const p=coord(e);e.preventDefault();brushSegment(last,p,(x,y)=>{const i=progress();if(live()&&i<path.length&&closeTo({x,y},ROUTE_POINTS[i]))advance(path[i])},10);last=p};
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{if(active===e.pointerId)clear()};
 next.onclick=()=>{if(live()&&progress()<path.length)advance(path[progress()])};paint();return {refresh:paint,close(){dead=true;clear()}}
}
