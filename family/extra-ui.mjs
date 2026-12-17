import {graphicsSession} from './graphics-binding.mjs';
import {MORE} from './more-games.mjs';
import {EXTRA,PEOPLE,legalExtra,botExtra} from './extra-games.mjs';
import {advance} from './game-session.mjs';
const colors=['🔴','🔵','🟢','🟡'],symbols=['🦖','🚒','🐶','🚜','🐬','🚂','🦋','🚀','🐢','🐠','🦕','🐘','🚁','🚗','🐱','⭐'];
const diceNames={ones:'As',twos:'Deux',threes:'Trois',fours:'Quatre',fives:'Cinq',sixes:'Six',three:'Brelan',four:'Carré',full:'Full',small:'Petite suite',large:'Grande suite',yams:'Yam’s',chance:'Chance'};
const chessGlyph=['','♙','♘','♗','♖','♕','♔'];const blackGlyph=['','♟','♞','♝','♜','♛','♚'];
const attrs={hat:'porte un chapeau',glasses:'porte des lunettes',smile:'sourit',animal:'est un animal'};
const describe=i=>{const p=PEOPLE[i];return (p.animal?'🐻':'🙂')+(p.hat?'🎩':'')+(p.glasses?'👓':'')+(p.smile?'😁':'')+' n°'+(i+1)};
const pip=n=>['⚀','⚁','⚂','⚃','⚄','⚅'][n]||String(n);
export function sayRule(game,speech=globalThis.speechSynthesis){
 const rule=EXTRA[game]?.rule;if(!rule||!speech||!globalThis.SpeechSynthesisUtterance)return false;
 const u=new SpeechSynthesisUtterance(rule);u.lang='fr-FR';u.rate=.88;speech.cancel();speech.speak(u);return true;
}
export function renderExtra(root,s,{player=s.turn,paused=false,action,hidden=false,graphics=null}={}){
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n};
 const btn=(p,label,fn,disabled=false)=>{const b=el('button',label,p);b.type='button';b.disabled=disabled;b.onclick=fn;if(graphics){const slot=label==='🎲 Lancer le dé'||label==='🎲 Lancer les dés'?'games.control.dice':label==='🐷 Lancer les cochons'?'games.control.pigs':null;if(slot)graphics.attach(b,slot)}return b};
 const row=()=>{const r=el('div');r.className='row';return r};
 const grid=(cols)=>{const g=el('div');g.style.display='grid';g.style.gridTemplateColumns='repeat('+cols+', minmax(0,1fr))';g.style.gap='4px';g.style.maxWidth='620px';return g};
 const active=!paused&&!s.finished&&player===s.turn&&!hidden;
 const legal=player===s.turn?(s.legal||legalExtra(s)):[];
 const play=(a)=>{if(active)action({...a,player:s.turn})};
 const show=(a,label,parent=root)=>btn(parent,label,()=>play(a),!active);
 const find=(type)=>legal.find(x=>x.type===type);
 const heading=el('p',s.finished?'Partie terminée · '+s.winners.map(i=>'Joueur '+(i+1)).join(' et '):'Au tour du joueur '+(s.turn+1));if(!hidden&&graphics)graphics.attach(heading,s.finished?'games.status.win':'games.board.'+s.game);
 if(hidden){el('p','Passe l’appareil au joueur '+(s.turn+1)+'. Les informations de sa main restent cachées.');return}
 if(s.message)el('p',s.message);if(s.game!=='horses'&&s.game!=='goose'&&s.game!=='draughts'&&s.game!=='guess'&&s.game!=='cards'&&s.game!=='domino')el('p',s.scores.map((x,i)=>'J'+(i+1)+' : '+x).join(' · '));
 if(s.finished)return;
 switch(s.game){
 case 'horses':{s.horses.forEach((h,i)=>{const p=el('p',colors[i]+' J'+(i+1)+' : '+h.map(x=>x<0?'Écurie':x===s.goal?'Maison':x+'/'+s.goal).join(' · '));graphics?.attach(p,'games.pawn.'+i)});if(s.die)el('p','Dé : '+s.die);for(const a of legal)show(a,a.type==='roll'?'🎲 Lancer le dé':'🐎 Avancer cheval '+(a.index+1));break}
 case 'goose':{const g=grid(7);for(let i=0;i<=s.goal;i++){const who=s.positions.flatMap((p,j)=>p===i?[colors[j]]:[]);el('span',(i===s.goal?'🏁':i%9===0&&i?'🪿':String(i))+' '+who.join(''),g)}show({type:'roll'},'🎲 Lancer le dé');break}
 case 'pigs':el('p','Points de ce tour : '+s.pot+' / objectif '+s.target);if(s.last.length)el('p',s.last.map(x=>'🐷 '+pip(x)).join(' · '));for(const a of legal)show(a,a.type==='roll'?'🐷 Lancer les cochons':'Garder les points');break;
 case 'domino':{el('p','Chaîne : '+(s.chain.map(d=>d.join('│')).join('  –  ')||'vide'));el('p','Ta main : '+s.hands[player].map(d=>d.join('│')).join('  '));for(const a of legal)show(a,a.type==='place'?s.hands[player][a.index].join('│')+(a.side?' à droite':' à gauche'):a.type==='draw'?'Piocher':'Passer');break}
 case 'naval':{graphics?.attach(el('p','Tes bateaux : '+s.fleets[player].map(i=>String.fromCharCode(65+Math.floor(i/s.size))+(i%s.size+1)).join(' · ')),'games.naval.boat');const g=grid(s.size);for(let i=0;i<s.size*s.size;i++){const hit=s.shots[player].includes(i),label=hit?(s.fleets[1-player].includes(i)?'💥':'🌊'):'?';const b=btn(g,label,()=>play({type:'shot',index:i}),!active||hit);b.setAttribute('aria-label','Case '+(i+1));if(hit)graphics?.attach(b,label==='💥'?'games.naval.hit':'games.naval.miss')}break}
 case 'cards':{const top=s.discard.at(-1);el('p','Carte à suivre : '+colors[top.c]+top.v);el('p','Ta main :');const r=row();for(const a of legal)show(a,a.type==='draw'?'Piocher':colors[s.hands[player][a.index].c]+s.hands[player][a.index].v,r);el('p','Toutes tes cartes : '+s.hands[player].map(d=>colors[d.c]+d.v).join(' · '));break}
 case 'observe':{el('p','Retrouve le symbole commun :');const a=row(),b=row();for(const x of s.a)show({type:'find',index:x},symbols[x],a);for(const x of s.b)el('span',symbols[x],b);break}
 case 'guess':{el('p','Ton personnage : '+describe(s.targets[player]));el('p','Réponses : '+s.answers[player].map(a=>attrs[a.key]+' : '+(a.yes?'oui':'non')).join(' · '));for(const a of legal.filter(a=>a.type==='ask'))show(a,'Est-ce qu’il '+attrs[a.key]+' ?');el('p','Qui est le personnage mystère ?');const g=grid(3);for(const a of legal.filter(a=>a.type==='guess'))show(a,describe(a.index),g);break}
 case 'draughts':{const g=grid(s.size);let selected=null;const cells=[];function paint(){cells.forEach((b,i)=>{b.style.outline=selected===i?'3px solid orange':'';b.disabled=!active||!legal.some(a=>a.from===i||a.from===selected&&a.to===i)})}s.board.forEach((x,i)=>{const b=btn(g,x===0?'·':x>0?(x===2?'👑':'⚪'):(x===-2?'♛':'⚫'),()=>{const a=legal.find(a=>a.from===selected&&a.to===i);if(a)play(a);else{selected=i;paint()}});b.style.background=(Math.floor(i/s.size)+i%s.size)%2?'#b4c5b8':'#e9eee6';b.style.padding='2px';cells.push(b)});paint();break}
 case 'foosball':el('p',s.phase==='shoot'?'⚽ Choisis le tir':'🥅 Choisis ta parade');for(const a of legal)show(a,['Gauche','Centre','Droite'][a.aim+1]);break;
 case 'pong':el('p','🏓 Balle : '+['gauche','centre','droite'][s.ball]+' · Échanges : '+s.rally);for(const a of legal)show(a,['Gauche','Centre','Droite'][a.aim+1]+' · '+['','Doux','Moyen','Fort'][a.power]);break;
 case 'racing':{s.positions.forEach((v,i)=>{const p=el('p',colors[i]+' J'+(i+1)+' : '+v+'/'+s.goal+' · voie '+(s.lanes[i]+1));p.setAttribute('aria-label',p.textContent)});const g=grid(3);for(let lane=0;lane<3;lane++){const obstacle=s.obstacles.find(o=>o.lane===lane&&o.at>s.positions[player]&&o.at<=s.positions[player]+4);const cell=el('span',obstacle?'🚧':'🛣️',g);if(obstacle)graphics?.attach(cell,'games.racing.obstacle')}for(const a of legal)show(a,['Gauche','Tout droit','Droite'][a.aim+1]+' · vitesse '+a.power);break}
 case 'golf':{el('p','Trou '+(s.hole+1)+'/'+s.holes+' · Coups : '+s.scores[player]);const g=grid(11);for(let y=0;y<5;y++)for(let x=0;x<11;x++)el('span',s.target[0]===x&&s.target[1]===y?'⛳':s.positions[player][0]===x&&s.positions[player][1]===y?'⚪':'·',g);for(const a of legal)show(a,['Gauche','Droit','Droite'][a.aim+1]+' · force '+a.power);break}
 case 'dots':{const z=s.size,g=grid(z*2+1);for(let r=0;r<=z*2;r++)for(let c=0;c<=z*2;c++){if(!(r%2)&&!(c%2)){el('span','●',g);continue}if(r%2&&c%2){const p=s.boxes[Math.floor(r/2)*z+Math.floor(c/2)];el('span',p<0?'':colors[p],g);continue}const side=r%2?1:0,index=side?Math.floor(r/2)*(z+1)+c/2:r/2*z+Math.floor(c/2),p=(side?s.v:s.h)[index];const b=btn(g,p<0?(side?'┆':'┄'):(side?'┃':'━'),()=>play({type:'edge',side,index}),!active||p>=0);b.style.padding='0';b.style.minHeight='28px';b.setAttribute('aria-label','Trait '+(side?'vertical':'horizontal')+' '+(index+1));if(p>=0)b.style.color=['#a32e2e','#235fa4','#28754c','#9a7415'][p]}}break;
 case 'chess':{if(s.check)el('p','Échec !');const g=grid(8);let selected=null;const cells=[];function paint(){cells.forEach((b,i)=>{b.style.outline=selected===i?'3px solid orange':'';b.disabled=!active||!legal.some(a=>a.from===i||a.from===selected&&a.to===i)})}s.board.forEach((x,i)=>{const b=btn(g,x>0?chessGlyph[x]:x<0?blackGlyph[-x]:'·',()=>{const moves=legal.filter(a=>a.from===selected&&a.to===i);if(moves.length){if(moves.length===1){play(moves[0]);return}const picker=el('div');picker.className='row';el('p','Choisis la pièce de promotion',picker);for(const a of moves)btn(picker,['','','Cavalier','Fou','Tour','Dame'][a.power]||'Promouvoir',()=>play(a),!active);cells.forEach(b=>b.disabled=true)}else{selected=i;paint()}});b.style.background=(Math.floor(i/8)+i%8)%2?'#aec4b0':'#eef1e8';b.style.color='#202a26';b.style.padding='0';b.style.fontSize='clamp(17px,4vw,32px)';if(x)graphics?.attach(b,'games.chess.'+Math.abs(x));b.setAttribute('aria-label',String.fromCharCode(97+i%8)+(8-Math.floor(i/8))+' '+(x?['','pion','cavalier','fou','tour','dame','roi'][Math.abs(x)]+' '+(x>0?'blanc':'noir'):'vide'));cells.push(b)});paint();break}
 case 'yams':{el('p','Lancers : '+s.rolls+'/3');const r=row();s.dice.forEach((v,i)=>{const b=btn(r,(v?pip(v-1):'?')+(s.held[i]?' ✓':''),()=>play({type:'hold',index:i}),!active||!s.rolls||s.rolls>=3);b.setAttribute('aria-label','Dé '+(i+1)+(s.held[i]?' gardé':' non gardé'))});for(const a of legal.filter(a=>a.type!=='hold'))show(a,a.type==='roll'?'🎲 Lancer les dés':diceNames[a.key]);el('p','Feuille : '+Object.entries(s.sheets[player]).map(([k,v])=>(diceNames[k]||k)+' '+v).join(' · '));break}
 case 'bowling':el('p','Manche '+(s.round+1)+'/'+s.rounds+' · '+s.pins+' quilles restantes');{const pins=el('p','🎳 '.repeat(s.pins));if(s.pins)graphics?.attach(pins,'games.control.pin')}for(const a of legal)show(a,['Gauche','Centre','Droite'][a.aim+1]+' · '+['','Doux','Moyen','Fort'][a.power]);break;
 }
}
export function mountExtra(root,{initial,save,ownerValid=()=>true}){
 let session=initial,dead=false,hidden=false,timer=null;const graphics=graphicsSession();
 const game=initial.game,rule=EXTRA[game];
 const controls=document.createElement('div'),board=document.createElement('div'),status=document.createElement('p');board.className='game-play-board';status.className='game-play-status';status.setAttribute('role','status');const motion=document.createElement('div');root.append(controls,status,motion,board);
 const read=document.createElement('button');read.textContent='🔊 Écouter les règles';read.onclick=()=>{if(!sayRule(game))status.textContent=rule.rule};controls.append(read);
 const text=document.createElement('p');text.textContent=rule.rule;controls.append(text);const retry=document.createElement('button');retry.type='button';retry.textContent='Réessayer la sauvegarde';retry.onclick=()=>{if(!dead&&ownerValid()&&persist())render()};controls.append(retry);
 function persist(next=session){try{save(next);status.textContent='Partie enregistrée';return true}catch(e){status.textContent='Sauvegarde impossible : '+e.message;return false}}
 function act(a){if(dead||!ownerValid())return;const before=session.state.turn,next=advance(session,a);if(next===session)return;if(!persist(next)){clearTimeout(timer);return}session=next;const slot=game==='bowling'?'animation.12-jeux.quille-tombe':a.type==='roll'&&!rule.hidden?'animation.12-jeux.de-roule':null;if(slot&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){graphics.attachAnimation(motion,null);graphics.attachAnimation(motion,slot,{once:true})}hidden=!!rule.hidden&&!session.options.solo&&before!==next.state.turn&&!next.state.finished;render()}
 function render(){if(dead)return;clearTimeout(timer);board.replaceChildren();const s=session.state,bot=session.options.solo&&s.turn===1&&!s.finished;
  if(hidden){renderExtra(board,s,{hidden:true});const b=document.createElement('button');b.textContent='Je suis le joueur '+(s.turn+1);b.onclick=()=>{hidden=false;render()};board.append(b);return}
  if(bot){const p=document.createElement('p');p.textContent='L’ordinateur réfléchit…';board.append(p);timer=setTimeout(()=>{if(!dead&&ownerValid()){const a=botExtra(s);if(a)act(a)}},500);return}
  renderExtra(board,s,{action:act,graphics});
 }
 hidden=!!rule.hidden&&!session.options.solo;persist();render();
 return ()=>{dead=true;graphics.close();clearTimeout(timer);globalThis.speechSynthesis?.cancel()};
}
