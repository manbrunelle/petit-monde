import {graphicsSession} from './graphics-binding.mjs';
import {mountGraphics} from './family-graphics-ui.mjs';
import {mountVillage,newVillage} from './village.mjs';
import {mountLabs,newLabProgress} from './discovery-labs.mjs';
import {mountLocalAdventure,mountHome,newHome} from './adventures.mjs';
import {mountCoop} from './adventure-coop.mjs';
import {mountCollection,newCollection} from './collection.mjs';
import {mountRex} from './rex-ui.mjs';
import {rexSettings} from './rex.mjs';
import {mountMedia,audioController,VOICE_LABELS} from './media-ui.mjs';
import {mediaStore,selectVoiceWithFallback,addVoiceWithoutReplace,addBookWithoutReplace,ALL_VOICE_KEYS,newId} from './media.mjs';
import {ARCADES,newArcade} from './arcade.mjs';
import {mountArcade} from './arcade-ui.mjs';
import {mountSchool,mountSchoolParents} from './school-ui.mjs';
import {newSchool,unlocked,localDay} from './school.mjs';
import {snapshot,writeData,writeDataMany} from './backup.mjs';
import {newTournament,recordResult,standings,stats,saveTournamentMatch} from './tournaments.mjs';
import {legacyBot,SOLO_RULES} from './solo.mjs';
import {EXTRA} from './extra-games.mjs';
import {mountExtra} from './extra-ui.mjs';
import {mountConnected} from './connected-ui.mjs';
import {GAMES,shuffledDeck} from './games.mjs';
import {createSession,advance,createGameStore} from './game-session.mjs';
import {describeBackup,createBackup,sha256} from './backup.mjs';
import {inspectLegacy,stageLegacy,getStagedLegacy,verifyStagedLegacy,migrationSummary,listStagedVoices,readStagedVoice,listStagedKeepsakes,readStagedKeepsake} from './legacy-stage.mjs';
import {createFamily} from './profiles.mjs';
import {makePinCrypto} from './pin-crypto.mjs';
import {newBoard,playMove} from './core.mjs';
const main=document.querySelector('#main'),nav=document.querySelector('#nav');
let model,view='profiles',generation=0,cleanup=()=>{},screenGraphics=graphicsSession();
const gameStore=createGameStore(localStorage);
function node(tag,text,parent=main){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el}
const shellControlSlots={"Verrouiller":"shell.control.0","Jouer sur plusieurs appareils":"shell.control.1","Tournois et statistiques":"shell.control.2","Suivi pédagogique du grand frère":"shell.control.3","Studio vocal familial":"shell.control.4","📚 Ma boîte à histoires":"shell.control.5","Jouer seul":"shell.control.6","Jouer à deux":"shell.control.7","🤝 Aventure sur deux appareils":"shell.control.8","Sauvegardes et migration":"shell.control.9"};
function button(parent,label,fn,cls){const b=node('button',label,parent);b.type='button';if(shellControlSlots[label])screenGraphics.attach(b,shellControlSlots[label]);if(cls)b.className=cls;b.onclick=()=>{try{fn()}catch(e){showError(e)}};return b}
function showError(e){const status=document.querySelector('#status')||node('p',undefined);status.id='status';status.setAttribute('role','alert');status.textContent=e.message||'Action impossible';}
function status(){const p=node('p','');p.id='status';p.setAttribute('aria-live','polite');return p}
function title(t){const h=node('h1',t);screenGraphics.attach(h,'shell.screen.'+view)}
function clear(next){screenGraphics.close();screenGraphics=graphicsSession();cleanup();cleanup=()=>{};generation++;view=next;main.replaceChildren();nav.replaceChildren();if(model?.hasPin()){button(nav,'Profils',()=>{model.lock();choose()});button(nav,'Verrouiller',()=>{model.lock();choose()})}}
function input(form,id,labelText,secret=false){const l=node('label',labelText,form);l.htmlFor=id;const x=node('input',undefined,form);x.id=id;x.type=secret?'password':'text';x.required=true;x.maxLength=secret?6:40;if(secret){x.inputMode='numeric';x.pattern='[0-9]{6}';x.autocomplete='off'}return x}
function formSubmit(form,label,handler){const b=node('button',label,form);b.type='submit';b.className='primary';form.onsubmit=async e=>{e.preventDefault();b.disabled=true;const g=generation;try{await handler(g)}catch(err){if(g===generation)showError(err)}finally{b.disabled=false}}}
function setup(){clear('setup');title('Configuration par un adulte');node('p','Avant de confier cet appareil à un enfant, choisissez un code parental à six chiffres. Ce verrou local ne remplace pas un compte sécurisé.');const f=node('form');const a=input(f,'pin','Code parental',true),b=input(f,'confirmation','Confirmer le code',true);formSubmit(f,'Créer le verrou',async g=>{await model.setupPin(a.value,b.value);if(g===generation)choose()});status()}
function choose(){clear('profiles');if(!model.hasPin())return setup();title('Qui part à l’aventure ?');node('p','Choisissez votre profil. Les progrès restent séparés.');const grid=node('div');grid.className='grid';for(const p of model.profiles()){const b=button(grid,'',()=>{if(p.role==='adult')auth(p.id);else {model.select(p.id);home()}},'tile');node('span',({older:'🧭',younger:'🌈',adult1:'🔑',adult2:'🔑'})[p.id],b);node('div',p.name,b);if(p.role==='adult')node('small','Code requis',b)}status()}
function auth(id){clear('auth');title('Espace adulte');const f=node('form');const p=input(f,'pin','Code parental à six chiffres',true);formSubmit(f,'Déverrouiller',async g=>{const ok=await model.unlock(p.value);p.value='';if(g!==generation){model.lock();return}if(!ok)throw Error('Code incorrect ou accès temporairement bloqué.');model.select(id);home()});status()}
function home(){const id=model.current();if(!id)return choose();clear('home');const p=model.profiles().find(x=>x.id===id);title('Bonjour '+p.name+' !');const grid=node('div');grid.className='grid';if(p.role==='adult'){button(grid,'Gérer les noms des profils',settings,'tile');button(grid,'Maison et avatars de la famille',villageScreen,'tile');button(grid,'Sauvegardes et migration',backupScreen,'tile');button(grid,'Packs graphiques Notre Univers',graphicsScreen,'tile');button(grid,'Suivi pédagogique du grand frère',schoolParents,'tile');button(grid,'Gérer la boîte à histoires',()=>mediaScreen('manage'),'tile');button(grid,'Studio vocal familial',()=>mediaScreen('studio'),'tile');button(grid,'🦖 Rex · accompagnement adulte',rexScreen,'tile');button(grid,'Sauvegarde des photos et voix',()=>mediaScreen('backup'),'tile');button(grid,'Salle de jeux',games,'tile')}else{node('p','Activités de démonstration terminées : '+model.read().completed);if(id==='younger'){button(grid,'Ouvrir mon univers existant',legacyHome,'tile');button(grid,'Nouvelle activité · aperçu',exercise,'tile')}else button(grid,'🧭 Mon monde · Mission explorateur',schoolHome,'tile');button(grid,'Salle de jeux',games,'tile');button(grid,'📚 Ma boîte à histoires',()=>mediaScreen('stories'),'tile');screenGraphics.attach(button(grid,id==='older'?'🦕 Collections et aventures':'🤝 Aventures avec mon frère',collectionScreen,'tile'),'shell.collection')}status()}
function graphicsScreen(){const id=model.current(),authorized=()=>model.authorized()&&model.current()===id&&['adult1','adult2'].includes(id);if(!authorized())return choose();clear('graphics');button(nav,'Retour',home);title('Packs graphiques');cleanup=mountGraphics(node('div'),{authorized})}
function collectionScreen(){const id=model.current();if(!['older','younger'].includes(id))return choose();clear('collection');button(nav,'Retour',home);title('Aventures en famille');if(id==='older'){button(main,'🏡 Mon village explorateur',explorerHome);button(main,'Construire mon village',villageScreen);button(main,'🔬 Mes ateliers interactifs',labsScreen)}else button(main,'Mon avatar et la maison',villageScreen);button(main,'🤝 Aventure sur deux appareils',coopScreen);button(main,'Aventure à deux sur le même écran',localCoopScreen);const names=Object.fromEntries(model.profiles().map(p=>[p.id,p.name]));cleanup=mountCollection(node('div'),{profile:id,older:names.older,younger:names.younger,load:()=>snapshot(localStorage).collection||newCollection(),save:s=>writeData(localStorage,'collection',s),loadVisits:()=>snapshot(localStorage)['visit-progress']||{},saveVisits:s=>writeData(localStorage,'visit-progress',s),valid:()=>model.current()===id})}
function villageScreen(){const id=model.current();if(!id)return choose();const adult=['adult1','adult2'].includes(id);if(adult&&!model.authorized())return choose();clear('village');button(nav,'Retour',adult?home:collectionScreen);title('Notre maison et village');cleanup=mountVillage(node('div'),{profile:id,adult,names:Object.fromEntries(model.profiles().map(p=>[p.id,p.name])),load:()=>snapshot(localStorage).village||newVillage(),save:s=>writeData(localStorage,'village',s),valid:()=>model.current()===id&&(!adult||model.authorized())})}
function labsScreen(){if(model.current()!=='older')return choose();clear('labs');button(nav,'Retour',collectionScreen);title('Mes ateliers');cleanup=mountLabs(node('div'),{load:()=>snapshot(localStorage)['discovery-labs']||newLabProgress(),save:s=>writeData(localStorage,'discovery-labs',s),valid:()=>model.current()==='older'})}
function explorerHome(){if(model.current()!=='older')return choose();clear('explorer-home');button(nav,'Retour',collectionScreen);title('Mon village');cleanup=mountHome(node('div'),{load:()=>snapshot(localStorage)['explorer-home']||newHome(),save:s=>writeData(localStorage,'explorer-home',s),collection:()=>snapshot(localStorage).collection||newCollection(),valid:()=>model.current()==='older'})}
function localCoopScreen(){const id=model.current();if(!['older','younger'].includes(id))return choose();clear('coop');button(nav,'Retour',collectionScreen);title('Aventure sur le même écran');cleanup=mountLocalAdventure(node('div'),{load:()=>snapshot(localStorage).collection||newCollection(),checkpoint:()=>snapshot(localStorage)['local-coop-checkpoint']||null,commit:(collection,state)=>writeDataMany(localStorage,{collection,'local-coop-checkpoint':state}),valid:()=>model.current()===id,names:Object.fromEntries(model.profiles().map(p=>[p.id,p.name]))})}
function coopScreen(){const id=model.current();if(!['older','younger'].includes(id))return choose();clear('coop');button(nav,'Retour',collectionScreen);title('Aventure sur deux appareils');cleanup=mountCoop(node('div'),{profile:id,load:()=>snapshot(localStorage).collection||newCollection(),save:s=>writeData(localStorage,'collection',s),authorize:pairAuthorization(id),loadCheckpoint:()=>snapshot(localStorage)['coop-checkpoint']||null,saveCheckpoint:s=>writeData(localStorage,'coop-checkpoint',s),commitHost:(collection,state)=>writeDataMany(localStorage,{collection,'coop-checkpoint':state}),valid:()=>model.current()===id})}
function rexScreen(){const id=model.current(),authorized=()=>model.authorized()&&model.current()===id&&['adult1','adult2'].includes(id);if(!authorized())return choose();clear('rex');button(nav,'Retour',home);title('Rex · espace supervisé');const key='notre-univers:v1:rex-local-consent';const enabled=()=>{try{return rexSettings(JSON.parse(localStorage.getItem(key)||'{"enabled":false}')).enabled}catch{return false}};const out=node('p','Rex est un assistant local à réponses préparées, pas un service IA connecté. Restez avec votre enfant. Aucun historique de questions.');button(main,enabled()?'Désactiver Rex':'Autoriser Rex sur cet appareil',()=>{if(!authorized())return;localStorage.setItem(key,JSON.stringify({enabled:!enabled()}));rexScreen()});if(enabled())cleanup=mountRex(node('div'),{authorized,enabled})}
function mediaScreen(mode){const id=model.current(),parent=()=>model.authorized()&&['adult1','adult2'].includes(model.current());if(!id||mode!=='stories'&&!parent()||mode==='stories'&&!['older','younger'].includes(id))return choose();clear('media');button(nav,'Retour',home);title(mode==='stories'?'Boîte à histoires':'Médias familiaux');cleanup=mountMedia(node('div'),{profile:id,mode,authorized:parent,valid:()=>model.current()===id,loadBookmarks:()=>snapshot(localStorage)['reading-bookmarks']||{},saveBookmarks:s=>writeData(localStorage,'reading-bookmarks',s),names:Object.fromEntries(model.profiles().map(p=>[p.id,p.name]))})}
function schoolLoad(){return snapshot(localStorage)['school:older']||newSchool()}
function schoolSave(s){writeData(localStorage,'school:older',s)}
function schoolHome(){if(model.current()!=='older')return choose();clear('school');button(nav,'Retour',home);title('Mission explorateur');const player=audioController(),g=generation;let disposed=false,cueEpoch=0;const cue=async(person,key)=>{const epoch=++cueEpoch;const db=await mediaStore();try{const a=selectVoiceWithFallback(await db.load(),person,key);if(!a)return false;if(!disposed&&epoch===cueEpoch&&g===generation&&model.current()==='older'){player.play(a);return true}return false}finally{db.close()}};const stop=mountSchool(node('div'),{load:schoolLoad,save:schoolSave,onGames:games,valid:()=>model.current()==='older',cue,stopCue:()=>{cueEpoch++;player.stop()},parentNames:Object.fromEntries(model.profiles().filter(p=>p.role==='adult').map(p=>[p.id,p.name]))});cleanup=()=>{disposed=true;player.close();stop()}}
function schoolParents(){const authorized=()=>model.authorized()&&['adult1','adult2'].includes(model.current());if(!authorized())return choose();clear('school-parents');button(nav,'Retour',home);title('Espace parents · école');cleanup=mountSchoolParents(node('div'),{load:schoolLoad,save:schoolSave,authorized})}
function settings(){if(!model.authorized()||!['adult1','adult2'].includes(model.current()))return choose();clear('settings');button(nav,'Retour',home);title('Personnaliser les profils');for(const p of model.profiles()){const f=node('form');const x=input(f,'name-'+p.id,p.name);x.value=p.name;formSubmit(f,'Enregistrer',async()=>{model.rename(p.id,x.value);settings()})}status()}
function backupScreen(){
 if(!model.authorized()||!['adult1','adult2'].includes(model.current()))return choose();
 clear('backup');button(nav,'Retour',home);title('Sauvegardes et migration');
 node('p','Fermez les autres onglets. Les fichiers contiennent des données privées : conservez-les hors du dépôt public. La sauvegarde familiale ne contient pas le code parental.');
 const backup=createBackup(localStorage,sha256),owner=model.current(),screen=generation,authorize=()=>generation===screen&&model.authorized()&&model.current()===owner,out=status();
 function download(data,name){if(!authorize())throw Error('Accès parent verrouillé');const blob=data instanceof Blob?data:new Blob([data],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 let busy=false;
 function action(label,fn){return button(main,label,()=>{if(busy)return;busy=true;const g=generation;Promise.resolve().then(()=>{if(!authorize())throw Error('Accès parent verrouillé');return fn()}).catch(e=>{if(g===generation)out.textContent=e.message}).finally(()=>{busy=false})})}
 action('Exporter les profils et les parties',async()=>download(await backup.pack(),'notre-univers.json'));
 const family=node('input');family.type='file';family.accept='.json';family.setAttribute('aria-label','Sauvegarde familiale');
 async function familyText(){const file=family.files[0];if(!file||file.size>2000000)throw Error('Choisissez une sauvegarde familiale valide');return file.text()}
 action('Vérifier la sauvegarde familiale',async()=>{const data=await backup.inspect(await familyText()),r=describeBackup(data,snapshot(localStorage));if(authorize())out.textContent='Sauvegarde vérifiée : '+r.profiles+' profils nommés, '+r.games+' parties, '+r.skills+' compétences, '+r.bookmarks+' marque-pages ; '+r.changed+' rubriques différentes.'});
 action('Restaurer les profils et les parties',async()=>{const text=await familyText(),data=await backup.inspect(text),r=describeBackup(data,snapshot(localStorage));if(!authorize()||!confirm('Restaurer cette archive ? '+r.changed+' rubriques différentes, '+r.absent.length+' rubriques absentes de l’archive seront conservées lorsqu’elles existent sur cet appareil. Une copie de secours sera conservée.'))return;await backup.restore(text,authorize);model.lock();choose()});
 action('Exporter la copie de secours',async()=>{const a=backup.rescue();if(a===null)throw Error('Aucune copie de secours');download(a,'notre-univers-secours.json')});
 action('Récupérer la copie de secours',async()=>{if(!confirm('Revenir aux données précédentes ?'))return;await backup.recover(authorize);model.lock();choose()});
 action('Libérer la copie de secours',async()=>{if(confirm('Avez-vous vérifié votre copie téléchargée ?'))backup.release(authorize)});
 screenGraphics.attach(node('h2','Importer une copie de Giulia'),'shell.parent');node('p','Cette étape conserve le fichier original vérifié. Elle ne modifie ni ne remplace les données de Giulia. Les voix, dessins et comptines compatibles peuvent être copiés individuellement dans les espaces familiaux.');
 const legacy=node('input');legacy.type='file';legacy.accept='.giulia';legacy.setAttribute('aria-label','Sauvegarde Giulia');
 const file=()=>{if(!legacy.files[0])throw Error('Choisissez une sauvegarde .giulia');return legacy.files[0]};
 const progress=t=>{if(authorize()){out.textContent=t;screenGraphics.attach(out,'shell.loading')}};
 const report=r=>{if(authorize()){const a=migrationSummary(r);out.textContent=r.packs.length+' packs · '+r.rows+' enregistrements · '+r.blobs+' médias vérifiés. Inventaire : '+a.categories.creations+' créations, '+a.categories.media+' entrées voix/musique, '+a.categories.graphics+' entrées graphiques, '+a.categories.other+' autres. Aucun transfert effectué.'}};
 action('Vérifier la sauvegarde Giulia',async()=>report(await inspectLegacy(file(),progress)));
 action('Exporter le rapport de préparation à la migration',async()=>{const r=await inspectLegacy(file(),progress);download(JSON.stringify({format:'notre-univers-migration-inventory',schema:1,...r,summary:migrationSummary(r),applied:false},null,2),'giulia-inventaire.json')});
 action('Conserver la copie originale',async()=>{if(confirm('Conserver une copie privée sans modifier Giulia ?'))report(await stageLegacy(file(),authorize,progress))});
 action('Revérifier la copie originale conservée',async()=>report(await verifyStagedLegacy(authorize,progress)));
 action('Exporter la copie originale',async()=>{await verifyStagedLegacy(authorize,progress);const r=await getStagedLegacy(authorize);if(!r)throw Error('Aucune copie importée');download(r.file,'giulia-original.giulia')});
 node('h2','Réutiliser une voix historique');node('p','Copie manuelle depuis l’archive vérifiée. Le parent choisit la personne et la consigne correspondant réellement à l’enregistrement. Aucun remplacement d’une voix existante.');
 const source=node('select');source.setAttribute('aria-label','Enregistrement historique');source.disabled=true;
 const person=node('select');person.setAttribute('aria-label','Voix du parent');for(const p of model.profiles().filter(p=>p.role==='adult')){const o=node('option',p.name,person);o.value=p.id}
 const key=node('select');key.setAttribute('aria-label','Consigne familiale de destination');for(const k of ALL_VOICE_KEYS){const o=node('option',VOICE_LABELS[k],key);o.value=k}
 const player=audioController();cleanup=()=>player.close();
 action('Lister les voix de la copie originale',async()=>{const rows=await listStagedVoices(authorize,progress);if(!authorize())return;source.replaceChildren();for(const v of rows){const o=node('option',v.group+' · '+v.text+(v.supported?'':' (format incompatible)'),source);o.value=v.id;o.disabled=!v.supported}source.disabled=!rows.some(v=>v.supported);if(!source.disabled)source.value=rows.find(v=>v.supported).id;out.textContent=rows.filter(v=>v.supported).length+' / '+rows.length+' voix compatibles.'});
 action('Écouter la voix historique',async()=>{if(source.disabled||!source.value)throw Error('Choisissez une voix compatible');const blob=await readStagedVoice(source.value,authorize,progress);if(authorize())player.play(blob,()=>{},()=>{if(authorize())out.textContent='Lecture impossible sur cet appareil.'})});
 action('Copier vers le studio vocal',async()=>{if(source.disabled||!source.value)throw Error('Choisissez une voix compatible');const id=source.value,owner=person.value,destination=key.value;if(!confirm('Copier cet enregistrement dans la consigne choisie ? La source restera intacte.'))return;const audio=await readStagedVoice(id,authorize,progress);if(!authorize())throw Error('Accès parent verrouillé');const db=await mediaStore();try{await db.update(s=>addVoiceWithoutReplace(s,{person:owner,key:destination,audio}),authorize);if(authorize())out.textContent='Voix copiée dans le studio familial. Archive originale intacte.'}finally{db.close()}});
 node('h2','Retrouver les souvenirs de Giulia');node('p','Les dessins, comptines et créations compatibles peuvent rejoindre sa boîte à histoires. Les créations structurées sont restituées en PNG à partir de leurs modèles historiques et ressources présentes dans l’archive. Les originaux restent intacts ; aucun modèle manquant n’est remplacé. Les créations compatibles sont aussi copiées sous forme rééditable si leurs ressources tiennent dans la limite de taille. Les anciennes copies PNG peuvent être enrichies par une nouvelle copie indépendante.');
 const memory=node('select');memory.setAttribute('aria-label','Souvenir historique');memory.disabled=true;let entries=[];
 action('Lister les créations et comptines',async()=>{entries=await listStagedKeepsakes(authorize,progress);if(!authorize())return;memory.replaceChildren();for(const [i,v] of entries.entries()){const o=node('option',v.title+' · '+v.source+(v.profileArchive?' (vérifier le profil historique)':'')+(v.supported?'':' (conservé dans l’archive)'),memory);o.value=String(i);o.disabled=!v.supported}memory.disabled=!entries.some(v=>v.supported);if(!memory.disabled)memory.value=String(entries.findIndex(v=>v.supported));out.textContent=entries.filter(v=>v.supported).length+' / '+entries.length+' souvenirs compatibles.'});
 action('Copier le souvenir vers Giulia',async()=>{const v=entries[Number(memory.value)];if(memory.disabled||!v?.supported)throw Error('Choisissez un souvenir compatible');if(!confirm('Copier ce souvenir depuis '+v.source+' dans le profil enfant de Giulia ? '+(v.profileArchive?'Vérifie qu’il appartient bien à Giulia. ':'')+'L’original restera intact.'))return;const b=await readStagedKeepsake(v.db,v.key,authorize,progress);if(!authorize())throw Error('Accès parent verrouillé');const db=await mediaStore();try{await db.update(s=>addBookWithoutReplace(s,b),authorize);if(authorize())out.textContent='Souvenir copié dans la boîte à histoires de Giulia.'}finally{db.close()}});
 action('Créer une version rééditable indépendante',async()=>{const v=entries[Number(memory.value)];if(memory.disabled||!v?.supported||v.kind!=='structured')throw Error('Choisissez une création structurée compatible');if(!confirm('Conserver aussi une nouvelle version rééditable depuis '+v.source+' ? '+(v.profileArchive?'Vérifie qu’il appartient bien à Giulia. ':'')+'Le souvenir déjà copié ne sera pas remplacé.'))return;const b=await readStagedKeepsake(v.db,v.key,authorize,progress);if(!b.creation)throw Error('Ressources indisponibles ou trop volumineuses : la copie PNG reste possible');if(!authorize())return;const db=await mediaStore();try{await db.update(s=>addBookWithoutReplace(s,{...b,id:newId(),title:('Version rééditable · '+b.title).slice(0,120)}),authorize);if(authorize())out.textContent='Version indépendante enregistrée.'}finally{db.close()}});



}
function exercise(){const id=model.current();if(!['older','younger'].includes(id))return choose();clear('exercise');button(nav,'Retour',home);title('Première activité de démonstration');node('p',id==='older'?'Combien font 2 + 1 ?':'Combien vois-tu de poissons ? 🐟🐟');const row=node('div');row.className='row';const correct=id==='older'?3:2;let done=false;const out=status();for(const n of [1,2,3])button(row,String(n),()=>{if(done)return;if(n!==correct){out.textContent='Essaie encore !';return}model.complete();done=true;out.textContent='Bravo ! Activité enregistrée.';for(const b of row.querySelectorAll('button'))b.disabled=true})}
function legacyHome(){
 if(model.current()!=='younger')return choose();
 clear('legacy');button(nav,'Retour',home);title('Mon petit monde');
 screenGraphics.attach(node('p','Accès local à Giulia'),'shell.offline');node('p','Accès à l’application historique conservée intégralement. Elle conserve ses propres profils et réglages; pour revenir ici, utilise le bouton retour du navigateur. Sur un autre site, les données historiques ne sont pas automatiquement accessibles.');
 const a=node('a','Ouvrir le Petit Monde');a.href='../index.html';a.className='legacy-link';status();
}
const labels={morpion:'Morpion',connect4:'Puissance 4',memory:'Memory',air:'Air palet',...Object.fromEntries(Object.entries(EXTRA).map(([k,v])=>[k,v.label]))};
const icons=['🦖','🚒','🐶','🚜','🐬','🚂','🦋','🚀','🐢','🐠','🦕','🐘','🚁','🚗','🐱','⭐'];
function games(){
 if(!model.current())return choose();if(model.current()==='older'&&!unlocked(schoolLoad(),localDay()))return schoolHome();clear('games');button(nav,'Retour',home);title('Salle de jeux familiale');node('p','Choisis un jeu sur cet écran ou crée un salon privé entre appareils.');
 button(main,'Jouer sur plusieurs appareils',connectedGames,'primary');button(main,'Tournois et statistiques',tournamentsScreen);button(main,'Arcades en temps réel',arcadeScreen);
 const search=node('input');search.placeholder='Rechercher un jeu';search.setAttribute('aria-label','Rechercher un jeu');const savedOnly=node('button','Afficher les parties enregistrées');savedOnly.type='button';savedOnly.setAttribute('aria-pressed','false');let only=false;const grid=node('div');grid.className='grid';const id=model.current();const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const filter=()=>{for(const t of grid.children)t.hidden=(only&&t.dataset.saved!=='true')||!norm(t.dataset.label).includes(norm(search.value))};search.oninput=filter;savedOnly.onclick=()=>{only=!only;savedOnly.setAttribute('aria-pressed',String(only));filter()};
 for(const game of GAMES){const tile=node('section',undefined,grid);tile.className='game-tile';tile.dataset.label=labels[game];const heading=node('h2',labels[game],tile);screenGraphics.attach(heading,'games.card.'+game);
  let saved=null;try{saved=gameStore.load(id,game)}catch(e){node('p','Sauvegarde illisible, conservée.',tile)}
  tile.dataset.saved=String(!!saved);if(saved)button(tile,'Reprendre',()=>playSession(saved),'primary');
  if(!Object.hasOwn(EXTRA,game))button(tile,'Jouer seul',()=>{if(saved&&!confirm('Remplacer la partie enregistrée ?'))return;playSession(createSession(game,{solo:true,junior:id==='younger',...(game==='memory'?{deck:shuffledDeck(id==='younger'?3:6),players:2}:{})}))});
  button(tile,'Nouvelle partie',()=>{if((saved||localStorage.getItem('notre-univers:games:v1:'+id+':'+game))&&!confirm('Remplacer la partie enregistrée ?'))return;if(Object.hasOwn(EXTRA,game))extraSetup(game);else if(game==='memory')memorySetup();else playSession(createSession(game))});
 }
 status();
}
function arcadeScreen(){
 const owner=model.current();if(!owner)return choose();clear('arcade-menu');button(nav,'Retour',games);title('Arcades en temps réel');node('p','Deux joueurs sur un même écran ou contre l’ordinateur. La connexion entre appareils reste à développer pour ces variantes.');
 for(const game of ARCADES){const box=node('section');box.className='game-tile';node('h2',labels[game],box);const key=owner+':'+game,old=snapshot(localStorage).arcades?.[key];const launch=initial=>{clear('arcade');button(nav,'Retour',arcadeScreen);title(labels[game]);cleanup=mountArcade(node('div'),{initial,valid:()=>model.current()===owner,save:s=>writeData(localStorage,'arcades',{...(snapshot(localStorage).arcades||{}),[key]:s})})};if(old)button(box,'Reprendre',()=>launch(old));for(const solo of [false,true])button(box,solo?'Jouer seul':'Jouer à deux',()=>{if(!old||confirm('Remplacer la partie arcade ?'))launch(newArcade(game,solo,owner==='younger'))})}
}
function tournamentsScreen(){
 if(!model.current())return choose();clear('tournaments');button(nav,'Retour',games);title('Tournois familiaux');
 const names=Object.fromEntries(model.profiles().map(p=>[p.id,p.name])),data=snapshot(localStorage).tournaments||[];
 node('p','Tournois à deux, trois ou quatre. Lance une rencontre pour calculer son résultat automatiquement, ou saisis un résultat manuel. Aucun classement scolaire.');
 const game=node('select');game.setAttribute('aria-label','Jeu du tournoi');for(const g of GAMES){const o=node('option',labels[g],game);o.value=g}
 const chosen=[];for(const [id,name] of Object.entries(names)){const l=node('label'),x=node('input',undefined,l);x.type='checkbox';x.style.width='auto';x.checked=true;node('span',name,l);chosen.push([id,x])}
 button(main,'Créer un tournoi',()=>{if(data.length>=100)throw Error('Limite de tournois atteinte');writeData(localStorage,'tournaments',[...data,newTournament(chosen.filter(([,x])=>x.checked).map(([id])=>id),game.value)]);tournamentsScreen()},'primary');
 for(let i=data.length-1;i>=0;i--){const t=data[i],section=node('section');section.className='game-tile';node('h2',labels[t.game],section);for(const r of standings(t))node('p',names[r.id]+' · '+r.points+' pts · '+r.wins+' V / '+r.draws+' N / '+r.losses+' D',section);
  t.matches.forEach((m,j)=>{const l=node('label',names[m.a]+' — '+names[m.b],section),sel=node('select',undefined,l);for(const [v,k] of [['','À jouer'],[m.a,names[m.a]+' gagne'],[m.b,names[m.b]+' gagne'],['draw','Match nul']]){const o=node('option',k,sel);o.value=v}sel.value=m.result||'';sel.disabled=!!m.session;if(m.result===null)button(section,m.session?'Reprendre la rencontre':'Jouer '+names[m.a]+' / '+names[m.b],()=>{const current=(snapshot(localStorage).tournaments||[])[i],match=current?.matches[j];if(!match||match.result!==null)throw Error('Rencontre indisponible');const initial=match.session||createSession(current.game,current.game==='memory'?{deck:shuffledDeck(6),players:2}:Object.hasOwn(EXTRA,current.game)?{players:2,seed:crypto.getRandomValues(new Uint32Array(1))[0],...(current.game==='bowling'?{rulesVersion:2}:{})}:{});playSession(initial,{index:i,match:j,a:match.a,b:match.b,game:current.game})});sel.onchange=()=>{try{const current=snapshot(localStorage).tournaments||[],next=current.slice();next[i]=recordResult(current[i],j,sel.value||null);writeData(localStorage,'tournaments',next);tournamentsScreen()}catch(e){showError(e)}}});
 }
 node('h2','Statistiques des tournois');for(const r of stats(data))node('p',names[r.id]+' · '+r.played+' parties · '+r.wins+' victoires · '+r.draws+' nuls');status();
}
function pairAuthorization(owner){return async()=>{
  if(model.current()!==owner)return false;
  if(['adult1','adult2'].includes(owner))return model.authorized();
  const g=generation;
  return new Promise(resolve=>{
   const d=document.createElement('dialog'),f=document.createElement('form');d.append(f);document.body.append(d);
   const p=node('p','Un adulte doit autoriser ce jumelage.',f),x=input(f,'pair-pin','Code parental',true);
   let done=false;const finish=v=>{if(done)return;done=true;d.close();d.remove();resolve(v)};
   const b=node('button','Autoriser',f);b.type='submit';button(f,'Annuler',()=>finish(false));d.oncancel=e=>{e.preventDefault();finish(false)};
   f.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{const ok=await model.unlock(x.value);x.value='';model.lock();if(g!==generation||model.current()!==owner||!ok){p.textContent='Code incorrect ou accès temporairement bloqué.';if(g!==generation)finish(false);return}finish(true)}catch(err){p.textContent=err.message}finally{b.disabled=false}};
   d.showModal();
  });
 };}
function connectedGames(){
 const owner=model.current();if(!owner)return choose();clear('connected');button(nav,'Retour',games);title('Jouer sur plusieurs appareils');
 const root=node('div');const authorize=pairAuthorization(owner);
 cleanup=mountConnected(root,{owner,store:gameStore,authorize});status();
}
function extraSetup(game){
 const owner=model.current();if(!owner)return choose();clear('extra-setup');button(nav,'Retour',games);title(labels[game]);
 node('p',EXTRA[game].rule);
 const select=node('select');select.setAttribute('aria-label','Variante');for(const [v,t] of [['classic','Classique'],['junior','Junior · simplifiée']]){const o=node('option',t,select);o.value=v}select.value=owner==='younger'?'junior':'classic';
 const players=node('select');players.setAttribute('aria-label','Nombre de joueurs');for(let i=2;i<=EXTRA[game].max;i++){const o=node('option',i+' joueurs',players);o.value=i}
 const start=solo=>playSession(createSession(game,{players:solo?2:Number(players.value),variant:select.value,solo,...(game==='bowling'&&select.value==='classic'?{rulesVersion:2}:{}),seed:crypto.getRandomValues(new Uint32Array(1))[0]}));
 button(main,'Jouer ensemble',()=>start(false),'primary');button(main,'Jouer contre l’ordinateur',()=>start(true));status();
}
function memorySetup(){clear('memory-setup');button(nav,'Retour',games);title('Combien de joueurs ?');for(const n of [2,3,4])button(main,n+' joueurs',()=>playSession(createSession('memory',{deck:shuffledDeck(6),players:n})));status()}
function playSession(initial,tournament=null){
 const owner=model.current();if(!owner)return choose();let session=initial;
 const back=tournament?tournamentsScreen:games;const save=s=>{if(!tournament)return gameStore.save(owner,s);const all=snapshot(localStorage).tournaments||[],t=all[tournament.index],m=t?.matches[tournament.match];if(!m||m.a!==tournament.a||m.b!==tournament.b||t.game!==tournament.game)throw Error('Rencontre modifiée');all[tournament.index]=saveTournamentMatch(t,tournament.match,s);writeData(localStorage,'tournaments',all)};
 if(Object.hasOwn(EXTRA,initial.game)){clear('play');button(nav,'Retour',back);title(labels[initial.game]);const root=node('div');cleanup=mountExtra(root,{initial,save,ownerValid:()=>model.current()===owner});return}
 clear('play');button(nav,'Retour',back);title(labels[session.game]);if(tournament)node('p','Rencontre familiale : joueur 1 / joueur 2');
 const out=status(),area=node('div');node('p',SOLO_RULES[session.game]||'');let botTimer;const persist=(next=session)=>{try{save(next);if(out.textContent.startsWith('Sauvegarde impossible'))out.textContent='';return true}catch(e){out.textContent='Sauvegarde impossible : '+e.message;return false}};
 function act(action){if(model.current()!==owner)return;const next=advance(session,action);if(next===session)return;if(!persist(next)){clearTimeout(botTimer);return}session=next;render()}
 function render(){
  clearTimeout(botTimer);const s=session.state;area.replaceChildren();let msg='';
  const bot=session.options.solo&&s.turn===(session.game==='morpion'?'O':session.game==='connect4'?2:1)&&!s.finished&&!s.winner&&!s.draw;
  if(bot){out.textContent='L’ordinateur réfléchit…';botTimer=setTimeout(()=>{if(model.current()===owner){const a=legacyBot(session.game,s,session.actions,session.options.junior);if(a)act(a)}},500);return}
  if(session.game==='morpion'){msg=s.winner?'Victoire de '+s.winner:s.draw?'Match nul':'Au tour de '+s.turn;const grid=node('div',undefined,area);grid.className='board';screenGraphics.attach(node('p','Morpion',area),'games.board.morpion');for(let i=0;i<9;i++){const b=button(grid,s.cells[i]||'·',()=>act({type:'move',index:i,player:s.turn}));b.disabled=!!s.cells[i]||!!s.winner||s.draw;b.setAttribute('aria-label','Case '+(i+1)+', '+(s.cells[i]||'vide'))}}
  else if(session.game==='connect4'){msg=s.winner?'Victoire du joueur '+s.winner:s.draw?'Match nul':'Au tour du joueur '+s.turn;const grid=node('div',undefined,area);grid.className='connect-grid';for(let c=0;c<7;c++){const b=button(grid,'↓',()=>act({type:'drop',col:c,player:s.turn}));b.disabled=!!s.winner||s.draw||s.cells[c]!==null;b.setAttribute('aria-label','Jouer colonne '+(c+1))}for(const cell of s.cells){const el=node('div',cell===1?'●':cell===2?'◆':'·',grid);el.className='disc p'+(cell||0)}}
  else if(session.game==='memory'){msg=s.finished?'Partie terminée':'Au tour du joueur '+(s.turn+1);node('p',s.scores.map((n,i)=>'J'+(i+1)+' : '+n).join(' · '),area);const grid=node('div',undefined,area);grid.className='memory-grid';for(let i=0;i<s.deck.length;i++){const seen=s.open.includes(i)||s.matched.includes(i);const b=button(grid,seen?icons[s.deck[i]]:'?',()=>act({type:'flip',index:i,player:s.turn}));b.disabled=seen||s.open.length===2||s.finished;b.setAttribute('aria-label',seen?icons[s.deck[i]]:'Carte '+(i+1));screenGraphics.attach(b,seen?'games.memory.face':'games.memory.back')}if(s.open.length===2)button(area,'Passer au joueur suivant',()=>act({type:'close',player:s.turn}),'primary')}
  if(out.textContent.startsWith('Sauvegarde impossible'))return;out.textContent=msg;
 }
 if(session.game!=='air'){button(nav,'Réessayer la sauvegarde',()=>{if(model.current()===owner&&persist())render()});cleanup=()=>clearTimeout(botTimer);persist();render();return}
 const canvas=node('canvas',undefined,area);canvas.width=600;canvas.height=360;canvas.className='air-field';canvas.setAttribute('aria-label','Terrain de air palet');const ctx=canvas.getContext('2d');
 let running=false,frame=0,last=0,acc=0,lastSave=0;const pointers=new Map();
 function draw(){const s=session.state;ctx.fillStyle='#e2f1e9';ctx.fillRect(0,0,600,360);ctx.strokeStyle='#417d79';ctx.lineWidth=3;ctx.strokeRect(2,2,596,356);ctx.beginPath();ctx.moveTo(300,0);ctx.lineTo(300,360);ctx.stroke();ctx.beginPath();ctx.arc(300,180,48,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#264b4d';ctx.fillRect(0,125,8,110);ctx.fillRect(592,125,8,110);
  s.paddles.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,20,0,Math.PI*2);ctx.fillStyle=i?'#b84f41':'#286eaa';ctx.fill()});ctx.beginPath();ctx.arc(s.puck.x,s.puck.y,10,0,Math.PI*2);ctx.fillStyle='#1b2527';ctx.fill();
  if(!out.textContent.startsWith('Sauvegarde impossible'))out.textContent=s.finished?'Victoire du joueur '+(s.scores[0]===5?1:2):s.scores.join(' – ')+(running?'':' · En pause');
 }
 const control=button(area,'Démarrer',()=>{if(running)pause();else start()},'primary');
 function halt(){running=false;cancelAnimationFrame(frame);pointers.clear();control.textContent='Reprendre'}
 function pause(){halt();if(model.current()===owner&&!persist())control.textContent='Réessayer la sauvegarde';draw()}
 function start(){if(model.current()!==owner)return;if(!persist()){control.textContent='Réessayer la sauvegarde';return}if(session.state.finished){control.textContent='Partie terminée';return}running=true;last=0;acc=0;lastSave=performance.now();control.textContent='Pause';frame=requestAnimationFrame(loop)}
 function loop(t){if(!running)return;if(model.current()!==owner){halt();return}if(last)acc+=Math.min(100,t-last);last=t;while(acc>=1000/60){if(session.options.solo)session=advance(session,legacyBot('air',session.state,[],session.options.junior));session=advance(session,{type:'tick'});acc-=1000/60}draw();if(t-lastSave>=1000){if(!persist()){halt();control.textContent='Réessayer la sauvegarde';return}lastSave=t}if(session.state.finished){pause();return}frame=requestAnimationFrame(loop)}
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*360/r.height]}
 function move(e){if(!running||!pointers.has(e.pointerId))return;const [x,y]=point(e);session=advance(session,{type:'paddle',player:pointers.get(e.pointerId),x:Math.max(0,Math.min(600,x)),y:Math.max(0,Math.min(360,y))});draw()}
 canvas.onpointerdown=e=>{if(!running)return;const [x]=point(e);const player=x<300?0:1;if(session.options.solo&&player===1)return;if([...pointers.values()].includes(player))return;pointers.set(e.pointerId,player);canvas.setPointerCapture(e.pointerId);move(e)};
 canvas.onpointermove=move;canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
 const hide=()=>{if(document.hidden&&running)pause()};document.addEventListener('visibilitychange',hide);
 cleanup=()=>{if(model.current()===owner){if(running)pause();else persist()}else halt();document.removeEventListener('visibilitychange',hide);cancelAnimationFrame(frame)};
 node('p','Chaque joueur déplace son palet sur sa moitié. Premier à 5. Pause et sauvegarde automatiques en quittant le jeu.',area);persist();draw();
}
try{model=createFamily({storage:localStorage,...makePinCrypto()});if(!model.hasPin())setup();else{const id=model.remembered();if(id){model.select(id);home()}else choose()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const was=model.authorized()||view==='auth';model.lock();if(was)choose()}});
 window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith('notre-univers:v1:')){model.lock();choose()}});
 setInterval(()=>{if(['settings','home','games','play','memory-setup','extra-setup','tournaments','legacy','backup','connected','school','school-parents','arcade-menu','arcade','media','collection','rex','explorer-home','coop','village','labs','graphics'].includes(view)&&!model.current())choose()},1000);
}catch(e){main.replaceChildren();title('Prototype indisponible');node('p','Un navigateur en contexte sécurisé HTTPS avec stockage local est nécessaire. Aucune donnée ancienne n’a été modifiée.');showError(e)}

// Scope limited to /family/; never replace the historical worker.
if('serviceWorker'in navigator){const url=new URL('./sw.js',import.meta.url),scope=new URL('./',import.meta.url);navigator.serviceWorker.register(url,{scope:scope.href,updateViaCache:'none'}).catch(e=>console.warn('Cache familial indisponible',e))}
