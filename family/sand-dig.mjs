// Continuous tactile excavation. Canvas is a UI surface, not a generated asset.
export const SAND_WIDTH=640,SAND_HEIGHT=420;
export const FOSSIL_POSITIONS=Object.freeze([[318,61],[415,152],[98,219],[213,319],[479,348]].map(Object.freeze));
export function brushSegment(from,to,stamp,step=12){
 const distance=Math.hypot(to.x-from.x,to.y-from.y),n=Math.max(1,Math.ceil(distance/step));
 for(let i=0;i<=n;i++)stamp(from.x+(to.x-from.x)*i/n,from.y+(to.y-from.y)*i/n)
}
export function mountSand(root,{graphics,positions=FOSSIL_POSITIONS,draw,found,discover,valid=()=>true}){
 let dead=false,active=null,last=null,scan=0;const revealed=new Set(),bitmaps=new Map();
 const live=()=>!dead&&valid()&&root.isConnected;
 const board=document.createElement('div');board.style.cssText='position:relative;width:100%;max-width:640px;aspect-ratio:640/420;border:2px solid #aa8555;border-radius:20px;overflow:hidden;background:#d1aa73;margin:12px auto';
 root.append(board);
 function layer(){const canvas=document.createElement('canvas');canvas.width=SAND_WIDTH;canvas.height=SAND_HEIGHT;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';board.append(canvas);return canvas}
 const bottom=layer(),top=layer(),under=bottom.getContext('2d'),sand=top.getContext('2d',{willReadFrequently:true});bottom.setAttribute('aria-hidden','true');top.style.touchAction='none';top.style.cursor='crosshair';top.setAttribute('aria-label','Terrain de fouille : frotte le sable avec ton doigt pour dégager les fossiles');top.setAttribute('role','img');
 const count=document.createElement('p');count.setAttribute('aria-live','polite');root.append(count);
 const alternate=document.createElement('button');alternate.type='button';alternate.textContent='Balayer une bande de sable';root.append(alternate);
 const resetPointer=()=>{active=null;last=null};
 const refreshCount=()=>{const n=positions.filter((_,i)=>found(i)).length;count.textContent=n+' / '+positions.length+' fossiles dégagés';alternate.disabled=n===positions.length};
 function texture(ctx,light,dark,seed){let state=seed;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};const g=ctx.createLinearGradient(0,0,SAND_WIDTH,SAND_HEIGHT);g.addColorStop(0,light);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.fillRect(0,0,SAND_WIDTH,SAND_HEIGHT);
  for(let i=0;i<14500;i++){ctx.fillStyle=i%3===0?'rgba(255,244,215,.36)':'rgba(94,57,25,.15)';const x=random()*SAND_WIDTH,y=random()*SAND_HEIGHT,r=.35+random()*1.25;ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,Math.PI*2);ctx.fill()}
 }
 function paintUnder(){texture(under,'#a97b4d','#795735',13);for(const [i,[x,y]] of positions.entries()){if(draw){draw(under,i,x,y);continue}const image=bitmaps.get(i);if(image){under.drawImage(image,x-40,y-40,80,80)}else{under.save();under.translate(x,y);under.rotate((i-2)*.35);under.font='44px system-ui';under.textAlign='center';under.textBaseline='middle';under.fillText(i===0?'💀':'🦴',0,0);under.restore()}}}
 paintUnder();texture(sand,'#edcc91','#caa36b',27);
 if(!draw&&graphics)for(let i=0;i<positions.length;i++){Promise.resolve(graphics.resource('tactile.fossils.part.'+i)).then(async r=>{if(!r||!live())return;const bitmap=await createImageBitmap(r.blob);if(!live()){bitmap.close();return}bitmaps.set(i,bitmap);paintUnder()}).catch(()=>{})}
 function stamp(x,y){sand.save();sand.globalCompositeOperation='destination-out';const g=sand.createRadialGradient(x,y,22,x,y,39);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.68,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');sand.fillStyle=g;sand.beginPath();sand.arc(x,y,39,0,2*Math.PI);sand.fill();sand.restore()}
 function detect(){for(const [i,[x,y]] of positions.entries()){if(!live())break;if(revealed.has(i)||found(i))continue;const data=sand.getImageData(x-16,y-16,33,33).data;let empty=0;for(let p=3;p<data.length;p+=4)if(data[p]<40)empty++;if(empty>=33*33*.7){revealed.add(i);discover(i)}}refreshCount()}
 function stroke(from,to){if(!live())return;brushSegment(from,to,stamp);detect()}
 function coords(e){const r=top.getBoundingClientRect();return {x:(e.clientX-r.left)*SAND_WIDTH/r.width,y:(e.clientY-r.top)*SAND_HEIGHT/r.height}}
 top.onpointerdown=e=>{if(!live()||active!==null||e.button!==0)return;e.preventDefault();active=e.pointerId;last=coords(e);try{top.setPointerCapture(e.pointerId)}catch{}stroke(last,last)};
 top.onpointermove=e=>{if(active!==e.pointerId||!live()||!last)return;if(e.pointerType==='mouse'&&!e.buttons){resetPointer();return}e.preventDefault();const p=coords(e);stroke(last,p);last=p};
 top.onpointerup=top.onpointercancel=top.onlostpointercapture=e=>{if(active===e.pointerId)resetPointer()};
 alternate.onclick=()=>{if(!live())return;const y=20+scan*32;scan=(scan+1)%13;stroke({x:0,y},{x:SAND_WIDTH,y})};
 refreshCount();return {refresh:refreshCount,close(){dead=true;resetPointer();for(const bitmap of bitmaps.values())bitmap.close();bitmaps.clear()}}
}

