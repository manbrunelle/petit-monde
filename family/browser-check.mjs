import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {spawn} from 'node:child_process';
const base=resolve('.');
const server=createServer(async(req,res)=>{try{const p=resolve(base,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(base+'/'))throw Error('Invalid path');const data=await readFile(p);res.writeHead(200,{'Content-Type':['.mjs','.js'].includes(extname(p))?'text/javascript':extname(p)==='.webmanifest'?'application/manifest+json':extname(p)==='.svg'?'image/svg+xml':'text/html'});res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const temp=await mkdtemp(join(tmpdir(),'nu-browser-'));
let browser,ws;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,ms=40000){const end=Date.now()+ms;let last;while(Date.now()<end){try{const r=await fn();if(r)return r}catch(e){last=e}await delay(100)}throw last||Error('Browser timeout')}
try{
 const candidates=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/opt/google/chrome/chrome'].filter(Boolean);let exe;
 for(const p of candidates)try{await access(p);exe=p;break}catch{}
 if(!exe)throw Error('Chromium/Chrome indisponible');
 browser=spawn(exe,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore'});
 const port=await wait(async()=>Number((await readFile(join(temp,'DevToolsActivePort'),'utf8')).split('\n')[0]));
 const target=await wait(async()=>{const a=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return a.find(x=>x.type==='page')});
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
 let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}};
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))});
 await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/family/browser-link.test.html'});
 const result=await wait(async()=>{const r=await cdp('Runtime.evaluate',{expression:'({state:document.body?.dataset.result,log:document.querySelector("#report")?.textContent})',returnByValue:true});const v=r.result?.value;return v?.state==='success'||v?.state==='failure'?v:null},45000);
 console.log(result.log);if(result.state!=='success')throw Error('Échec WebRTC navigateur');
 const url='http://127.0.0.1:'+server.address().port+'/family/index.html';
 await cdp('Page.navigate',{url});
 const evaluate=async(expression,awaitPromise=false)=>{const response=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise});if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text||'Erreur Chromium');return response.result?.value};
 await wait(async()=>await evaluate('location.pathname.endsWith("/family/index.html") && !!navigator.serviceWorker?.controller && !!document.querySelector("#main h1")'));
 const scope=await evaluate('navigator.serviceWorker.getRegistration().then(r=>r.scope)',true);
 if(!scope.endsWith('/family/'))throw Error('Scope familial incorrect');
 console.log('Scope familial indépendant');
 const cached=await evaluate('caches.keys().then(keys=>keys.some(k=>k.startsWith("notre-univers-family-offline-")))',true);
 if(!cached)throw Error('Cache familial absent');console.log('Cache hors connexion installé');
 await cdp('Network.enable');
 await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await cdp('Page.reload',{ignoreCache:false});
 await wait(async()=>await evaluate('document.readyState==="complete" && location.pathname.endsWith("/family/index.html") && navigator.onLine===false && document.querySelector("#main h1")?.textContent==="Configuration par un adulte"'));
 console.log('Interface familiale rechargée sans Internet');
 console.log('3 tests hors connexion navigateur réussis');
 const ui=await evaluate(`(async()=>{
  const {createSession}=await import('./game-session.mjs'),{ORIGINAL_EXTRA:EXTRA}=await import('./extra-games.mjs'),{renderExtra,mountExtra}=await import('./extra-ui.mjs'),{qrMatrix,drawQR,makeFrames,frameCollector}=await import('./qr.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0;
  for(const game of Object.keys(EXTRA)){
   let s=createSession(game,{variant:'junior'}),action=null;root.replaceChildren();renderExtra(root,s.state,{action:a=>action=a});
   if(!root.querySelector('button:not(:disabled)'))throw Error('Jeu sans commande '+game);n++;
  }
  root.replaceChildren();let saved;const done=mountExtra(root,{initial:createSession('goose',{variant:'junior',solo:true,seed:1}),save:s=>saved=s});
  [...root.querySelectorAll('button')].find(x=>x.textContent.includes('Lancer le dé')).click();
  await new Promise(r=>setTimeout(r,850));if(!saved||saved.revision<2||saved.state.turn!==0)throw Error('Solo non fonctionnel');done();n++;
  root.replaceChildren();let secret=mountExtra(root,{initial:createSession('naval',{variant:'junior'}),save:()=>{}});
  if(root.textContent.includes('Tes bateaux'))throw Error('Secret affiché avant passage');[...root.querySelectorAll('button')].find(x=>x.textContent.includes('Je suis le joueur')).click();if(!root.textContent.includes('Tes bateaux'))throw Error('Main non affichée');secret();n++;
  const canvas=document.createElement('canvas'),text='NU1:example';drawQR(canvas,text);if(canvas.width!==325||canvas.getContext('2d').getImageData(20,20,1,1).data[0]!==0)throw Error('QR non rendu');n++;
  const frames=await makeFrames('Invitation locale '.repeat(60)),collector=frameCollector();let result;for(const f of frames)result=await collector.add(f);if(result.text!=='Invitation locale '.repeat(60))throw Error('QR incomplet');n++;
  root.remove();return n;
 })()`,true);
 if(ui!==14)throw Error('Tests UI incomplets : '+ui);
 console.log(ui+' tests interface jeux et QR hors connexion réussis');
 const more=await evaluate(`(async()=>{
  const {createSession}=await import('./game-session.mjs'),{MORE}=await import('./more-games.mjs'),{renderExtra}=await import('./extra-ui.mjs'),{privateView}=await import('./private-view.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0;
  for(const game of Object.keys(MORE)){const s=createSession(game,{variant:'junior'});root.replaceChildren();let action=null;renderExtra(root,s.state,{action:a=>action=a});const buttons=[...root.querySelectorAll('button:not(:disabled)')];if(!buttons.length)throw Error('Commande absente '+game);buttons[0].click();if(!action&&game!=='chess')throw Error('Action absente '+game);n++}
  for(const game of ['domino','naval','cards','guess','foosball']){const s=createSession(game,{variant:'junior'});const v=privateView(s,1);root.replaceChildren();renderExtra(root,v.state,{player:1,paused:true,action:()=>{throw Error('Action non autorisée')}});if(root.querySelector('button:not(:disabled)'))throw Error('Action en pause '+game);n++}
  root.remove();return n;
 })()`,true);
 if(more!==12)throw Error('Nouvelles interfaces incomplètes : '+more);
 console.log(more+' tests nouvelles interfaces et vues privées réussis');
 const school=await evaluate(`(async()=>{
  const {mountSchool,mountSchoolParents}=await import('./school-ui.mjs'),{newSchool,localDay,unlocked}=await import('./school.mjs'),{newArcade}=await import('./arcade.mjs'),{mountArcade}=await import('./arcade-ui.mjs');
  const root=document.createElement('div');document.body.append(root);let s=newSchool(),n=0,games=0;
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(t));if(!b)throw Error('Commande absente '+t);b.click()};
  const stop=mountSchool(root,{load:()=>s,save:x=>s=x,onGames:()=>games++});
  if(root.textContent.includes('Mode détente'))throw Error('Déverrouillage prématuré');n++;
  if(!root.classList.contains('school-experience')||!root.querySelector('.school-rex'))throw Error('Accueil immersif absent');click('Commencer la mission');if(!root.querySelector('.school-prompt')||!root.querySelector('.school-choices')||!root.querySelector('.school-rex'))throw Error('Scène scolaire incomplète');const navTest=document.createElement('button');document.querySelector('header nav').append(navTest);const fg=getComputedStyle(navTest).color;navTest.remove();if(fg!=='rgb(25, 59, 60)')throw Error('Contraste navigation absent '+fg);click('Explique-moi');click('Passer avec de l’aide');click('Continuer');click('Passer avec de l’aide');click('Continuer');
  if(!unlocked(s,localDay()))throw Error('Mission non persistée');click('Mode détente');if(games!==1)throw Error('Détente non accessible');n++;
  click('Mode travail');click('Graphisme');if(!root.querySelector('canvas'))throw Error('Tracé absent');click('J’ai terminé');if(s.practice!==1)throw Error('Tracé non enregistré');n++;stop();
  root.replaceChildren();let allowed=false;mountSchoolParents(root,{load:()=>s,save:x=>s=x,authorized:()=>allowed});const gate=root.querySelector('select[aria-label="Exercices de la mission quotidienne"]');gate.value='0';click('Enregistrer');if(s.settings.gate!==2)throw Error('Accès parent non protégé');n++;allowed=true;click('Enregistrer');if(s.settings.gate!==0)throw Error('Réglage parent non enregistré');n++;
  for(const g of ['pong','foosball','racing']){root.replaceChildren();let saved;const done=mountArcade(root,{initial:newArcade(g,true,true),save:x=>saved=x});click('Démarrer');await new Promise(r=>setTimeout(r,300));click('Pause');if(!saved||saved.frame<1)throw Error('Arcade non démarrée '+g);done();n++}
  root.remove();return n;
 })()`,true);
 if(school!==8)throw Error('Tests école et arcade incomplets : '+school);
 console.log(school+' tests interfaces pédagogiques et arcade hors connexion réussis');
 const expanded=await evaluate(`(async()=>{
  const {mountSchool}=await import('./school-ui.mjs'),{newSchool,record,localDay}=await import('./school.mjs');
  const root=document.createElement('div');document.body.append(root);let s=newSchool(),n=0;
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(t));if(!b)throw Error('Commande absente '+t);b.click()};
  const stop=mountSchool(root,{mode:'work',load:()=>s,save:x=>s=x,onGames:()=>{}});
  for(const [label,selector] of [['Dizaines et unités','.ten-bar'],['La petite boutique','.school-coin'],['L’heure et la journée','canvas']]){
   click(label);if(!root.querySelector(selector))throw Error('Support absent '+label);click('Explique-moi');click('Passer avec de l’aide');click('Retour');n++;
  }
  click('Petites dictées');const field=root.querySelector('input[aria-label="Écris le mot entendu"]');if(!field||!root.querySelector('.row[hidden]'))throw Error('Dictée non interactive');click('Voir les choix');if(root.querySelector('.row[hidden]'))throw Error('Aide non affichée');click('Retour');n++;
  click('Graphisme');click('Cursive et chiffres');if(!root.textContent.includes('Boucles ascendantes'))throw Error('Modèle absent');click('J’ai terminé');if(s.practice!==1)throw Error('Tracé non enregistré');click('Retour');n++;
  click('Mes aventures');for(const label of ['Île des dinosaures','Garage des véhicules','Port de pêche','Réserve des animaux','Laboratoire des sciences'])if(!root.textContent.includes(label))throw Error('Aventure absente '+label);click('Explorer');click('Passer avec de l’aide');if(!s.skills.dinos)throw Error('Découverte non enregistrée');n++;
  stop();root.remove();return n;
 })()`,true);
 if(expanded!==6)throw Error('Tests école étendue incomplets : '+expanded);
 console.log(expanded+' tests interfaces pédagogiques étendues hors connexion réussis');
 const media=await evaluate(`(async()=>{
  const {mediaStore,newMedia,bookTemplate,putBook,putVoice,packMedia,inspectMedia}=await import('./media.mjs'),{mountMedia}=await import('./media-ui.mjs'),{mountSchool}=await import('./school-ui.mjs'),{newSchool}=await import('./school.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0;const until=async fn=>{for(let i=0;i<80;i++){if(fn())return;await new Promise(r=>setTimeout(r,25))}throw Error('Interface média indisponible')};
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(t));if(!b)throw Error('Commande absente '+t);b.click()};
  const db=await mediaStore(),photo=new Blob([Uint8Array.of(137,80,78,71)],{type:'image/png'}),audio=new Blob(['synthetic'],{type:'audio/webm'});
  const book={...bookTemplate('Livre privé de test','Auteur fictif',['older'],'a'.repeat(32)),cover:photo,pages:[{image:photo,audio,text:'Texte de test.'},{image:null,audio:null,text:'Page suivante.'}]};
  let saved=putVoice(putBook(newMedia(),book),{person:'adult1',key:'welcome',audio});await db.save(saved,()=>true);if((await db.load()).books[0].pages[0].image.size!==4)throw Error('Blob non conservé');n++;
  let denied=false;try{await db.save(newMedia(),()=>false)}catch{denied=true}if(!denied||(await db.load()).books.length!==1)throw Error('Écriture non autorisée');n++;
  const archive=await inspectMedia(await packMedia(await db.load()));if(archive.voices[0].audio.size!==9)throw Error('Audio absent de l’archive');n++;
  await db.restore(newMedia(),()=>true);if((await db.load()).books.length!==0||!(await db.rescue()))throw Error('Restauration non atomique');n++;
  denied=false;try{await db.restore(archive,()=>true)}catch{denied=true}if(!denied||(await db.load()).books.length!==0)throw Error('Copie de secours écrasée');n++;
  await db.recover(()=>true);if((await db.load()).books.length!==1)throw Error('Secours non récupéré');await db.release(()=>true);n++;
  db.close();
  let stop=mountMedia(root,{profile:'younger',valid:()=>true});await until(()=>root.textContent.includes('Aucune histoire importée'));n++;stop();root.replaceChildren();
  stop=mountMedia(root,{profile:'older',valid:()=>true});await until(()=>root.textContent.includes('Livre privé de test'));click('Écouter ou feuilleter');if(!root.textContent.includes('Page 1 / 2')||!root.querySelector('img')||!root.querySelector('select[aria-label="Minuteur de sommeil"]'))throw Error('Lecteur absent');click('Page suivante');if(!root.textContent.includes('Page 2 / 2'))throw Error('Pagination absente');n++;stop();root.replaceChildren();
  stop=mountMedia(root,{profile:'adult1',valid:()=>true,authorized:()=>true,mode:'studio'});await until(()=>root.textContent.includes('Studio vocal familial'));if(root.querySelectorAll('button').length<14)throw Error('Studio incomplet');n++;stop();root.replaceChildren();
  let school=newSchool();stop=mountSchool(root,{mode:'work',load:()=>school,save:x=>school=x,onGames:()=>{}});click('Mes missions dans la vraie vie');click('J’ai essayé avec un adulte');if(!school.missions?.letter)throw Error('Mission non persistée');click('Retour');click('Additionner');click('Voir la démonstration');if(!root.textContent.includes('Étape 1 /'))throw Error('Leçon absente');n++;click('Manipuler les objets');click('Ajouter un élément');if(!root.textContent.includes('Nombre actuel :'))throw Error('Manipulation absente');n++;stop();root.remove();
  return n;
 })()`,true);
 if(media!==11)throw Error('Tests médias incomplets : '+media);
 console.log(media+' tests médias, stockage et interfaces hors connexion réussis');
 const rex=await evaluate(`(async()=>{
  const {mountRex}=await import('./rex-ui.mjs'),{mountCollection,newCollection}=await import('./collection.mjs'),{mountMedia}=await import('./media-ui.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0,allowed=true;
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(t));if(!b)throw Error('Commande absente '+t);b.click()};
  const wait=async fn=>{for(let i=0;i<80;i++){if(fn())return;await new Promise(r=>setTimeout(r,25))}throw Error('Interface indisponible')};
  let stop=mountRex(root,{authorized:()=>allowed,enabled:()=>true});click('Les additions');if(!root.textContent.includes('cinq dinosaures'))throw Error('Réponse absente');n++;
  const input=root.querySelector('textarea');input.value='mon adresse';click('Poser ma question');if(!root.textContent.includes('adulte de confiance')||input.value)throw Error('Question sensible');n++;
  allowed=false;await wait(()=>!root.querySelector('textarea'));n++;stop();root.replaceChildren();
  let collection=newCollection(),visits={};stop=mountCollection(root,{profile:'older',load:()=>collection,save:s=>collection=s,loadVisits:()=>visits,saveVisits:s=>visits=s});click('Atlas des découvertes');click('Voyages et visites');click('La maison');click('Salon');click('Sur le canapé');if(!visits.older?.includes('01-famille/maison-salon'))throw Error('Carnet absent');n++;click('Retour aux lieux');click('Retour aux voyages');click('Retour');click('Dinosaures et fouilles');if(!root.textContent.includes('Vélociraptor'))throw Error('Atlas absent');n++;click('Quiz de découverte');click('Vélociraptor');if(!root.textContent.includes('Bravo !'))throw Error('Quiz atlas');n++;click('Retour aux fiches');click('Retour à l’atlas');click('Retour');click('Explorer');click('Découvrir');click('3');if(!collection.solo.includes('tri'))throw Error('Carte personnelle');n++;stop();root.replaceChildren();
  stop=mountCollection(root,{profile:'younger',load:()=>collection,save:s=>collection=s});click('Aventure à deux');click('Découvrir');click('3');if(!root.textContent.includes('Petite sœur'))throw Error('Tour junior absent');click('🦕');if(!collection.shared.includes('tri'))throw Error('Carte commune');n++;stop();root.replaceChildren();
  stop=mountMedia(root,{profile:'adult1',authorized:()=>true,mode:'manage'});await wait(()=>root.textContent.includes('Créer une histoire originale'));click('Créer une histoire originale');await wait(()=>root.textContent.includes('Ajouter les pages sélectionnées'));if(!root.querySelector('input[multiple]'))throw Error('Import groupé absent');n++;stop();root.remove();return n
 })()`,true);
 if(rex!==9)throw Error('Tests Rex incomplets : '+rex);
 console.log(rex+' tests interfaces Rex, collections et livres hors connexion réussis');
 const village=await evaluate(`(async()=>{
  const {mountVillage,newVillage}=await import('./village.mjs'),{mountLabs,newLabProgress,LABS}=await import('./discovery-labs.mjs');const root=document.createElement('div');document.body.append(root);let s=newVillage(),p=newLabProgress(),n=0;
  let stop=mountVillage(root,{load:()=>s,save:x=>s=x,profile:'older'});const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!b)throw Error('Commande absente '+t);b.click()};
  const cell=()=>root.querySelector('.village-grid button');if(root.querySelectorAll('.village-grid button').length!==36)throw Error('Grille absente');cell().click();if(s.village[0]!=='house')throw Error('Placement absent');n++;
  click('Maison familiale');click('🛏️ Lit');cell().click();if(s.house[0]!=='bed')throw Error('Maison absente');n++;
  click('Effacer');cell().click();if(s.house[0])throw Error('Effacement absent');n++;click('🦖');if(s.avatars.older.icon!=='🦖')throw Error('Avatar absent');n++;stop();root.replaceChildren();
  stop=mountLabs(root,{load:()=>p,save:x=>p=x});for(const [id,l] of Object.entries(LABS)){const section=[...root.querySelectorAll('section')].find(x=>x.textContent.includes(l.title));section.querySelector('button').click();for(const q of l.steps)click(q[1][q[2]]);if(!p.done.includes(id))throw Error('Atelier non conservé '+id);click('Autres ateliers');n++}stop();root.remove();return n
 })()`,true);
 if(village!==10)throw Error('Tests village incomplets : '+village);
 console.log(village+' tests interfaces construction et ateliers hors connexion réussis');
 const tactile=await evaluate(`(async()=>{
  const {mountTask,TASKS}=await import('./tactile-labs.mjs'),{mountSchool}=await import('./school-ui.mjs'),{newSchool}=await import('./school.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0,finished=[];
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t&&!x.disabled);if(!b)throw Error('Commande absente '+t);b.click()};
  for(const [id,t] of Object.entries(TASKS)){root.replaceChildren();const stop=mountTask(root,{id,finish:x=>finished.push(x),back:()=>{}});
   if(t.kind==='dig'){const sand=root.querySelector('canvas[role=img]'),ctx=sand.getContext('2d');if(!sand||root.querySelector('[data-dig]')||ctx.getImageData(318,61,1,1).data[3]!==255)throw Error('Sable non continu');const rect=sand.getBoundingClientRect(),event=(type,x,y,buttons=1)=>sand.dispatchEvent(new PointerEvent(type,{pointerId:1,pointerType:'touch',button:0,buttons,clientX:rect.left+x*rect.width/640,clientY:rect.top+y*rect.height/420,bubbles:true}));event('pointerdown',260,61);event('pointermove',360,61);event('pointerup',360,61,0);if(ctx.getImageData(318,61,1,1).data[3]>10||root.querySelector('.row button').disabled)throw Error('Frottement continu non fonctionnel');if(ctx.getImageData(479,348,1,1).data[3]!==255)throw Error('Fouille dévoile tout');for(let i=0;i<13&&!root.textContent.includes('5 / 5 fossiles dégagés');i++)click('Balayer une bande de sable');if(!root.textContent.includes('5 / 5 fossiles dégagés'))throw Error('Balayage alternatif incomplet')}
   if(['dig','assemble'].includes(t.kind))for(let i=0;i<t.parts.length;i++){root.querySelectorAll('.row button')[i].click();root.querySelectorAll('.assembly-grid button')[i].click()}
   if(t.kind==='route'){if(root.querySelector('.touch-grid'))throw Error('Ancien quadrillage de carte');const {ROUTE_POINTS}=await import('./route-trace.mjs'),board=root.querySelector('[data-route]').parentElement,r=board.getBoundingClientRect(),event=(type,x,y)=>board.dispatchEvent(new PointerEvent(type,{pointerId:8,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:r.left+x*r.width/640,clientY:r.top+y*r.height/420,bubbles:true,cancelable:true}));
    event('pointerdown',...ROUTE_POINTS[0]);event('pointermove',...ROUTE_POINTS[1]);event('pointermove',...ROUTE_POINTS[2]);event('pointerup',...ROUTE_POINTS[2]);if(!root.textContent.includes('3 / 7 repères parcourus'))throw Error('Tracé continu non enregistré');
    root.querySelector('[data-route="18"]').click();if(!root.textContent.includes('3 / 7 repères parcourus'))throw Error('Raccourci non autorisé');for(const i of t.path.slice(3))root.querySelector('[data-route="'+i+'"]').click()}
   if(t.kind==='experiment')for(const name of t.parts)click(name);
   if(!finished.includes(id))throw Error('Manipulation incomplète '+id);n++;stop()}
  root.replaceChildren();let school=newSchool();const stop=mountSchool(root,{mode:'work',load:()=>school,save:x=>school=x,onGames:()=>{}});for(const label of ['English · mes premiers mots','Longueurs et mesures','Groupes et multiplication']){const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(label));if(!b)throw Error('Compétence absente '+label);b.click();if(!root.textContent.includes('Explique-moi'))throw Error('Exercice absent');click('Passer avec de l’aide');click('Retour');n++}
  stop();root.remove();return n
 })()`,true);
 if(tactile!==9)throw Error('Tests tactiles incomplets : '+tactile);
 console.log(tactile+' tests interfaces tactiles et cycle scolaire hors connexion réussis');
 const graphic=await evaluate(`(async()=>{
  const {exportInstalled}=await import('./graphics-production.mjs');const {loadCatalog,inspectPack,graphicsStore,resolveAsset,inspectImage}=await import('./family-graphics.mjs'),{mountScience}=await import('./science-lab.mjs');await import('../graphic-library.js');const c=await loadCatalog(),a=c.assets.find(x=>x.id==='00-commun/icone-micro'),b=c.assets.find(x=>x.id==='00-commun/icone-livre');let n=0;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,20,20);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp'));const bytes=new Uint8Array(await blob.arrayBuffer());const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  function zip(rows){const parts=[],dir=[];let off=0,ds=0;const enc=new TextEncoder();for(const [path,data] of rows){const name=enc.encode(path),crc=GraphicLibrary.crc32(data),local=new Uint8Array(30+name.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);local.set(name,30);const central=new Uint8Array(46+name.length),v=new DataView(central.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,name.length,true);v.setUint32(42,off,true);central.set(name,46);parts.push(local,data);dir.push(central);off+=local.length+data.length;ds+=central.length}const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,rows.length,true);e.setUint16(10,rows.length,true);e.setUint32(12,ds,true);e.setUint32(16,off,true);return new Blob([...parts,...dir,end],{type:'application/zip'})}
  function make(a){return zip([['manifest.json',new TextEncoder().encode(JSON.stringify({format:'notre-univers-graphics',schema:1,pack:a.pack,assets:[{id:a.id,file:a.file,sha256:digest}]}))],[a.file,bytes]])}
  const v=await inspectPack(make(a),c);if(v.records.length!==1)throw Error('ZIP non reconnu');n++;
  let rejected=false;try{await inspectImage(bytes,{...a,width:511})}catch{rejected=true}if(!rejected)throw Error('Dimensions non vérifiées');n++;
  rejected=false;try{await inspectImage(bytes,{...a,alpha:false})}catch{rejected=true}if(!rejected)throw Error('Alpha non vérifié');n++;
  const db=await graphicsStore();try{rejected=false;try{await db.install(v,()=>false)}catch{rejected=true}if(!rejected)throw Error('Accès parent non vérifié');n++;await db.install(v,()=>true);if(!(await resolveAsset(a.id)))throw Error('Blob absent');n++;await db.install(await inspectPack(make(b),c),()=>true);if((await db.read(a.pack)).current.records.length!==2)throw Error('Import partiel destructif');n++;const exported=await exportInstalled((await db.read(a.pack)).current,c);if((await inspectPack(exported,c)).records.length!==2)throw Error('ZIP exporté non réimportable');n++;await db.restore(a.pack,()=>true);if((await db.read(a.pack)).current.records.length!==1)throw Error('Restauration impossible');n++}finally{db.close()}
  const root=document.createElement('div');document.body.append(root);mountScience(root);const slider=root.querySelector('input');slider.value=20;slider.dispatchEvent(new Event('input'));if(!root.textContent.includes('eau liquide'))throw Error('Simulation température absente');n++;root.remove();return n
 })()`,true);
 if(graphic!==9)throw Error('Tests graphiques incomplets : '+graphic);
 console.log(graphic+' tests import ZIP réel, IndexedDB et simulations hors connexion réussis');
 const finishing=await evaluate(`(async()=>{
  const {mountMedia}=await import('./media-ui.mjs'),{mediaStore,bookTemplate,putBook}=await import('./media.mjs'),{graphicsSession}=await import('./graphics-binding.mjs'),{graphicsStore,loadCatalog}=await import('./family-graphics.mjs');
  const root=document.createElement('div');document.body.append(root);let n=0,marks={};const until=async fn=>{for(let i=0;i<80;i++){if(fn())return;await new Promise(r=>setTimeout(r,25))}throw Error('Interface indisponible')};
  const db=await mediaStore(),id='b'.repeat(32);const book={...bookTemplate('Livre test reprise','Auteur fictif',['older','younger'],id),pages:[{text:'Première page',image:null,audio:null},{text:'Deuxième page',image:null,audio:null}]};await db.update(s=>putBook(s,book),()=>true);db.close();
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!b)throw Error('Commande absente '+t);b.click()};
  const open=()=>mountMedia(root,{profile:'older',valid:()=>true,loadBookmarks:()=>marks,saveBookmarks:x=>marks=x});let stop=open();await until(()=>root.textContent.includes('Livre test reprise'));const tile=[...root.querySelectorAll('section')].find(x=>x.textContent.includes('Livre test reprise'));tile.querySelectorAll('button')[1].click();if(!marks.older[id].favorite)throw Error('Favori absent');n++;
  click('Mes favoris');if(!root.textContent.includes('Livre test reprise'))throw Error('Filtre favori absent');n++;click('Écouter ou feuilleter');click('Page suivante');if(marks.older[id].page!==1)throw Error('Marque-page absent');n++;stop();root.replaceChildren();stop=open();await until(()=>root.textContent.includes('Livre test reprise'));const t=[...root.querySelectorAll('section')].find(x=>x.textContent.includes('Livre test reprise'));t.querySelector('button').click();if(!root.textContent.includes('Page 2 / 2'))throw Error('Reprise absente');n++;stop();root.replaceChildren();
  const g=graphicsSession(),b=document.createElement('button');b.textContent='Secours textuel';root.append(b);if(await g.attach(b,'slot-inexistant')||b.textContent!=='Secours textuel')throw Error('Secours graphique absent');n++;g.close();root.remove();return n
 })()`,true);
 if(finishing!==5)throw Error('Tests finalisation incomplets : '+finishing);
 console.log(finishing+' tests interfaces favoris, reprise et secours graphique réussis');
 const resilience=await evaluate(`(async()=>{
 const {mountExtra}=await import('./extra-ui.mjs'),{createSession}=await import('./game-session.mjs'),{graphicsSession}=await import('./graphics-binding.mjs'),{graphicsStore,loadCatalog}=await import('./family-graphics.mjs'),{exportInstalled}=await import('./graphics-production.mjs');let n=0;
 const root=document.createElement('div');document.body.append(root);let failed=false,last=null;const initial=createSession('goose',{seed:17});const stop=mountExtra(root,{initial,save:s=>{if(failed)throw Error('quota de test');last=s}});const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent.includes(t));if(!b)throw Error('Commande absente '+t);b.click()};failed=true;click('Lancer le dé');if(last.revision!==initial.revision||!root.textContent.includes('Sauvegarde impossible'))throw Error('Coup non sauvegardé accepté');n++;failed=false;click('Lancer le dé');if(last.revision!==initial.revision+1)throw Error('Nouvelle tentative impossible');n++;stop();root.replaceChildren();
 const c=await loadCatalog(),a=c.assets.find(x=>x.id==='02-ecole/cursive-a');const canvas=document.createElement('canvas');canvas.width=a.width;canvas.height=a.height;canvas.getContext('2d').fillRect(5,5,10,10);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp'));const bytes=new Uint8Array(await blob.arrayBuffer());const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');const db=await graphicsStore();const pack={pack:a.pack,records:[{id:a.id,sha256,blob}]};await exportInstalled(pack,c);await db.install(pack,()=>true);db.close();const session=graphicsSession(),label=document.createElement('p');label.textContent='Lettre a';root.append(label);if(!await session.attach(label,'trace.letter.a'))throw Error('Association cursive absente');const im=label.querySelector('img');await im.decode();if(im.naturalWidth!==512||!label.textContent.includes('Lettre a'))throw Error('Illustration illisible');n++;await session.attach(label,'trace.letter.b');if(label.querySelector('img')||label.textContent!=='Lettre a')throw Error('Ancienne image non retirée');n++;session.close();root.remove();return n
 })()`,true);
 if(resilience!==4)throw Error('Tests robustesse incomplets : '+resilience);
 console.log(resilience+' tests ciblés sauvegarde des coups et affichage graphique réel réussis');
 const memories=await evaluate(`(async()=>{
 const {renderLegacyCreation,legacyCreationSupport}=await import('./legacy-render.mjs'),{legacyKeepsakeBook}=await import('./legacy-stage.mjs'),{addBookWithoutReplace,newMedia,packMedia,inspectMedia}=await import('./media.mjs');let n=0;
 const records=[{type:'craft-v1',mode:'mosaic',values:Array(36).fill('rouge')},{type:'craft-v1',mode:'beads',values:Array(8).fill('vert')},{type:'craft-free-v1',mode:'sand',values:[{color:'bleu',width:20,points:[[100,100],[400,400]]}]},{type:'trace-v1',group:3,index:0,step:150},{type:'coloring-v1',id:'poisson',values:Array(6).fill('#e43649')}];const state={dbs:[{name:'giulia-atelier-v1',stores:[{name:'pictures',rows:records.map((r,i)=>[i,r])}]}]};let library=newMedia();
 for(let i=0;i<records.length;i++){const b=await legacyKeepsakeBook(state,'a'.repeat(64),'giulia-atelier-v1',i);const im=await createImageBitmap(b.pages[0].image);if(im.width!==900||im.height!==(i===3?900:600))throw Error('Dimensions de restitution incorrectes');if(i===0){const c=document.createElement('canvas');c.width=900;c.height=600;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const p=ctx.getImageData(70,70,1,1).data;if(p[0]!==233||p[1]!==77||p[2]!==89)throw Error('Couleur historique altérée')}im.close();library=addBookWithoutReplace(library,b);n++}
 if((await inspectMedia(await packMedia(library))).books.length!==5)throw Error('Souvenirs non sauvegardés');n++;
 if(legacyCreationSupport(state,{type:'craft-free-v1',mode:'stickers',values:[{id:'gommette_soleil',x:100,y:100,size:100}]}))throw Error('Ressource manquante acceptée');n++;return n
 })()`,true);
 if(memories!==7)throw Error('Tests restitution incomplets : '+memories);
 console.log(memories+' tests restitution historique PNG et sauvegardes réussis');
 const edits=await evaluate(`(async()=>{
 const {makeCreationCopy,mountCreationEditor}=await import('./creation-editor.mjs'),{legacyKeepsakeBook}=await import('./legacy-stage.mjs'),{addBookWithoutReplace,newMedia,packMedia,inspectMedia}=await import('./media.mjs');
 let n=0;const r={type:'craft-v1',mode:'mosaic',values:Array(36).fill('rouge')},state={dbs:[{name:'giulia-atelier-v1',stores:[{name:'pictures',rows:[[1,r]]}]}]},b=await legacyKeepsakeBook(state,'b'.repeat(64),'giulia-atelier-v1',1);if(!b.creation||b.creation.values[0]!=='rouge')throw Error('Données rééditables absentes');n++;
 const root=document.createElement('div');document.body.append(root);let library=addBookWithoutReplace(newMedia(),b),saved=null;const stop=mountCreationEditor(root,{book:b,save:async x=>{library=addBookWithoutReplace(library,x);saved=x}});const click=t=>{const x=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!x)throw Error('Commande absente '+t);x.click()};
 click('bleu');click('Case 1');click('Annuler');click('Rétablir');click('Garder comme nouvelle création');for(let i=0;i<100&&!saved;i++)await new Promise(r=>setTimeout(r,25));if(!saved||saved.creation.values[0]!=='bleu'||b.creation.values[0]!=='rouge'||r.values[0]!=='rouge'||saved.id===b.id)throw Error('Édition destructive ou copie absente');n++;
 const archive=await inspectMedia(await packMedia(library));if(archive.books.length!==2||archive.books.find(x=>x.id===saved.id).creation.values[0]!=='bleu')throw Error('Réédition perdue après restauration');n++;
 const again=await makeCreationCopy(saved,{...saved.creation,values:Array(36).fill('vert')});if(again.creation.values[0]!=='vert'||saved.creation.values[0]!=='bleu')throw Error('Réédition successive incorrecte');n++;stop();root.remove();return n
 })()`,true);
 if(edits!==4)throw Error('Tests réédition incomplets : '+edits);
 console.log(edits+' tests réédition non destructive et sauvegarde des créations réussis');
 const portable=await evaluate(`(async()=>{
 const {legacyKeepsakeBook}=await import('./legacy-stage.mjs'),{makeCreationCopy,mountCreationEditor}=await import('./creation-editor.mjs'),{addBookWithoutReplace,newMedia,packMedia,inspectMedia}=await import('./media.mjs');await import('../graphic-library.js');
 const c=document.createElement('canvas');c.width=32;c.height=32;const ctx=c.getContext('2d');ctx.fillStyle='#ff0000';ctx.fillRect(0,0,32,32);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const items={},assets=[];for(const slot of ['plume','gommette_soleil','personnage_base','tenue_jour']){items[slot]={key:slot};assets.push([slot,{blob}])}
 const svg=new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect id="zone_1" x="10" y="10" width="80" height="80" fill="#ffffff"/></svg>'],{type:'image/svg+xml'});
 const records=[{type:'craft-v1',mode:'collage',values:['plume',null,null,null,null,null]},{type:'craft-free-v1',mode:'stickers',values:[{id:'gommette_soleil',x:200,y:200,size:112}]},{type:'craft-v1',mode:'dress',values:['tenue_jour',null,null]},{type:'imported-coloring-v1',id:'atelier_coloriage_test',values:['#e43649'],blob:svg}];
 const state={dbs:[{name:'giulia-atelier-v1',stores:[{name:'pictures',rows:records.map((r,i)=>[i,r])}]},{name:'giulia-graphic-library-v1',stores:[{name:'packs',rows:[['atelier',{items}],['histoires',{items}]]},{name:'assets',rows:assets}]}]};let n=0,library=newMedia();
 for(let i=0;i<records.length;i++){const b=await legacyKeepsakeBook(state,'c'.repeat(64),'giulia-atelier-v1',i);if(!b.creation?.resources?.length)throw Error('Ressources portables absentes '+i);library=addBookWithoutReplace(library,b);n++}
 const restored=await inspectMedia(await packMedia(library));for(const b of restored.books){const copy=await makeCreationCopy(b,b.creation);const im=await createImageBitmap(copy.pages[0].image);if(im.width!==900)throw Error('Restitution sans archive impossible');im.close();n++}
 const root=document.createElement('div');document.body.append(root);let saved=null;const b=restored.books[1],stop=mountCreationEditor(root,{book:b,save:async x=>{saved=x}});const click=t=>{const x=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!x)throw Error('Commande absente '+t);x.click()};click('À droite');click('Agrandir');click('Garder comme nouvelle création');for(let i=0;i<100&&!saved;i++)await new Promise(r=>setTimeout(r,25));if(!saved||saved.creation.values[0].x!==230||saved.creation.values[0].size!==124||b.creation.values[0].x!==200)throw Error('Gommette non rééditable');n++;stop();root.remove();return n
 })()`,true);
 if(portable!==9)throw Error('Tests créations portables incomplets : '+portable);
 console.log(portable+' tests ressources historiques portables et réédition réussis');
 const motionTests=await evaluate(`(async()=>{
 const {graphicsSession}=await import('./graphics-binding.mjs'),{loadCatalog,graphicsStore}=await import('./family-graphics.mjs'),{mountVisits}=await import('./visits.mjs');const catalog=await loadCatalog(),slot='animation.03-dinos.pinceau-fouille',a=catalog.assets.find(a=>a.id===catalog.slots[slot]);let n=0;
 const c=document.createElement('canvas');c.width=a.width;c.height=a.height;c.getContext('2d').fillRect(5,5,20,20);const blob=await new Promise(r=>c.toBlob(r,'image/webp')),bytes=new Uint8Array(await blob.arrayBuffer()),sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');const db=await graphicsStore();await db.install({pack:a.pack,records:[{id:a.id,sha256,blob}]},()=>true);db.close();
 const root=document.createElement('div');document.body.append(root);const g=graphicsSession();if(!await g.attachAnimation(root,slot,{once:true}))throw Error('Planche non affichée');const canvas=root.querySelector('canvas');if(!canvas||canvas.width!==a.width/a.animation.columns||canvas.hidden)throw Error('Première pose indisponible');n++;
 if(!await g.attachAnimation(root,slot,{once:true})||root.querySelector('canvas')!==canvas)throw Error('Animation recréée inutilement');n++;await g.attachAnimation(root,null);if(root.querySelector('canvas'))throw Error('Animation non retirée');n++;if(await g.attachAnimation(root,'slot-inexistant')||root.querySelector('canvas'))throw Error('Secours absent');n++;g.close();
 let visits={};const stop=mountVisits(root,{back:()=>{},load:()=>visits,save:s=>visits=s});const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!b)throw Error('Commande absente '+t);b.click()};click('Musée et paysages anciens');click('Zone de fouilles');click('Observer le mouvement');for(let i=0;i<80&&!root.querySelector('canvas:not([hidden])');i++)await new Promise(r=>setTimeout(r,25));if(!root.querySelector('canvas:not([hidden])'))throw Error('Animation non intégrée à la visite');n++;click('Retour aux lieux');if(root.querySelector('canvas'))throw Error('Animation conservée après navigation');n++;stop();root.remove();return n
 })()`,true);
 if(motionTests!==6)throw Error('Tests animations intégrées incomplets : '+motionTests);
 console.log(motionTests+' tests animations intégrées aux activités et nettoyage réussis');
 const homeTests=await evaluate(`(async()=>{
 const {mountVillage,newVillage}=await import('./village.mjs');const {loadCatalog,graphicsStore}=await import('./family-graphics.mjs');const catalog=await loadCatalog(),slots=['village.avatar.older','village.outfit.sailor','village.accessory.lunettes','village.floor.sol-bois'],records=[];
 for(const slot of slots){const a=catalog.assets.find(a=>a.id===catalog.slots[slot]),c=document.createElement('canvas');c.width=a.width;c.height=a.height;c.getContext('2d').fillRect(5,5,20,20);const blob=await new Promise(r=>c.toBlob(r,'image/webp')),bytes=new Uint8Array(await blob.arrayBuffer()),sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');records.push({id:a.id,sha256,blob})}
 const db=await graphicsStore();await db.install({pack:'01-famille',records},()=>true);db.close();let s=newVillage(),n=0;const root=document.createElement('div');document.body.append(root);let stop=mountVillage(root,{load:()=>s,save:x=>s=x,profile:'older'});const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t&&!x.disabled);if(!b)throw Error('Commande absente '+t);b.click()},cell=i=>root.querySelectorAll('.village-grid button')[i];
 click('Maison familiale');click('Salon');click('🛋️ Canapé');cell(0).click();if(s.rooms.salon[0]!=='sofa'||Object.keys(s.house).length)throw Error('Pièce non isolée');n++;click('Déplacer un objet');cell(0).click();cell(2).click();if(s.rooms.salon[2]!=='sofa'||s.rooms.salon[0])throw Error('Déplacement non atomique');n++;
 click('Sol : Bois');click('Promener mon avatar');cell(4).click();if(s.positions['room:salon'].older!==4||!cell(4).textContent.includes('👦'))throw Error('Promenade non sauvegardée');n++;
 click('Marin');click('Lunettes');for(let i=0;i<80&&!root.textContent.includes('calques à adapter');i++)await new Promise(r=>setTimeout(r,25));if(root.querySelectorAll('.avatar-composition img').length!==1||!s.avatars.older.accessories.eyes||!root.textContent.includes('calques à adapter'))throw Error('Calques non calibrés affichés ou préférence perdue');n++;if(!root.querySelector('.village-grid').style.backgroundImage)throw Error('Sol non appliqué');n++;
 stop();root.replaceChildren();stop=mountVillage(root,{load:()=>s,save:x=>s=x,profile:'older'});click('Maison familiale');click('Salon');if(!cell(2).textContent.includes('🛋️')||!cell(4).textContent.includes('👦'))throw Error('Reprise de la maison impossible');n++;if(![...root.querySelectorAll('button')].find(b=>b.textContent.includes('adult1'))?.disabled)throw Error('Avatar parent modifiable par enfant');n++;stop();root.remove();return n
 })()`,true);
 if(homeTests!==7)throw Error('Tests maison et avatars incomplets : '+homeTests);
 console.log(homeTests+' tests maison, déplacement et composition avatars réussis');
 const lifeTests=await evaluate(`(async()=>{const {mountVillage,newVillage}=await import('./village.mjs');let s=newVillage(),n=0;const root=document.createElement('div');document.body.append(root);let stop=mountVillage(root,{load:()=>s,save:x=>s=x,profile:'younger'});const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t&&!x.disabled);if(!b)throw Error('Commande absente '+t);b.click()};click('Maison familiale');click('Salle de bain');click('Laver les mains');click('🚰 Rincer les mains');if(s.homeLife)throw Error('Mauvais ordre enregistré');n++;click('💧 Mouiller les mains');if(s.homeLife.younger.routines.hands.step!==1)throw Error('Étape non enregistrée');n++;stop();root.replaceChildren();stop=mountVillage(root,{load:()=>s,save:x=>s=x,profile:'younger'});click('Maison familiale');click('Salle de bain');click('Laver les mains');click('🧼 Savonner et frotter au moins 20 secondes');click('🚰 Rincer les mains');click('🧻 Sécher les mains');if(s.homeLife.younger.routines.hands.completed!==1)throw Error('Reprise incomplète');n++;click('Rejouer cette routine');if(s.homeLife.younger.routines.hands.step!==0)throw Error('Rejeu absent');n++;click('Retour aux routines');click('👋 Dire bonjour');if(s.homeLife.younger.greetings['older:hello']!==1)throw Error('Interaction non conservée');n++;if(s.homeLife.older)throw Error('Progression du frère modifiée');n++;stop();root.remove();return n})()`,true);
 if(lifeTests!==6)throw Error('Tests vie familiale incomplets : '+lifeTests);
 console.log(lifeTests+' tests routines, interactions et reprise familiale réussis');
 const reviewTests=await evaluate(`(async()=>{const {loadCatalog,graphicsStore,inspectImage}=await import('./family-graphics.mjs'),{referenceProtocol}=await import('./graphics-production.mjs');const c=await loadCatalog(),a=c.assets.find(x=>x.id==='00-commun/rex-neutre'),sprite=c.assets.find(x=>x.id==='00-commun/rex-salue'),canvas=document.createElement('canvas');canvas.width=a.width;canvas.height=a.height;let ctx=canvas.getContext('2d');ctx.fillRect(10,10,20,20);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp')),hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join(''),sha256=await hash(blob);const db=await graphicsStore();let n=0;try{await db.install({pack:a.pack,records:[{id:a.id,sha256,blob}]},()=>true);let denied=false;try{await db.review(a.pack,a.id,sha256,'approved',()=>false)}catch{denied=true}if(!denied)throw Error('Accès parent absent');n++;await db.review(a.pack,a.id,sha256,'approved',()=>true);if(referenceProtocol(c,{[a.pack]:await db.read(a.pack)}).approved!==1)throw Error('Approbation non conservée');n++;ctx.fillRect(40,40,20,20);const replacement=await new Promise(r=>canvas.toBlob(r,'image/webp'));await db.install({pack:a.pack,records:[{id:a.id,sha256:await hash(replacement),blob:replacement}]},()=>true);if(referenceProtocol(c,{[a.pack]:await db.read(a.pack)}).approved!==0)throw Error('Ancienne approbation conservée');n++;await db.restore(a.pack,()=>true);if(referenceProtocol(c,{[a.pack]:await db.read(a.pack)}).approved!==1)throw Error('Empreinte restaurée non reconnue');n++;canvas.width=sprite.width;canvas.height=sprite.height;ctx=canvas.getContext('2d');ctx.fillRect(10,10,20,20);const empty=await new Promise(r=>canvas.toBlob(r,'image/webp'));denied=false;try{await inspectImage(new Uint8Array(await empty.arrayBuffer()),sprite)}catch{denied=true}if(!denied)throw Error('Planche incomplète acceptée');n++;for(let y=0;y<2;y++)for(let x=0;x<3;x++)ctx.fillRect(x*512+10,y*512+10,20,20);const full=await new Promise(r=>canvas.toBlob(r,'image/webp'));await inspectImage(new Uint8Array(await full.arrayBuffer()),sprite);n++;return n}finally{db.close()}})()`,true);
 if(reviewTests!==6)throw Error('Tests approbation incomplets : '+reviewTests);
 console.log(reviewTests+' tests approbation par empreinte et contrôle des six poses réussis');
 const batchTests=await evaluate(`(async()=>{const {graphicsStore,loadCatalog}=await import('./family-graphics.mjs');const c=await loadCatalog(),db=await graphicsStore(),a=c.assets.find(x=>x.pack==='04-vehicules'),b=c.assets.find(x=>x.pack==='05-mer'),a2=c.assets.filter(x=>x.pack==='04-vehicules')[1],blob=new Blob(['fixture']),r=(x,h='a')=>({id:x.id,sha256:h.repeat(64),blob}),group=(x,...records)=>({pack:x.pack,records});let n=0;try{const first=await db.installMany([group(a,r(a)),group(b,r(b))],()=>true);if(first.added!==2||first.packs!==2)throw Error('Import groupé incomplet');n++;const before=await db.read(a.pack);const again=await db.installMany([group(a,r(a))],()=>true);if(again.added!==0||(await db.read(a.pack)).previous?.records?.length!==before.previous?.records?.length)throw Error('Doublon modifie historique');n++;let denied=false;try{await db.installMany([group(a,r(a2)),group(b,r(b,'b'))],()=>true)}catch{denied=true}if(!denied||(await db.read(a.pack)).current.records.some(x=>x.id===a2.id))throw Error('Transaction non atomique');n++;denied=false;try{await db.installMany([group(a,r(a2))],()=>false)}catch{denied=true}if(!denied)throw Error('Accès parent non vérifié');n++;const final=await db.installMany([group(a,r(a2))],()=>true);if(final.added!==1||!(await db.read(a.pack)).previous.records.some(x=>x.id===a.id))throw Error('Version précédente non conservée');n++;return n}finally{db.close()}})()`,true);
 if(batchTests!==5)throw Error('Tests import groupé incomplets : '+batchTests);
 console.log(batchTests+' tests navigateur de transaction groupée réussis');

 const batchUITests=await evaluate(`(async()=>{
  const {graphicsStore,loadCatalog}=await import('./family-graphics.mjs'),{exportInstalled}=await import('./graphics-production.mjs'),{mountGraphics}=await import('./family-graphics-ui.mjs');
  const c=await loadCatalog(),db=await graphicsStore(),root=document.createElement('div');document.body.append(root);let stop,originalConfirm=window.confirm,n=0;window.confirm=()=>true;
  const until=async fn=>{for(let i=0;i<200;i++){if(await fn())return;await new Promise(r=>setTimeout(r,25))}throw Error('Import groupé UI : '+root.querySelector('[role=status]')?.textContent)};
  const click=t=>{const b=[...root.querySelectorAll('button')].find(x=>x.textContent===t);if(!b)throw Error('Commande absente '+t);b.click()};
  const a=c.assets.find(x=>x.pack==='07-sciences'&&x.type==='object'),b=c.assets.find(x=>x.pack==='08-espace'&&x.type==='object');
  const zip=async a=>{const cv=document.createElement('canvas');cv.width=a.width;cv.height=a.height;cv.getContext('2d').fillRect(20,20,50,50);const blob=await new Promise(r=>cv.toBlob(r,'image/webp'));const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');return new File([await exportInstalled({pack:a.pack,records:[{id:a.id,sha256,blob}]},c)],a.pack+'.zip',{type:'application/zip'})};
  try{const files=await Promise.all([zip(a),zip(b)]);stop=mountGraphics(root,{authorized:()=>true});await until(()=>root.textContent.includes('Catalogue prêt.'));const setFiles=()=>{const transfer=new DataTransfer();files.forEach(f=>transfer.items.add(f));const input=root.querySelector('input[multiple]');input.files=transfer.files;input.dispatchEvent(new Event('change'))};
   setFiles();click('Comparer les ZIP sélectionnés');await until(()=>root.textContent.includes('2 ZIP valides, 0 erreurs ; 2 nouvelles'));n++;
   if((await db.read(a.pack))?.current?.records.some(x=>x.id===a.id))throw Error('Contrôle a installé un fichier');n++;
   click('Installer toutes les nouvelles illustrations');await until(()=>root.textContent.includes('2 nouvelles illustrations installées dans 2 packs'));n++;
   for(const asset of [a,b])if(!(await db.read(asset.pack))?.current?.records.some(x=>x.id===asset.id))throw Error('Image non installée '+asset.id);n++;
   await until(()=>root.querySelector('input[multiple]'));setFiles();click('Comparer les ZIP sélectionnés');await until(()=>root.textContent.includes('0 nouvelles, 2 déjà installées'));n++;
   return n
  }finally{stop?.();window.confirm=originalConfirm;db.close();root.remove()}
 })()`,true);
 if(batchUITests!==5)throw Error('Tests UI ZIP incomplets : '+batchUITests);
 console.log(batchUITests+' tests interface avec véritables ZIP WebP synthétiques réussis');

 const recoveryTests=await evaluate(`(async()=>{
 const {makeRecoveryBundle,verifyRecovery,rehearseFamilyRestore}=await import('./recovery-bundle.mjs'),{createBackup,sha256,snapshot,writeData}=await import('./backup.mjs'),{mediaStore,packMedia,inspectMedia,bookTemplate,putBook,putVoice,newMedia}=await import('./media.mjs'),{loadCatalog,inspectPack,graphicsStore}=await import('./family-graphics.mjs'),{exportInstalled}=await import('./graphics-production.mjs');
 const c=await loadCatalog(),a=c.assets.find(x=>x.pack==='09-corps'&&x.type==='object'),map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},backup=createBackup(storage,sha256);
 writeData(storage,'name:older','Avant');writeData(storage,'data:younger',{completed:3});const before=JSON.stringify([...map]),family=await backup.pack({'name:older':'Copie'});
 let media=putBook(newMedia(),{...bookTemplate('Histoire test','',['younger'],'c'.repeat(32)),pages:[{text:'Une histoire',image:null,audio:null}]});media=putVoice(media,{person:'adult1',key:'welcome',audio:new Blob(['voix de test'],{type:'audio/webm'})});
 const canvas=document.createElement('canvas');canvas.width=a.width;canvas.height=a.height;canvas.getContext('2d').fillRect(5,5,50,50);const blob=await new Promise(r=>canvas.toBlob(r,'image/webp')),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');const zip=await exportInstalled({pack:a.pack,records:[{id:a.id,sha256:hash,blob}]},c);
 const bundle=await makeRecoveryBundle([{name:'notre-univers.json',blob:new Blob([family])},{name:'notre-univers-medias.json',blob:new Blob([await packMedia(media)])},{name:a.pack+'.zip',blob:zip}]),verified=await verifyRecovery(bundle,storage,()=>true);let n=0;if(verified.summary.keys!==1||verified.summary.books!==1||verified.summary.voices!==1||verified.summary.graphics!==1)throw Error('Inventaire de récupération incohérent');n++;
 const rehearsal=await rehearseFamilyRestore(family,storage,()=>true);if(rehearsal.restored!==1||rehearsal.preserved!==1||JSON.stringify([...map])!==before)throw Error('Simulation destructive');n++;
 const prefix='nu-test-recovery-'+crypto.randomUUID()+'-',names=[],factory={open:(name,version)=>{const actual=prefix+name;if(!names.includes(actual))names.push(actual);return indexedDB.open(actual,version)}};
 let md,gd;try{md=await mediaStore(factory);gd=await graphicsStore(factory);await md.restore(await inspectMedia(await verified.parts[1].blob.text()),()=>true);if((await md.load()).books.length!==1||await (await md.load()).voices[0].audio.text()!=='voix de test')throw Error('Restauration média incomplète');n++;
 const g=await inspectPack(verified.parts[2].blob,c);await gd.installMany([g],()=>true);const saved=(await gd.read(a.pack)).current.records[0];if(saved.sha256!==hash||saved.blob.size!==blob.size)throw Error('Restauration graphique incomplète');n++;
 await md.recover(()=>true);if((await md.load()).books.length!==0)throw Error('Secours média impossible');n++;
 }finally{md?.close();gd?.close();for(const name of names)await new Promise((ok,no)=>{const r=indexedDB.deleteDatabase(name),timeout=setTimeout(()=>no(Error('Base de test toujours occupée après 5 secondes : '+name)),5000);r.onsuccess=()=>{clearTimeout(timeout);ok()};r.onerror=()=>{clearTimeout(timeout);no(r.error)};r.onblocked=()=>{}})}return n
 })()`,true);
 if(recoveryTests!==5)throw Error('Tests restauration isolée incomplets : '+recoveryTests);
 console.log(recoveryTests+' tests navigateur de récupération avec bases isolées réussis');

 const touchAssembly=await evaluate(`(async()=>{const {mountTask}=await import('./tactile-labs.mjs');const root=document.createElement('div');document.body.append(root);let complete=0,n=0;const stop=mountTask(root,{id:'mechanic',finish:()=>complete++,back:()=>{}});try{
 const drag=(part,slot,cancel=false)=>{const b=root.querySelector('[data-piece="'+part+'"]'),target=root.querySelector('[data-slot="'+slot+'"]'),a=b.getBoundingClientRect(),z=target.getBoundingClientRect(),event=(type,x,y)=>b.dispatchEvent(new PointerEvent(type,{pointerId:5,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));event('pointerdown',a.left+a.width/2,a.top+a.height/2);event('pointermove',z.left+z.width/2,z.top+z.height/2);event(cancel?'pointercancel':'pointerup',z.left+z.width/2,z.top+z.height/2)};
 drag(0,1);if(root.querySelector('[data-piece="0"]').disabled)throw Error('Mauvais emplacement accepté');n++;
 drag(0,0,true);if(root.querySelector('[data-piece="0"]').disabled)throw Error('Geste annulé enregistré');n++;
 drag(0,0);if(!root.querySelector('[data-piece="0"]').disabled)throw Error('Glisser tactile non enregistré');n++;
 for(let i=1;i<5;i++){root.querySelector('[data-piece="'+i+'"]').click();root.querySelector('[data-slot="'+i+'"]').click()}if(complete!==1)throw Error('Assemblage tactile et toucher non compatibles');n++;return n
 }finally{stop();root.remove()}})()`,true);
 if(touchAssembly!==4)throw Error('Tests glisser tactile incomplets : '+touchAssembly);
 console.log(touchAssembly+' tests glisser-déposer tactile et annulation réussis');

 const portals=await evaluate(`(async()=>{const wait=async f=>{for(let i=0;i<150;i++){if(f())return;await new Promise(r=>setTimeout(r,40))}throw Error('Écran familial non disponible')},click=s=>{const b=document.querySelector(s);if(!b)throw Error('Commande absente '+s);b.click()},submit=()=>document.querySelector('#main form').requestSubmit();let n=0;
 const title=()=>document.querySelector('#main h1')?.textContent||'';
 document.querySelector('#pin').value='246810';document.querySelector('#confirmation').value='246810';submit();await wait(()=>document.querySelectorAll('.profile-grid [data-profile]').length===4);n++;
 if([...document.querySelectorAll('.profile-grid button')].some(b=>!b.querySelector('.portal-label')||b.getBoundingClientRect().height<100))throw Error('Cartes profils incomplètes');n++;
 click('[data-profile=older]');await wait(()=>document.querySelector('.world-grid [data-target=school]'));if(!document.querySelector('[data-target=collection]')||!document.querySelector('[data-target=map]'))throw Error('Accueil explorateur incomplet');n++;
 click('[data-target=journal]');await wait(()=>document.querySelectorAll('.journal-badge').length===6);if(document.querySelector('.journal-badge[data-earned=true]'))throw Error('Badge initial inventé');if(![...document.querySelectorAll('#main button')].some(b=>b.textContent==='Suivre le conseil de Rex'))throw Error('Conseil Rex absent');n++;click('#nav button:last-child');await wait(()=>document.querySelector('.world-grid'));click('[data-target=map]');await wait(()=>document.querySelectorAll('.adventure-map [data-target]').length===13);click('.adventure-map [data-target=dinos]');await wait(()=>[...document.querySelectorAll('#main h2')].some(h=>h.textContent==='Musée des dinosaures'));n++;
 click('#nav button:last-child');await wait(()=>document.querySelector('.adventure-map'));click('.adventure-map [data-target=fossils]');await wait(()=>document.querySelector('#main canvas'));n++;
 click('#nav button:last-child');await wait(()=>document.querySelector('.adventure-map'));click('#nav button:last-child');await wait(()=>document.querySelector('.world-grid'));n++;
 click('#nav button');await wait(()=>document.querySelector('[data-profile=younger]'));click('[data-profile=younger]');await wait(()=>document.querySelector('.world-grid [data-target=legacy]'));if(document.querySelector('[data-target=school]')||!document.querySelector('[data-target=preview]'))throw Error('Accueil cadet incorrect');n++;
 click('[data-target=games]');await wait(()=>document.querySelector('.game-room-grid [data-game=morpion]'));click('[data-target=mode-solo]');if(!document.querySelector('[data-game=morpion] [data-play-mode=duo]').hidden||document.querySelector('[data-game=morpion] [data-play-mode=solo]').hidden)throw Error('Filtre solo incorrect');n++;click('[data-target=mode-duo]');if(!document.querySelector('[data-game=morpion] [data-play-mode=solo]').hidden||document.querySelector('[data-game=morpion] [data-play-mode=duo]').hidden)throw Error('Filtre duo incorrect');n++;const search=document.querySelector('input[aria-label="Rechercher un jeu"]');search.value='morpion';search.dispatchEvent(new Event('input'));if([...document.querySelectorAll('.game-room-grid [data-game]:not([hidden])')].length!==1)throw Error('Recherche jeux incorrecte');n++;click('#nav button:last-child');await wait(()=>document.querySelector('.world-grid'));
 for(const id of ['adult1','adult2']){click('#nav button');await wait(()=>document.querySelector('[data-profile='+id+']'));click('[data-profile='+id+']');await wait(()=>document.querySelector('#pin'));if(document.querySelector('.parent-grid'))throw Error('Accès parent sans code');document.querySelector('#pin').value='246810';submit();await wait(()=>document.querySelectorAll('.parent-grid [data-target]').length===10);n++}
 click('#nav button');await wait(()=>document.querySelectorAll('.profile-grid button').length===4);if(document.querySelector('.parent-grid'))throw Error('Verrouillage incomplet');n++;return n})()`,true);
 if(portals!==14)throw Error('Tests des portails familiaux incomplets : '+portals);
 console.log(portals+' contrôles navigateur des quatre accueils, de la carte et du verrou parental réussis');
}finally{ws?.close();if(browser){browser.kill();await new Promise(r=>{browser.once('exit',r);setTimeout(r,1500)})}server.close();await rm(temp,{recursive:true,force:true}).catch(()=>{})}
