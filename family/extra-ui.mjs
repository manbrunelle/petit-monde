import {EXTRA,PEOPLE,legalExtra,botExtra} from './extra-games.mjs';
import {advance} from './game-session.mjs';
const colors=['🔴','🔵','🟢','🟡'],symbols=['🦖','🚒','🐶','🚜','🐬','🚂','🦋','🚀','🐢','🐠','🦕','🐘','🚁','🚗','🐱','⭐'];
const attrs={hat:'porte un chapeau',glasses:'porte des lunettes',smile:'sourit',animal:'est un animal'};
const describe=i=>{const p=PEOPLE[i];return (p.animal?'🐻':'🙂')+(p.hat?'🎩':'')+(p.glasses?'👓':'')+(p.smile?'😁':'')+' n°'+(i+1)};
const pip=n=>['⚀','⚁','⚂','⚃','⚄','⚅'][n]||String(n);
export function sayRule(game,speech=globalThis.speechSynthesis){
 const rule=EXTRA[game]?.rule;if(!rule||!speech||!globalThis.SpeechSynthesisUtterance)return false;
 const u=new SpeechSynthesisUtterance(rule);u.lang='fr-FR';u.rate=.88;speech.cancel();speech.speak(u);return true;
}
export function renderExtra(root,s,{player=s.turn,paused=false,action,hidden=false}={}){
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const btn=(p,label,fn,disabled=false)=>{const b=el('button',label,p);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
 const row=()=>{const r=el('div');r.className='row';return r};
 const grid=(cols)=>{const g=el('div');g.style.display='grid';g.style.gridTemplateColumns='repeat('+cols+', minmax(0,1fr))';g.style.gap='4px';g.style.maxWidth='620px';return g};
 const active=!paused&&!s.finished&&player===s.turn&&!hidden;
 const legal=s.legal||legalExtra(s);
 const play=(a)=>{if(active)action({...a,player:s.turn})};
 const show=(a,label,parent=root)=>btn(parent,label,()=>play(a),!active);
 const find=(type)=>legal.find(x=>x.type===type);
 el('p',s.finished?'Partie terminée · '+s.winners.map(i=>'Joueur '+(i+1)).join(' et '):'Au tour du joueur '+(s.turn+1));
 if(hidden){el('p','Passe l’appareil au joueur '+(s.turn+1)+'. Les informations de sa main restent cachées.');return}
 if(s.message)el('p',s.message);if(s.game!=='horses'&&s.game!=='goose'&&s.game!=='draughts'&&s.game!=='guess'&&s.game!=='cards'&&s.game!=='domino')el('p',s.scores.map((x,i)=>'J'+(i+1)+' : '+x).join(' · '));
 if(s.finished)return;
 switch(s.game){
 case 'horses':{s.horses.forEach((h,i)=>el('p',colors[i]+' J'+(i+1)+' : '+h.map(x=>x<0?'Écurie':x===s.goal?'Maison':x+'/'+s.goal).join(' · ')));if(s.die)el('p','Dé : '+s.die);for(const a of legal)show(a,a.type==='roll'?'🎲 Lancer le dé':'🐎 Avancer cheval '+(a.index+1));break}
 case 'goose':{const g=grid(7);for(let i=0;i<=s.goal;i++){const who=s.positions.flatMap((p,j)=>p===i?[colors[j]]:[]);el('span',(i===s.goal?'🏁':i%9===0&&i?'🪿':String(i))+' '+who.join(''),g)}show({type:'roll'},'🎲 Lancer le dé');break}
 case 'pigs':el('p','Points de ce tour : '+s.pot+' / objectif '+s.target);if(s.last.length)el('p',s.last.map(x=>'🐷 '+pip(x)).join(' · '));for(const a of legal)show(a,a.type==='roll'?'🐷 Lancer les cochons':'Garder les points');break;
 case 'domino':{el('p','Chaîne : '+(s.chain.map(d=>d.join('│')).join('  –  ')||'vide'));el('p','Ta main : '+s.hands[player].map(d=>d.join('│')).join('  '));for(const a of legal)show(a,a.type==='place'?s.hands[player][a.index].join('│')+(a.side?' à droite':' à gauche'):a.type==='draw'?'Piocher':'Passer');break}
 case 'naval':{el('p','Tes bateaux : '+s.fleets[player].map(i=>String.fromCharCode(65+Math.floor(i/s.size))+(i%s.size+1)).join(' · '));const g=grid(s.size);for(let i=0;i<s.size*s.size;i++){const hit=s.shots[player].includes(i),label=hit?(s.fleets[1-player].includes(i)?'💥':'🌊'):'?';btn(g,label,()=>play({type:'shot',index:i}),!active||hit).setAttribute('aria-label','Case '+(i+1))}break}
 case 'cards':{const top=s.discard.at(-1);el('p','Carte à suivre : '+colors[top.c]+top.v);el('p','Ta main :');const r=row();for(const a of legal)show(a,a.type==='draw'?'Piocher':colors[s.hands[player][a.index].c]+s.hands[player][a.index].v,r);el('p','Toutes tes cartes : '+s.hands[player].map(d=>colors[d.c]+d.v).join(' · '));break}
 case 'observe':{el('p','Retrouve le symbole commun :');const a=row(),b=row();for(const x of s.a)show({type:'find',index:x},symbols[x],a);for(const x of s.b)el('span',symbols[x],b);break}
 case 'guess':{el('p','Ton personnage : '+describe(s.targets[player]));el('p','Réponses : '+s.answers[player].map(a=>attrs[a.key]+' : '+(a.yes?'oui':'non')).join(' · '));for(const a of legal.filter(a=>a.type==='ask'))show(a,'Est-ce qu’il '+attrs[a.key]+' ?');el('p','Qui est le personnage mystère ?');const g=grid(3);for(const a of legal.filter(a=>a.type==='guess'))show(a,describe(a.index),g);break}
 case 'draughts':{const g=grid(s.size);let selected=null;const cells=[];function paint(){cells.forEach((b,i)=>{b.style.outline=selected===i?'3px solid orange':'';b.disabled=!active||!legal.some(a=>a.from===i||a.from===selected&&a.to===i)})}s.board.forEach((x,i)=>{const b=btn(g,x===0?'·':x>0?(x===2?'👑':'⚪'):(x===-2?'♛':'⚫'),()=>{const a=legal.find(a=>a.from===selected&&a.to===i);if(a)play(a);else{selected=i;paint()}});b.style.background=(Math.floor(i/s.size)+i%s.size)%2?'#b4c5b8':'#e9eee6';b.style.padding='2px';cells.push(b)});paint();break}
 case 'bowling':el('p','Manche '+(s.round+1)+'/'+s.rounds+' · '+s.pins+' quilles restantes');el('p','🎳 '.repeat(s.pins));for(const a of legal)show(a,['Gauche','Centre','Droite'][a.aim+1]+' · '+['','Doux','Moyen','Fort'][a.power]);break;
 }
}
export function mountExtra(root,{initial,save,ownerValid=()=>true}){
 let session=initial,dead=false,hidden=false,timer=null;
 const game=initial.game,rule=EXTRA[game];
 const controls=document.createElement('div'),board=document.createElement('div'),status=document.createElement('p');root.append(controls,status,board);
 const read=document.createElement('button');read.textContent='🔊 Écouter les règles';read.onclick=()=>{if(!sayRule(game))status.textContent=rule.rule};controls.append(read);
 const text=document.createElement('p');text.textContent=rule.rule;controls.append(text);
 function persist(){try{save(session);status.textContent='Partie enregistrée'}catch(e){status.textContent='Sauvegarde impossible : '+e.message}}
 function act(a){if(dead||!ownerValid())return;const before=session.state.turn,next=advance(session,a);if(next===session)return;session=next;hidden=!!rule.hidden&&!session.options.solo&&before!==next.state.turn&&!next.state.finished;persist();render()}
 function render(){if(dead)return;clearTimeout(timer);board.replaceChildren();const s=session.state,bot=session.options.solo&&s.turn===1&&!s.finished;
  if(hidden){renderExtra(board,s,{hidden:true});const b=document.createElement('button');b.textContent='Je suis le joueur '+(s.turn+1);b.onclick=()=>{hidden=false;render()};board.append(b);return}
  if(bot){const p=document.createElement('p');p.textContent='L’ordinateur réfléchit…';board.append(p);timer=setTimeout(()=>{if(!dead&&ownerValid()){const a=botExtra(s);if(a)act(a)}},500);return}
  renderExtra(board,s,{action:act});
 }
 hidden=!!rule.hidden&&!session.options.solo;persist();render();
 return ()=>{dead=true;clearTimeout(timer);globalThis.speechSynthesis?.cancel()};
}
