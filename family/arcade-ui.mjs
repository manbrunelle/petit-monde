import {arcadeStep,validateArcade} from './arcade.mjs';
export function checkpointArcade(state,save,valid=()=>true){if(!valid())return {ok:false,error:'Profil indisponible'};try{save(validateArcade(state));return {ok:true}}catch(e){return {ok:false,error:e?.message||'Erreur de stockage'}}}
export function mountArcade(root,{initial,save,valid=()=>true}){
 let s=validateArcade(initial),running=false,dead=false,raf=0,last=0,acc=0,checkpoint=0,controls=[null,null],pointers=new Map();
 if(s.game==='racing')s={...s,speed:[0,0]};
 const el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;root.append(e);return e};
 el('p',s.game==='racing'?'Maintiens le doigt sur ta moitié : change de voie pour éviter les obstacles.':'Déplace ta raquette ou ta ligne de joueurs sur ta moitié du terrain.');
 const info=el('p','');info.setAttribute('aria-live','polite');const canvas=el('canvas');canvas.width=600;canvas.height=360;canvas.className='air-field';canvas.setAttribute('aria-label','Terrain arcade local');const c=canvas.getContext('2d');
 function persist(){const result=checkpointArcade(s,save,valid);if(!result.ok){running=false;cancelAnimationFrame(raf);controls=[null,null];pointers.clear();if(s.game==='racing')s={...s,speed:[0,0]};info.textContent='Sauvegarde impossible : '+result.error;b.textContent='Réessayer la sauvegarde';return false}info.textContent='';return true}
 function draw(){c.fillStyle=s.game==='foosball'?'#dcebd4':'#e0edf3';c.fillRect(0,0,600,360);c.strokeStyle='#527b75';c.lineWidth=2;c.strokeRect(2,2,596,356);c.beginPath();c.moveTo(300,0);c.lineTo(300,360);c.stroke();
  if(s.game==='racing'){for(let i=0;i<2;i++){const left=i*300;for(let lane=0;lane<3;lane++){c.strokeStyle='#a1acae';c.strokeRect(left+lane*100,0,100,360)}for(let n=1;n<14;n++){const y=300-(n*80-s.distance[i])*1.5;if(y>0&&y<350){c.fillStyle='#956e3d';c.fillRect(left+(n%3)*100+25,y,50,12)}}c.fillStyle=i?'#b74a3d':'#256ca4';c.fillRect(left+s.lanes[i]*100+32,286,36,52)}}
  else {for(let i=0;i<2;i++){c.fillStyle=i?'#b74a3d':'#256ca4';const x=i?560:40,y=s.players[i],reach=s.junior?65:s.game==='foosball'?48:42;if(s.game==='foosball'){for(const off of [-25,0,25]){c.beginPath();c.arc(x,y+off,13,0,Math.PI*2);c.fill()}}else c.fillRect(x-5,y-reach,10,reach*2)}c.fillStyle='#25363a';c.beginPath();c.arc(s.ball.x,s.ball.y,8,0,Math.PI*2);c.fill()}
  if(!info.textContent.startsWith('Sauvegarde impossible'))info.textContent=(s.game==='racing'?s.distance.map(x=>Math.floor(x)+' m').join(' – '):s.scores.join(' – '))+(s.finished?' · Partie terminée':running?'':' · Pause')
 }
 const b=el('button','Démarrer');b.type='button';b.onclick=()=>running?pause():start();
 function pause(){running=false;cancelAnimationFrame(raf);controls=[null,null];pointers.clear();if(s.game==='racing')s={...s,speed:[0,0]};b.textContent='Reprendre';persist();draw()}
 function start(){if(dead||!valid())return;if(!persist()){draw();return}if(s.finished){b.textContent='Partie terminée';draw();return}running=true;last=0;acc=0;checkpoint=performance.now();b.textContent='Pause';raf=requestAnimationFrame(loop)}
 function loop(t){if(!running)return;if(!valid()){running=false;cancelAnimationFrame(raf);controls=[null,null];pointers.clear();return}if(last)acc+=Math.min(100,t-last);last=t;while(acc>=1000/60){s=arcadeStep(s,controls);acc-=1000/60}draw();if(t-checkpoint>=1000){if(!persist()){draw();return}checkpoint=t}if(s.finished){pause();return}raf=requestAnimationFrame(loop)}
 function xy(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*360/r.height]}
 function move(e){if(!running||!pointers.has(e.pointerId))return;const i=pointers.get(e.pointerId),[x,y]=xy(e);controls[i]=s.game==='racing'?{lane:Math.max(0,Math.min(2,Math.floor((x-i*300)/100))),speed:5}:{y:Math.max(0,Math.min(360,y))}}
 canvas.onpointerdown=e=>{if(!running)return;const [x]=xy(e),i=x<300?0:1;if(s.solo&&i===1||[...pointers.values()].includes(i))return;pointers.set(e.pointerId,i);canvas.setPointerCapture(e.pointerId);move(e)};canvas.onpointermove=move;canvas.onpointerup=canvas.onpointercancel=e=>{const i=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(i!==undefined)controls[i]=s.game==='racing'?{speed:0}:null};
 const hide=()=>{if(document.hidden&&running)pause()};document.addEventListener('visibilitychange',hide);persist();draw();return ()=>{dead=true;document.removeEventListener('visibilitychange',hide);if(valid()&&running)pause();else{running=false;cancelAnimationFrame(raf);controls=[null,null];pointers.clear()}}
}
