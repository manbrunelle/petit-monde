import {trafficSignal,trafficPosition} from './drive-traffic.mjs';
// Perspective rendering of the exact 2-D simulation, not a separate racing game.
const W=900,H=500,HORIZON=152,FOCAL=286,EYE=40,NEAR=12,FAR=650;
export function wheelSteering(x){const offset=(x-W/2)/125;return Math.abs(offset)<.10?0:Math.max(-1,Math.min(1,offset))}
export function cockpitGuidance(s){
 if(s.done)return {direction:'done',label:'Bravo !'};
 const p=s.course.checkpoints[s.checkpoint]||s.course.park,dx=p[0]-s.x,dy=p[1]-s.y;
 if(s.checkpoint===s.course.checkpoints.length&&Math.hypot(dx,dy)<45)return {direction:'park',label:'P · Freine pour te garer'};
 const angle=Math.atan2(dy,dx)-s.angle,bearing=Math.atan2(Math.sin(angle),Math.cos(angle));
 if(Math.abs(bearing)>2.35)return {direction:'back',label:'↶ Point derrière toi'};
 if(bearing<-.28)return {direction:'left',label:'← Prochain point à gauche'};
 if(bearing>.28)return {direction:'right',label:'Prochain point à droite →'};
 return {direction:'straight',label:'↑ Tout droit'};
}
export const rearCameraActive=(s,keys={})=>s.speed<-.5||!!keys.reverse&&s.speed<=1;
export const drivingCamera=(s,rear=false)=>rear?{...s,angle:s.angle+Math.PI}:s;
export function miniMapGeometry(course){
 const paths=[course.points,...(course.branches||[])],points=paths.flat();
 const pad=course.width/2+26,minX=Math.min(...points.map(p=>p[0]))-pad,maxX=Math.max(...points.map(p=>p[0]))+pad,minY=Math.min(...points.map(p=>p[1]))-pad,maxY=Math.max(...points.map(p=>p[1]))+pad;
 const scale=Math.min(244/(maxX-minX),116/(maxY-minY)),map=(x,y)=>[135+(x-(minX+maxX)/2)*scale,83+(y-(minY+maxY)/2)*scale];
 return {paths,map,scale};
}
export function drawDriveMiniMap(ctx,s,car){
 const {paths,map,scale}=miniMapGeometry(s.course);
 ctx.clearRect(0,0,270,150);box(ctx,2,2,266,146,13,'#153e46f5','#dcead4');
 ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff4c6';ctx.fillText('Parcours',14,17);ctx.textAlign='right';ctx.fillText(s.checkpoint+'/'+s.course.checkpoints.length,255,17);
 const trace=(p,color,width)=>{ctx.beginPath();p.forEach((v,i)=>{const [x,y]=map(...v);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
 for(const p of paths)trace(p,'#9bafa9',Math.max(5,s.course.width*scale*.43));
 trace(paths[0],'#ffda67',4.5);
 s.course.checkpoints.forEach((p,i)=>{const [x,y]=map(...p);oval(ctx,x,y,i===s.checkpoint?5.8:4.2,i===s.checkpoint?5.8:4.2,i<s.checkpoint?'#82da91':'#fff1a2')});
 const [px,py]=map(...s.course.park);box(ctx,px-8,py-8,16,16,3,'#aeddeb','#fff');ctx.font='bold 12px sans-serif';ctx.fillStyle='#153e46';ctx.textAlign='center';ctx.fillText('P',px,py);
 const [x,y]=map(s.x,s.y);ctx.translate(x,y);ctx.rotate(s.angle);oval(ctx,0,0,10,10,'#153e46');poly(ctx,[[10,0],[-7,-6],[-4,0],[-7,6]],car.color,'#fff');ctx.restore();
}
export function cameraPoint(s,x,y,z=0){const dx=x-s.x,dy=y-s.y,co=Math.cos(s.angle),si=Math.sin(s.angle);return {depth:dx*co+dy*si,side:-dx*si+dy*co,z}}
function project(p){return [W/2+p.side*FOCAL/p.depth,HORIZON+(EYE-p.z)*FOCAL/p.depth]}
export function projectRoadPoint(s,x,y,z=0){const p=cameraPoint(s,x,y,z);return p.depth>=NEAR&&p.depth<=FAR?{x:project(p)[0],y:project(p)[1],depth:p.depth}:null}
function clipPlane(points,d,sign){
 const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=sign*(a.depth-d)>=0,inb=sign*(b.depth-d)>=0;if(ina)out.push(a);if(ina!==inb){const t=(d-a.depth)/(b.depth-a.depth);out.push({depth:d,side:a.side+(b.side-a.side)*t,z:a.z+(b.z-a.z)*t})}}return out
}
function poly(ctx,points,color,stroke){if(points.length<3)return;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function ground(ctx,s,points,color){const p=clipPlane(clipPlane(points.map(([x,y,z=0])=>cameraPoint(s,x,y,z)),NEAR,1),FAR,-1);poly(ctx,p.map(project),color)}
function disk(ctx,s,x,y,r,color){ground(ctx,s,Array.from({length:16},(_,i)=>[x+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8)]),color)}
function roadQuad(a,b,w){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),x=-dy/l*w/2,y=dx/l*w/2;return [[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]]}
function box(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function oval(ctx,x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function roadArt(ctx,s){
 const c=s.course,paths=[c.points,...(c.branches||[])],segments=paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b]));
 for(const [a,b] of segments)ground(ctx,s,roadQuad(a,b,c.width+15),'#e3d8b8');
 for(const p of paths)for(const [x,y] of p)disk(ctx,s,x,y,(c.width+15)/2,'#e3d8b8');
 for(const [a,b] of segments)ground(ctx,s,roadQuad(a,b,c.width),'#616d72');
 for(const p of paths)for(const [x,y] of p)disk(ctx,s,x,y,c.width/2,'#616d72');
 for(const [a,b] of segments){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);for(let t=0;t<l;t+=32){const p=[a[0]+dx*t/l,a[1]+dy*t/l],end=Math.min(l,t+14),q=[a[0]+dx*end/l,a[1]+dy*end/l];ground(ctx,s,roadQuad(p,q,2.7),'#fff4cf')}}
 for(const [i,p] of c.checkpoints.entries())disk(ctx,s,...p,i===s.checkpoint?17:11,i<s.checkpoint?'#73d38a':'#ffe168');
 for(const [i,p] of (c.stops??(c.stop?[c.stop]:[])).entries())disk(ctx,s,...p,17,(s.stopsDone?.[i]??s.stopDone)?'#73d38a':'#d95643')
 for(const rule of c.rules||[]){const [x,y]=rule.point,[dx,dy]=rule.direction;
  if(rule.type==='crossing')for(let t=-c.width/2+9;t<c.width/2-5;t+=12){const p=[x-dy*t-dx*14,y+dx*t-dy*14],q=[x-dy*t+dx*14,y+dx*t+dy*14];ground(ctx,s,roadQuad(p,q,6),'#fff9e8')}
  else{const line=[x-dx*10,y-dy*10],p=[line[0]-dy*(c.width/2-4),line[1]+dx*(c.width/2-4)],q=[line[0]+dy*(c.width/2-4),line[1]-dx*(c.width/2-4)];ground(ctx,s,roadQuad(p,q,3),'#fff9e8')}
 }
 const [px,py]=c.park;ground(ctx,s,[[px-27,py-27],[px+27,py-27],[px+27,py+27],[px-27,py+27]],'#9acdde');for(const [a,b] of [[[px-27,py-27],[px+27,py-27]],[[px+27,py-27],[px+27,py+27]],[[px+27,py+27],[px-27,py+27]],[[px-27,py+27],[px-27,py-27]]])ground(ctx,s,roadQuad(a,b,2.6),'#faf7de')
}
function scenery(ctx,s,trees){
 const objects=[];const add=(x,y,type,data={})=>{const p=projectRoadPoint(s,x,y);if(p&&p.x>-260&&p.x<W+260)objects.push({...data,...p,type})};
 for(const [x,y] of trees)add(x,y,'tree');
 for(const p of s.course.places||[])add(p.x,p.y+22,'house',p);
 for(const rule of s.course.rules||[]){const [x,y]=rule.point,[dx,dy]=rule.direction;add(x-dy*(s.course.width/2+12),y+dx*(s.course.width/2+12),'sign',{rule});if(rule.type==='crossing'&&trafficSignal(rule,s.traffic?.[rule.id])==='walking'){const p=trafficPosition(rule,s.traffic?.[rule.id]);add(...p,'person')}}
 for(const [x,y] of (s.course.stops??(s.course.stop?[s.course.stop]:[]))){const roads=s.course.points;let n=roads.slice(1).findIndex((b,i)=>{const a=roads[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);return Math.abs(Math.hypot(x-a[0],y-a[1])+Math.hypot(x-b[0],y-b[1])-d)<2});if(n<0)n=0;const a=roads[n],b=roads[n+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);add(x-(b[1]-a[1])/len*(s.course.width/2+10),y+(b[0]-a[0])/len*(s.course.width/2+10),'stop')}
 const p=s.course.park;add(p[0],p[1],'park');const cp=s.course.checkpoints[s.checkpoint];if(cp)add(...cp,'marker');
 objects.sort((a,b)=>b.depth-a.depth);
 for(const o of objects){const k=Math.min(6,FOCAL/o.depth),x=o.x,y=o.y;
  if(o.type==='tree'){oval(ctx,x+5*k,y+1*k,22*k,5*k,'#36583b44');ctx.fillStyle='#785138';ctx.fillRect(x-3*k,y-29*k,6*k,29*k);oval(ctx,x+3*k,y-35*k,19*k,23*k,'#3b704e');oval(ctx,x-6*k,y-41*k,15*k,20*k,'#5d9b5b');oval(ctx,x-10*k,y-48*k,9*k,10*k,'#98c77b')}
  else if(o.type==='house'){const w=57*k,h=43*k;box(ctx,x-w/2,y-h,w,h,2*k,o.color||'#d6b38d','#66756e');poly(ctx,[[x-w*.6,y-h],[x,y-h-23*k],[x+w*.6,y-h]],'#9b594c');ctx.fillStyle='#d9f4f4';ctx.fillRect(x-20*k,y-31*k,12*k,12*k);ctx.fillRect(x+8*k,y-31*k,12*k,12*k);ctx.fillStyle='#67554b';ctx.fillRect(x-5*k,y-16*k,10*k,16*k);if(k>.7){ctx.font='bold '+Math.min(16,7*k)+'px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff7e2';ctx.fillText(o.label||'',x,y-h+7*k)}}
  else if(o.type==='sign'){ctx.fillStyle='#4b5a60';ctx.fillRect(x-2*k,y-49*k,4*k,49*k);if(o.rule.type==='light'){box(ctx,x-9*k,y-69*k,18*k,31*k,3*k,'#253c45');const state=trafficSignal(o.rule,s.traffic?.[o.rule.id]);for(const [i,color] of ['red','amber','green'].entries())oval(ctx,x,y-(62-i*10)*k,3.8*k,3.8*k,state===color?({red:'#ff5250',amber:'#ffc74c',green:'#56f595'})[color]:'#65747a')}
   else{box(ctx,x-12*k,y-60*k,24*k,23*k,3*k,'#286c9c','#fff');ctx.fillStyle='#fff';ctx.font='bold '+Math.min(32,16*k)+'px sans-serif';ctx.textAlign='center';ctx.fillText('↟',x,y-43*k)}}
  else if(o.type==='stop'){ctx.fillStyle='#52646a';ctx.fillRect(x-1.6*k,y-44*k,3.2*k,44*k);poly(ctx,Array.from({length:8},(_,i)=>[x+12*k*Math.cos((i+.5)*Math.PI/4),y-48*k+12*k*Math.sin((i+.5)*Math.PI/4)]),'#bc4438','#fff');ctx.fillStyle='#fff';ctx.font='bold '+Math.min(20,7*k)+'px sans-serif';ctx.textAlign='center';ctx.fillText('STOP',x,y-46*k)}
  else if(o.type==='person'){oval(ctx,x,y-31*k,5*k,5*k,'#ac7651');box(ctx,x-6*k,y-26*k,12*k,16*k,3*k,'#edc258');ctx.strokeStyle='#344d61';ctx.lineWidth=Math.max(2,3*k);ctx.beginPath();ctx.moveTo(x-3*k,y-11*k);ctx.lineTo(x-5*k,y);ctx.moveTo(x+3*k,y-11*k);ctx.lineTo(x+6*k,y);ctx.stroke()}
  else if(o.type==='park'){box(ctx,x-10*k,y-18*k,20*k,19*k,3*k,'#a2dbec','#f5faf2');ctx.fillStyle='#245263';ctx.font='bold '+Math.min(22,12*k)+'px sans-serif';ctx.textAlign='center';ctx.fillText('P',x,y-4*k)}
  else if(o.type==='marker'){ctx.fillStyle='#ffe16a';ctx.beginPath();ctx.moveTo(x,y-8*k);ctx.lineTo(x-6*k,y-18*k);ctx.lineTo(x+6*k,y-18*k);ctx.closePath();ctx.fill()}
 }
}
export function drawCockpit(ctx,s,car,{steer=0,lights=false,indicator='',trees=[],rear=false}={}){
 const vehicleState=s;s=drivingCamera(s,rear);
 ctx.clearRect(0,0,W,H);const sky=ctx.createLinearGradient(0,0,0,HORIZON);sky.addColorStop(0,'#83c8eb');sky.addColorStop(1,'#e1f1e8');ctx.fillStyle=sky;ctx.fillRect(0,0,W,HORIZON+1);const grass=ctx.createLinearGradient(0,HORIZON,0,H);grass.addColorStop(0,'#a4bf83');grass.addColorStop(1,'#6fa36e');ctx.fillStyle=grass;ctx.fillRect(0,HORIZON,W,H-HORIZON);
 // Distant hills and clouds shift with the direction of the car rather than remaining fixed.
 const shift=((s.angle/(Math.PI*2)*360)%180+180)%180;
 for(let i=-1;i<7;i++){const x=i*180-shift;oval(ctx,x,147,130,34,'#88b19c');oval(ctx,x+65,153,100,25,'#739b82')}
 ctx.fillStyle=grass;ctx.fillRect(0,HORIZON,W,H-HORIZON);
 for(let i=-1;i<6;i++){const x=i*205-shift*1.1,y=55+(i+1)%3*17;oval(ctx,x,y,40,12,'#f3f8f6dd');oval(ctx,x-12,y-8,20,13,'#f3f8f6dd');oval(ctx,x+12,y-5,25,15,'#f3f8f6dd')}
 roadArt(ctx,s);scenery(ctx,s,trees);
 if(lights&&!rear){const beam=ctx.createLinearGradient(0,180,0,375);beam.addColorStop(0,'#fff5b900');beam.addColorStop(1,'#fff5b966');poly(ctx,[[230,190],[670,190],[830,385],[70,385]],beam)}
 if(rear){
  // Parking guides follow the actual reverse camera and are not automatic steering.
  const a=s.angle,co=Math.cos(a),si=Math.sin(a),world=(d,w)=>[s.x+d*co-w*si,s.y+d*si+w*co];
  for(const side of [-19,19]){
   ground(ctx,s,roadQuad(world(18,side),world(47,side),2.1),'#ed6756');
   ground(ctx,s,roadQuad(world(47,side),world(86,side),2.1),'#f8d45f');
   ground(ctx,s,roadQuad(world(86,side),world(145,side),2.1),'#76d88b');
  }
  ground(ctx,s,roadQuad(world(47,-19),world(47,19),2),'#f8d45f');ground(ctx,s,roadQuad(world(86,-19),world(86,19),2),'#76d88b');
 }
 s=vehicleState;
 // Cabin windshield frame, coloured bonnet, dashboard and wheel.
 poly(ctx,[[0,0],[900,0],[900,42],[0,30]],'#344b54');
 poly(ctx,[[0,20],[36,25],[91,360],[0,415]],'#2f444d');poly(ctx,[[900,20],[864,25],[809,360],[900,415]],'#2f444d');
 if(!rear){box(ctx,359,9,182,38,10,'#253b45','#71868e');box(ctx,366,15,168,26,6,'#a9c5cb');ctx.fillStyle='#648794';ctx.fillRect(370,30,160,6)}
 else{box(ctx,349,9,202,34,10,'#253b45','#f4e3a8');ctx.fillStyle='#fff1c7';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CAMÉRA ARRIÈRE',450,27)}
 poly(ctx,[[85,395],[270,357],[630,357],[815,395]],car.color,'#2b424b');if(car.stripes){poly(ctx,[[433,358],[446,358],[436,393],[415,393]],'#fff4d0');poly(ctx,[[455,358],[468,358],[484,393],[463,393]],'#fff4d0')}
 const dash=ctx.createLinearGradient(0,380,0,500);dash.addColorStop(0,'#475e68');dash.addColorStop(1,'#243943');poly(ctx,[[0,389],[140,384],[345,376],[555,376],[760,384],[900,389],[900,500],[0,500]],dash);
 // Readable instrument cluster; wheel is fully visible and follows analog touch steering.
 box(ctx,306,380,288,85,18,'#152c36','#75929b');
 ctx.fillStyle='#d8f6e8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 25px sans-serif';ctx.fillText(String(Math.round(Math.abs(s.speed)*.45)),344,409);ctx.font='11px sans-serif';ctx.fillText('km/h · jeu',344,433);
 ctx.font='bold 27px sans-serif';ctx.fillText(rear?'R':Math.abs(s.speed)<1?'N':'D',555,411);
 if(lights){ctx.fillStyle='#a0e8ac';ctx.fillRect(542,432,25,5)}
 if(indicator&&Math.floor((s.clock||0)*2)%2===0){ctx.fillStyle='#7bee9f';ctx.font='bold 22px sans-serif';ctx.fillText(indicator==='left'?'◀':'▶',indicator==='left'?373:527,397)}
 ctx.save();ctx.translate(450,421);ctx.rotate(steer*.96);
 ctx.strokeStyle='#132630';ctx.lineWidth=23;ctx.beginPath();ctx.arc(0,0,65,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#617e89';ctx.lineWidth=3;ctx.stroke();
 ctx.strokeStyle='#2d4753';ctx.lineWidth=15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-54,-36);ctx.lineTo(0,0);ctx.lineTo(54,-36);ctx.moveTo(0,0);ctx.lineTo(0,56);ctx.stroke();
 oval(ctx,0,0,29,25,'#344e5b');oval(ctx,0,0,12,10,'#7c9da3');
 // Bright top stripe makes the rotation obvious at a glance.
 ctx.strokeStyle='#f8c963';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,65,-Math.PI/2-.16,-Math.PI/2+.16);ctx.stroke();ctx.restore();
}
