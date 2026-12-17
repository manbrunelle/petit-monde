import {EXTRA} from './extra-games.mjs';
import {graphicsSession} from './graphics-binding.mjs';
import {renderExtra,sayRule} from './extra-ui.mjs';
import {mountQR} from './qr-ui.mjs';
import {createDirectLink} from './direct-link.mjs';
import {createRoom,createGuest} from './room.mjs';
import {createSession,realtime} from './game-session.mjs';
import {shuffledDeck} from './games.mjs';
const names={'pong-arcade':'Pong arcade','racing-arcade':'Course arcade','foosball-arcade':'Baby-foot arcade',morpion:'Morpion',connect4:'Puissance 4',memory:'Memory',air:'Air palet',...Object.fromEntries(Object.entries(EXTRA).map(([k,v])=>[k,v.label]))};
const icons=['🦖','🚒','🐶','🚜','🐬','🚂','🦋','🚀','🐢','🐠','🦕','🐘','🚁','🚗','🐱','⭐'];
export function mountConnected(root,{owner,store,authorize}){const graphics=graphicsSession();
 let disposed=false,mode=null,room=null,guest=null,guestLink=null,seq=0,frame=0,lastPaint=0,lastTick=0,acc=0,lastBoardKey='';
 const links=new Map(),timers=[],qrCleanups=[];
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const btn=(p,label,fn)=>{const b=el('button',label,p);b.type='button';b.onclick=async()=>{if(disposed||!b.isConnected)return;try{await fn()}catch(e){if(!disposed)notice.textContent=e.message}};return b};
 const notice=el('p','Un adulte doit autoriser le jumelage sur chaque appareil. Aucune découverte publique.');notice.setAttribute('role','status');
 const setup=el('div'),panels=el('div'),board=el('div'),info=el('p',''),retrySaveButton=btn(root,'Réessayer la sauvegarde',()=>guest?.retrySave());retrySaveButton.hidden=true;
 function save(s){store.save(owner,s)}
 function pairing(parent,kind,id){
  const box=el('section',undefined,parent);box.className='game-tile';el('h3',kind==='host'?'Appareil '+id.slice(-1):'Rejoindre un salon',box);
  const input=el('textarea',undefined,box);input.rows=4;input.placeholder=kind==='host'?'Coller la réponse de l’autre appareil':'Coller l’invitation de l’hôte';input.setAttribute('aria-label','Code reçu');
  const output=el('textarea',undefined,box);output.readOnly=true;output.rows=4;output.setAttribute('aria-label','Code à transmettre');
  const code=el('p','',box),status=el('p','Non connecté',box);status.setAttribute('aria-live','polite');
  let link,attached=false,approved=false,everAttached=false;
  function onState(s){
   if(disposed||!link)return;
   status.textContent=s.ready?'Jumelage confirmé':s.transport+' · '+s.channel;
   code.textContent=s.code?'Comparer sur les deux écrans : '+s.code:'';
   confirmButton.disabled=!s.code||approved;
   if(s.ready&&!attached){attached=true;if(kind==='host'){if(everAttached)room.reconnect(id,m=>link.send(m));else room.attach(id,m=>link.send(m))}else {guestLink=link;if(everAttached&&guest.report().invitation)try{guest.request()}catch{}}everAttached=true}
   if(!s.ready&&attached){attached=false;if(kind==='host')room.disconnect(id);else guest.disconnect()}
  }
  function fresh(){const old=link;link=null;if(old)old.close();if(attached){if(kind==='host')room.disconnect(id);else guest.disconnect()}attached=false;approved=false;everAttached=false;
   const freshLink=createDirectLink({onState:s=>{if(link===freshLink)onState(s)},onMessage:m=>{if(disposed||link!==freshLink)return;if(kind==='host')room.receive(id,m);else guest.receive(m)}});link=freshLink;
   if(kind==='host')links.set(id,link);else guestLink=link;
  }
  btn(box,kind==='host'?'Créer / recréer invitation':'Lire invitation et créer réponse',async()=>{if(!await authorize()||disposed)return;fresh();const l=link;const value=kind==='host'?await l.makeOffer():await l.acceptOffer(input.value);if(disposed||link!==l)return;output.value=value;notice.textContent='Transmettre le code complet en privé à l’autre appareil.'});
  if(kind==='host')btn(box,'Lire la réponse',async()=>{if(!link)throw Error('Créer une invitation d’abord');await link.acceptAnswer(input.value)});
  const confirmButton=btn(box,'Les codes sont identiques',async()=>{const l=link;if(!l||!l.state().code)throw Error('Code indisponible');if(!await authorize()||disposed||link!==l)return;approved=true;l.approve()});confirmButton.disabled=true;
  btn(box,'Télécharger le code',()=>{if(!output.value)throw Error('Aucun code');const u=URL.createObjectURL(new Blob([output.value],{type:'text/plain'})),a=document.createElement('a');a.href=u;a.download='invitation-notre-univers.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
  qrCleanups.push(mountQR(box,{output,input,notice}));
  const file=el('input',undefined,box);file.type='file';file.accept='.txt,text/plain';file.setAttribute('aria-label','Importer un code');file.onchange=async()=>{try{const f=file.files[0];if(f&&f.size<=64000)input.value=await f.text();else throw Error('Code invalide')}catch(e){notice.textContent=e.message}};
 }
 function render(r){
  if(disposed)return;
  const isHost=mode==='host',s=isHost?r.session:r.session,role=isHost?(s.game==='morpion'?'X':s.game==='connect4'?1:0):r.invitation?.role;
  const paused=r.paused||isHost&&!r.started||!isHost&&(!r.accepted||!!r.saveError);
  info.textContent=isHost?r.players.map(p=>p.id+' : '+(p.connected?(p.quality||'local'):'déconnecté')).join(' · '):r.invitation?'Invitation : '+names[r.invitation.game]:'En attente d’une invitation';
  if(r.invitation?.private)info.textContent+=' · Sauvegarde complète sur l’appareil hôte';
  if(r.saveError)info.textContent+=' · Sauvegarde : '+r.saveError;retrySaveButton.hidden=isHost||!r.saveError;retrySaveButton.style.display=retrySaveButton.hidden?'none':'';
  if(!s||!isHost&&!r.accepted){lastBoardKey='';board.replaceChildren();if(!isHost&&r.invitation){btn(board,'Accepter la partie',()=>{if(!confirm('Rejoindre cette partie familiale ? Pour les jeux secrets, seul l’hôte enregistre la partie complète. Pour les autres, la sauvegarde locale peut être remplacée.'))return;guest.accept()});btn(board,'Refuser',()=>guest.decline())}return}
  if(realtime(s.game)&&board.querySelector('canvas')){const p=board.querySelector('.host-pause');if(p)p.textContent=r.manualPause?'Reprendre':'Mettre en pause';paintRealtime(s,paused,role);return}
  const boardKey=[s.game,s.revision,paused,isHost?r.started:r.accepted,r.manualPause,role].join(':');if(boardKey===lastBoardKey)return;lastBoardKey=boardKey;
  board.replaceChildren();
  if(isHost){if(!r.started){btn(board,'Lancer la partie',()=>room.start());return}btn(board,r.manualPause?'Reprendre':'Mettre en pause',()=>room.pause(!room.report().manualPause)).className='host-pause'}
  if(paused)el('p','Partie en pause : attente des joueurs ou liaison insuffisante.',board);
  const state=s.state,act=a=>{if(paused)return;if(isHost)room.local(a,++seq);else guest.action(a)};
  if(Object.hasOwn(EXTRA,s.game)){btn(board,'🔊 Écouter les règles',()=>sayRule(s.game));renderExtra(board,state,{player:role,paused,action:act,graphics});return}
  if(s.game==='morpion'||s.game==='connect4'){
   el('p',state.winner?'Victoire : '+state.winner:state.draw?'Match nul':'Au tour de '+state.turn,board);
   const grid=el('div',undefined,board);grid.className=s.game==='morpion'?'board':'connect-grid';
   if(s.game==='morpion'){graphics.attach(el('p','Morpion',board),'games.board.morpion');state.cells.forEach((v,i)=>{const b=btn(grid,v||'·',()=>act({type:'move',index:i}));b.setAttribute('aria-label','Case '+(i+1)+' : '+(v||'vide'));b.disabled=paused||state.turn!==role||!!v||!!state.winner||state.draw})}
   else{graphics.attach(el('p','Puissance 4',board),'games.board.connect4');for(let c=0;c<7;c++){const b=btn(grid,'↓',()=>act({type:'drop',col:c}));b.setAttribute('aria-label','Jouer dans la colonne '+(c+1));b.disabled=paused||state.turn!==role||state.cells[c]!==null||!!state.winner||state.draw}state.cells.forEach(v=>{const d=el('div',v===1?'●':v===2?'◆':'·',grid);d.className='disc p'+(v||0)})}
  }else if(s.game==='memory'){
   el('p',state.finished?'Partie terminée': 'Au tour du joueur '+(state.turn+1),board);el('p',state.scores.join(' · '),board);
   const g=el('div',undefined,board);g.className='memory-grid';state.deck.forEach((v,i)=>{const seen=state.open.includes(i)||state.matched.includes(i);const b=btn(g,seen?icons[v]:'?',()=>act({type:'flip',index:i}));b.setAttribute('aria-label','Carte '+(i+1)+(seen?' : '+icons[v]:' cachée'));b.disabled=paused||state.turn!==role||seen||state.open.length===2||state.finished;graphics.attach(b,seen?'games.memory.face':'games.memory.back')});
   if(state.open.length===2){const b=btn(board,'Passer au suivant',()=>act({type:'close'}));b.disabled=paused||state.turn!==role}
  }else if(s.game!=='air'){
   const c=el('canvas',undefined,board);c.width=600;c.height=360;c.className='air-field';c.setAttribute('aria-label','Terrain '+names[s.game]);c.tabIndex=0;el('p','',board).className='air-status';let last=0,held=null,pointer=null;const send=a=>{const r=isHost?room.report():guest.report();if(r.paused||r.saveError||!r.session||r.session.state.finished)return false;return isHost?room.local({type:'control',...a},++seq):guest.action({type:'control',...a})};const move=e=>{if(e.type==='pointerdown'){if(pointer!==null)return;pointer=e.pointerId;try{c.setPointerCapture(e.pointerId)}catch{}}if(pointer!==e.pointerId)return;const t=performance.now();if(e.type==='pointermove'&&t-last<50)return;last=t;const q=c.getBoundingClientRect();const a=s.game==='racing-arcade'?{lane:Math.max(0,Math.min(2,Math.floor((e.clientX-q.left)*3/q.width))),speed:5}:{y:Math.max(0,Math.min(360,(e.clientY-q.top)*360/q.height))};held=s.game==='racing-arcade'?a:null;if(!send(a))held=null};c.onpointerdown=c.onpointermove=move;const stop=e=>{if(e?.pointerId!==undefined&&pointer!==e.pointerId)return;held=null;pointer=null;if(s.game==='racing-arcade')send({lane:(isHost?room.report():guest.report()).session.state.lanes[role],speed:0})};c.onpointerup=c.onpointercancel=c.onlostpointercapture=stop;if(s.game==='racing-arcade')timers.push(setInterval(()=>{if(disposed||!c.isConnected||!held)return;if(document.hidden||!send(held)){held=null;pointer=null}},120));c.onkeydown=e=>{const v=(isHost?room.report():guest.report()).session.state;if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return;e.preventDefault();if(s.game==='racing-arcade')send({lane:Math.max(0,Math.min(2,v.lanes[role]+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0))),speed:5});else send({y:Math.max(0,Math.min(360,v.players[role]+(e.key==='ArrowUp'?-20:20)))})};c.onkeyup=c.onblur=stop;el('p','Utilise le doigt ou les flèches du clavier. En course, maintiens une touche pour avancer.',board);paintRealtime(s,paused,role);
  }else{
   const c=el('canvas',undefined,board);c.width=600;c.height=360;c.className='air-field';c.setAttribute('aria-label','Terrain de air palet');el('p','',board).className='air-status';let last=0;
   const move=e=>{const current=mode==='host'?room?.report():guest?.report();if(!current||current.paused||current.saveError)return;if(e.type==='pointerdown')c.setPointerCapture(e.pointerId);if(e.type==='pointermove'&&!c.hasPointerCapture(e.pointerId))return;const t=performance.now();if(t-last<35)return;last=t;const q=c.getBoundingClientRect(),a={type:'paddle',x:Math.max(0,Math.min(600,(e.clientX-q.left)*600/q.width)),y:Math.max(0,Math.min(360,(e.clientY-q.top)*360/q.height))};try{if(mode==='host')room.local(a,++seq);else guest.action(a)}catch(err){notice.textContent=err.message}};
   c.onpointerdown=c.onpointermove=move;paintAir(s,paused,role);
  }
 }
 function paintRealtime(s,paused,role){if(s.game==='air')return paintAir(s,paused,role);const c=board.querySelector('canvas'),v=s.state;if(!c)return;const ctx=c.getContext('2d');ctx.fillStyle='#e2f1e9';ctx.fillRect(0,0,600,360);if(s.game==='racing-arcade'){for(let i=0;i<2;i++){for(let j=0;j<3;j++){ctx.strokeStyle='#789';ctx.strokeRect(i*300+j*100,0,100,360)}for(let n=1;n<14;n++){const y=300-(n*80-v.distance[i])*1.5;if(y>0&&y<350){ctx.fillStyle='#956e3d';ctx.fillRect(i*300+n%3*100+25,y,50,12)}}ctx.fillStyle=i?'#b84f41':'#286eaa';ctx.fillRect(i*300+v.lanes[i]*100+32,286,36,52)}}else{for(let i=0;i<2;i++){ctx.fillStyle=i?'#b84f41':'#286eaa';const x=i?560:40,y=v.players[i];if(s.game==='foosball-arcade'){for(const off of [-25,0,25]){ctx.beginPath();ctx.arc(x,y+off,13,0,7);ctx.fill()}}else ctx.fillRect(x-5,y-42,10,84)}ctx.fillStyle='#222';ctx.beginPath();ctx.arc(v.ball.x,v.ball.y,8,0,7);ctx.fill()}board.querySelector('.air-status').textContent=(s.game==='racing-arcade'?v.distance.map(Math.floor).join(' – ')+' m':v.scores.join(' – '))+(v.finished?' · Terminé':paused?' · Pause':'')+' · Joueur '+(role+1)}
 function paintAir(s,paused,role){const c=board.querySelector('canvas');if(!c)return;const ctx=c.getContext('2d'),v=s.state;ctx.fillStyle='#e2f1e9';ctx.fillRect(0,0,600,360);ctx.strokeStyle='#417d79';ctx.strokeRect(2,2,596,356);ctx.beginPath();ctx.moveTo(300,0);ctx.lineTo(300,360);ctx.stroke();v.paddles.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,20,0,7);ctx.fillStyle=i?'#b84f41':'#286eaa';ctx.fill()});ctx.beginPath();ctx.arc(v.puck.x,v.puck.y,10,0,7);ctx.fillStyle='#222';ctx.fill();board.querySelector('.air-status').textContent=v.scores.join(' – ')+(paused?' · Pause':'')+' · Joueur '+(role+1)}
 function hostStart(game,players,resume){if(mode)return;if(!confirm('Les parties de ce jeu seront enregistrées dans le profil courant. Continuer ?'))return;mode='host';setup.replaceChildren();const initial=resume||createSession(game,game==='memory'?{deck:shuffledDeck(6),players}:Object.hasOwn(EXTRA,game)?{players,variant:variant.value,...(game==='bowling'&&variant.value==='classic'?{rulesVersion:2}:{}),seed:crypto.getRandomValues(new Uint32Array(1))[0]}:{});room=createRoom({session:initial,roomId:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),save,changed:render,privateViews:true});for(let i=1;i<room.report().capacity;i++)pairing(panels,'host','peer'+i);render(room.report());
  timers.push(setInterval(()=>{if(!disposed)room.pulse()},1000));
  if(realtime(game)){function loop(t){if(disposed)return;if(lastTick)acc+=Math.min(100,t-lastTick);lastTick=t;while(acc>=1000/60){room.tick();acc-=1000/60}if(t-lastPaint>=70){lastPaint=t;room.sync()}frame=requestAnimationFrame(loop)}frame=requestAnimationFrame(loop)}
 }
 el('h2','Créer un salon',setup);const select=el('select',undefined,setup);select.setAttribute('aria-label','Jeu du salon');for(const [v,label] of Object.entries(names)){const o=el('option',label,select);o.value=v}
 const count=el('select',undefined,setup);count.setAttribute('aria-label','Nombre de joueurs');for(const n of [2,3,4]){const o=el('option',n+' joueurs',count);o.value=n}count.disabled=true;const variant=el('select',undefined,setup);variant.setAttribute('aria-label','Règles du jeu');for(const [v,l] of [['classic','Classique'],['junior','Junior']]){const o=el('option',l,variant);o.value=v}variant.disabled=true;select.onchange=()=>{const max=select.value==='memory'?4:EXTRA[select.value]?.max||2;count.disabled=max===2;for(const option of count.options)option.disabled=Number(option.value)>max;if(Number(count.value)>max)count.value='2';variant.disabled=!Object.hasOwn(EXTRA,select.value)};
 btn(setup,'Créer',()=>hostStart(select.value,Number(count.value)));
 btn(setup,'Reprendre une partie enregistrée',()=>{const s=store.load(owner,select.value);if(!s)throw Error('Aucune partie');if(s.options.solo)throw Error('Cette partie est solo : crée un nouveau salon');hostStart(s.game,typeof s.state.players==='number'?s.state.players:2,s)});
 btn(setup,'Rejoindre un salon',()=>{if(mode)return;mode='guest';setup.replaceChildren();guest=createGuest({send:m=>guestLink.send(m),changed:render,save,privateViews:true});pairing(panels,'guest','host');timers.push(setInterval(()=>guest.watchdog(),1000))});
 const pagehide=()=>{if(disposed)return;room?.pause();guest?.disconnect()};const visibility=()=>{if(document.hidden)pagehide();else if(guest?.report().accepted){guest.request()}};document.addEventListener('visibilitychange',visibility);globalThis.addEventListener('pagehide',pagehide);
 return ()=>{disposed=true;graphics.close();document.removeEventListener('visibilitychange',visibility);globalThis.removeEventListener('pagehide',pagehide);timers.forEach(clearInterval);qrCleanups.forEach(fn=>fn());cancelAnimationFrame(frame);room?.checkpoint();guest?.disconnect();for(const l of links.values())l.close();guestLink?.close()};
}
