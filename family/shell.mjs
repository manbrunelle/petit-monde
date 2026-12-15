import {createBackup,sha256} from './backup.mjs';
import {inspectLegacy,stageLegacy,getStagedLegacy} from './legacy-stage.mjs';
import {createFamily} from './profiles.mjs';
import {makePinCrypto} from './pin-crypto.mjs';
import {newBoard,playMove} from './core.mjs';
const main=document.querySelector('#main'),nav=document.querySelector('#nav');
let model,board,view='profiles',generation=0;
function node(tag,text,parent=main){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el}
function button(parent,label,fn,cls){const b=node('button',label,parent);b.type='button';if(cls)b.className=cls;b.onclick=()=>{try{fn()}catch(e){showError(e)}};return b}
function showError(e){const status=document.querySelector('#status')||node('p',undefined);status.id='status';status.setAttribute('role','alert');status.textContent=e.message||'Action impossible';}
function status(){const p=node('p','');p.id='status';p.setAttribute('aria-live','polite');return p}
function title(t){node('h1',t)}
function clear(next){generation++;view=next;main.replaceChildren();nav.replaceChildren();if(model?.hasPin()){button(nav,'Profils',()=>{model.lock();choose()});button(nav,'Verrouiller',()=>{model.lock();choose()})}}
function input(form,id,labelText,secret=false){const l=node('label',labelText,form);l.htmlFor=id;const x=node('input',undefined,form);x.id=id;x.type=secret?'password':'text';x.required=true;x.maxLength=secret?6:40;if(secret){x.inputMode='numeric';x.pattern='[0-9]{6}';x.autocomplete='off'}return x}
function formSubmit(form,label,handler){const b=node('button',label,form);b.type='submit';b.className='primary';form.onsubmit=async e=>{e.preventDefault();b.disabled=true;const g=generation;try{await handler(g)}catch(err){if(g===generation)showError(err)}finally{b.disabled=false}}}
function setup(){clear('setup');title('Configuration par un adulte');node('p','Avant de confier cet appareil à un enfant, choisissez un code parental à six chiffres. Ce verrou local ne remplace pas un compte sécurisé.');const f=node('form');const a=input(f,'pin','Code parental',true),b=input(f,'confirmation','Confirmer le code',true);formSubmit(f,'Créer le verrou',async g=>{await model.setupPin(a.value,b.value);if(g===generation)choose()});status()}
function choose(){clear('profiles');if(!model.hasPin())return setup();title('Qui part à l’aventure ?');node('p','Choisissez votre profil. Les progrès restent séparés.');const grid=node('div');grid.className='grid';for(const p of model.profiles()){const b=button(grid,'',()=>{if(p.role==='adult')auth(p.id);else {model.select(p.id);home()}},'tile');node('span',({older:'🧭',younger:'🌈',adult1:'🔑',adult2:'🔑'})[p.id],b);node('div',p.name,b);if(p.role==='adult')node('small','Code requis',b)}status()}
function auth(id){clear('auth');title('Espace adulte');const f=node('form');const p=input(f,'pin','Code parental à six chiffres',true);formSubmit(f,'Déverrouiller',async g=>{const ok=await model.unlock(p.value);p.value='';if(g!==generation){model.lock();return}if(!ok)throw Error('Code incorrect ou accès temporairement bloqué.');model.select(id);home()});status()}
function home(){const id=model.current();if(!id)return choose();clear('home');const p=model.profiles().find(x=>x.id===id);title('Bonjour '+p.name+' !');const grid=node('div');grid.className='grid';if(p.role==='adult'){button(grid,'Gérer les noms des profils',settings,'tile');button(grid,'Sauvegardes et migration',backupScreen,'tile');button(grid,'Salle de jeux',games,'tile')}else{node('p','Activités de démonstration terminées : '+model.read().completed);button(grid,id==='older'?'Mon école · aperçu':'Mon petit monde · aperçu',exercise,'tile');button(grid,'Salle de jeux',games,'tile')}status()}
function settings(){if(!model.authorized()||!['adult1','adult2'].includes(model.current()))return choose();clear('settings');button(nav,'Retour',home);title('Personnaliser les profils');for(const p of model.profiles()){const f=node('form');const x=input(f,'name-'+p.id,p.name);x.value=p.name;formSubmit(f,'Enregistrer',async()=>{model.rename(p.id,x.value);settings()})}status()}
function backupScreen(){
 if(!model.authorized()||!['adult1','adult2'].includes(model.current()))return choose();
 clear('backup');button(nav,'Retour',home);title('Sauvegardes et migration');
 node('p','Fermez les autres onglets. Les fichiers contiennent des données privées : conservez-les hors du dépôt public. La sauvegarde familiale ne contient pas le code parental.');
 const backup=createBackup(localStorage,sha256),authorize=()=>model.authorized()&&['adult1','adult2'].includes(model.current()),out=status();
 function download(data,name){if(!authorize())throw Error('Accès parent verrouillé');const blob=data instanceof Blob?data:new Blob([data],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 let busy=false;
 function action(label,fn){return button(main,label,()=>{if(busy)return;busy=true;const g=generation;Promise.resolve().then(()=>{if(!authorize())throw Error('Accès parent verrouillé');return fn()}).catch(e=>{if(g===generation)out.textContent=e.message}).finally(()=>{busy=false})})}
 action('Exporter les profils familiaux',async()=>download(await backup.pack(),'notre-univers.json'));
 const family=node('input');family.type='file';family.accept='.json';family.setAttribute('aria-label','Sauvegarde familiale');
 async function familyText(){const file=family.files[0];if(!file||file.size>100000)throw Error('Choisissez une sauvegarde familiale valide');return file.text()}
 action('Vérifier la sauvegarde familiale',async()=>{const data=await backup.inspect(await familyText());if(authorize())out.textContent='Sauvegarde vérifiée : '+Object.keys(data).length+' réglages.'});
 action('Restaurer les profils familiaux',async()=>{const text=await familyText();await backup.inspect(text);if(!authorize()||!confirm('Remplacer les profils familiaux ? Une copie de secours sera conservée.'))return;await backup.restore(text,authorize);model.lock();choose()});
 action('Exporter la copie de secours',async()=>{const a=backup.rescue();if(a===null)throw Error('Aucune copie de secours');download(a,'notre-univers-secours.json')});
 action('Récupérer la copie de secours',async()=>{if(!confirm('Revenir aux données précédentes ?'))return;await backup.recover(authorize);model.lock();choose()});
 action('Libérer la copie de secours',async()=>{if(confirm('Avez-vous vérifié votre copie téléchargée ?'))backup.release(authorize)});
 node('h2','Importer une copie de Giulia');node('p','Cette étape conserve le fichier original vérifié. Elle ne modifie ni ne remplace les données de Giulia. Les activités ne sont pas encore reliées à cette copie.');
 const legacy=node('input');legacy.type='file';legacy.accept='.giulia';legacy.setAttribute('aria-label','Sauvegarde Giulia');
 const file=()=>{if(!legacy.files[0])throw Error('Choisissez une sauvegarde .giulia');return legacy.files[0]};
 const progress=t=>{if(authorize())out.textContent=t};
 const report=r=>{if(authorize())out.textContent=r.packs.length+' packs · '+r.rows+' enregistrements · '+r.blobs+' médias vérifiés.'};
 action('Vérifier la sauvegarde Giulia',async()=>report(await inspectLegacy(file(),progress)));
 action('Conserver la copie originale',async()=>{if(confirm('Conserver une copie privée sans modifier Giulia ?'))report(await stageLegacy(file(),authorize,progress))});
 action('Exporter la copie originale',async()=>{const r=await getStagedLegacy(authorize);if(!r)throw Error('Aucune copie importée');download(r.file,'giulia-original.giulia')});
}
function exercise(){const id=model.current();if(!['older','younger'].includes(id))return choose();clear('exercise');button(nav,'Retour',home);title('Première activité de démonstration');node('p',id==='older'?'Combien font 2 + 1 ?':'Combien vois-tu de poissons ? 🐟🐟');const row=node('div');row.className='row';const correct=id==='older'?3:2;let done=false;const out=status();for(const n of [1,2,3])button(row,String(n),()=>{if(done)return;if(n!==correct){out.textContent='Essaie encore !';return}model.complete();done=true;out.textContent='Bravo ! Activité enregistrée.';for(const b of row.querySelectorAll('button'))b.disabled=true})}
function games(){if(!model.current())return choose();clear('games');button(nav,'Retour',home);title('Salle de jeux · même appareil');node('p','Premier jeu disponible : le morpion à deux, à tour de rôle. Les connexions entre appareils ne sont pas encore intégrées.');button(main,'Jouer au morpion',()=>{board=newBoard();morpion()},'primary');status()}
function morpion(){if(!model.current())return choose();clear('morpion');button(nav,'Retour',games);title('Morpion');node('p',board.winner?'Victoire de '+board.winner:board.draw?'Match nul':'Au tour de '+board.turn);const grid=node('div');grid.className='board';for(let i=0;i<9;i++){const b=button(grid,board.cells[i]||'·',()=>{board=playMove(board,i,board.turn);morpion()});b.setAttribute('aria-label','Case '+(i+1)+(board.cells[i]?' : '+board.cells[i]:' vide'));b.disabled=!!board.cells[i]||!!board.winner||board.draw}button(main,'Nouvelle partie',()=>{board=newBoard();morpion()});status()}
try{model=createFamily({storage:localStorage,...makePinCrypto()});if(!model.hasPin())setup();else{const id=model.remembered();if(id){model.select(id);home()}else choose()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const was=model.authorized()||view==='auth';model.lock();if(was)choose()}});
 window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith('notre-univers:v1:')){model.lock();choose()}});
 setInterval(()=>{if(['settings','home','games','morpion','backup'].includes(view)&&!model.current())choose()},1000);
}catch(e){main.replaceChildren();title('Prototype indisponible');node('p','Un navigateur en contexte sécurisé HTTPS avec stockage local est nécessaire. Aucune donnée ancienne n’a été modifiée.');showError(e)}
