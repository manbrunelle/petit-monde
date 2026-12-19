// Candidate preparation: this register never changes family saves or authorizes release.
export const CANDIDATE='1.0.0-rc-prep.20';
export const DEVICE_CHECKS=Object.freeze([
 ['profiles','Quatre profils, verrou parental et séparation des progrès'],
 ['graphics','13 packs V3 réels : 649 illustrations, 686 associations'],
 ['avatars','Avatars et aperçus des tenues ; visage et commandes lisibles'],
 ['animation','41 animations dans leurs activités, mouvement réduit'],
 ['school','Arthur : séance CP, aides, adaptation et reprise'],
 ['rex','Rex : leçons locales, voix et renvoi vers un adulte'],
 ['junior','Giulia : accès historique, activités et créations intactes'],
 ['house','Maison, mobilier entre pièces, routines et village'],
 ['games','Jeux solo et duo, sauvegarde et reprise'],
 ['coop','Deux appareils physiques, réseau local sans Internet, coupure et reprise'],
 ['stories','Histoires, voix, favoris, minuteur et marque-pages séparés'],
 ['offline','Portrait, paysage, mode avion et relance'],
 ['recovery','Dossier de récupération vérifié et simulation sans écriture'],
 ['legacy','Copie Giulia vérifiée, originaux inchangés']
]);
export function candidateReport(device,results,authorized){
 if(!authorized)throw Error('Accès parent requis');
 if(!['phone','tablet','two-devices'].includes(device)||!results||typeof results!=='object'||Array.isArray(results)||Object.keys(results).some(k=>!DEVICE_CHECKS.some(([id])=>id===k)))throw Error('Recette invalide');
 const checks=DEVICE_CHECKS.map(([id,label])=>{const state=results[id]??'pending';if(!['pending','pass','fail'].includes(state))throw Error('Résultat invalide');return {id,label,state}});
 return {format:'notre-univers-device-validation',schema:1,candidate:CANDIDATE,device,checks,passed:checks.filter(x=>x.state==='pass').length,failed:checks.filter(x=>x.state==='fail').length,pending:checks.filter(x=>x.state==='pending').length,allMarked:checks.every(x=>x.state==='pass'),publicationAuthorized:false};
}
// Reports are untrusted local evidence, never automatic approval.
export function readCandidateReport(text,authorized){
 if(!authorized)throw Error('Accès parent requis');
 if(typeof text!=='string'||text.length>64000)throw Error('Rapport invalide');
 const r=JSON.parse(text);
 if(r?.format!=='notre-univers-device-validation'||r.schema!==1||r.candidate!==CANDIDATE||r.publicationAuthorized!==false||!Array.isArray(r.checks)||r.checks.length!==DEVICE_CHECKS.length)throw Error('Rapport incompatible avec cette candidate');
 const results=Object.create(null);
 for(const row of r.checks){if(!row||!DEVICE_CHECKS.some(([id])=>id===row.id)||Object.hasOwn(results,row.id)||!['pending','pass','fail'].includes(row.state))throw Error('Contrôle invalide ou dupliqué');results[row.id]=row.state}
 return candidateReport(r.device,results,true);
}
export function consolidateCandidate(reports,authorized){
 if(!authorized||!Array.isArray(reports)||reports.length>3)throw Error('Recette invalide');
 const devices=['phone','tablet','two-devices'],seen=new Map();
 for(const text of reports){const r=readCandidateReport(text,true);if(seen.has(r.device))throw Error('Deux rapports pour le même type d’appareil');seen.set(r.device,r)}
 return {format:'notre-univers-device-summary',schema:1,candidate:CANDIDATE,devices:devices.map(id=>({id,report:seen.get(id)||null})),missing:devices.filter(id=>!seen.has(id)),failed:[...seen.values()].reduce((s,r)=>s+r.failed,0),pending:devices.reduce((s,id)=>s+(seen.get(id)?.pending??DEVICE_CHECKS.length),0),allMarked:devices.every(id=>seen.get(id)?.allMarked===true),publicationAuthorized:false};
}

// Read-only storage diagnostic: quota is an estimate, never a promise of durable storage.
export const GRAPHICS_V3_BYTES=83001728;
export const GRAPHICS_HEADROOM=256*1024*1024;
export function storagePreflight({secure=false,controlled=false,estimate=null,persisted=null}={}){
 const valid=estimate&&Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)&&estimate.quota>=0&&estimate.usage>=0;
 const available=valid?Math.max(0,Math.floor(estimate.quota-estimate.usage)):null;
 return {secure:secure===true,controlled:controlled===true,available,persisted:typeof persisted==='boolean'?persisted:null,headroom:GRAPHICS_HEADROOM,storage:available===null?'unknown':available<GRAPHICS_HEADROOM?'low':'estimated-enough',readyToTry:secure===true&&controlled===true&&available!==null&&available>=GRAPHICS_HEADROOM,publicationAuthorized:false};
}
export async function inspectDeviceStorage({storage=globalThis.navigator?.storage,secure=globalThis.isSecureContext,controlled=!!globalThis.navigator?.serviceWorker?.controller}={}){
 let estimate=null,persisted=null;try{estimate=await storage?.estimate?.()}catch{}try{persisted=await storage?.persisted?.()}catch{}return storagePreflight({secure,controlled,estimate,persisted});
}

export function mountCandidate(root,{authorized,download}){
 if(!authorized())return;const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 el('h2','Recette de la candidate '+CANDIDATE);el('p','Essais manuels sur appareils réels. Aucun résultat précoché. Exporte chaque rapport avant de quitter ; aucune sauvegarde familiale n’est modifiée. Ne saisis aucune donnée personnelle.');
 const diagnostic=el('p','Contrôle préalable conseillé avant l’import V3.');diagnostic.setAttribute('role','status');const check=el('button','Vérifier le stockage de cet appareil');check.type='button';check.onclick=async()=>{if(!authorized())return;check.disabled=true;try{const r=await inspectDeviceStorage();if(!authorized()||!root.isConnected)return;const m=r.available===null?'Espace non estimable':Math.floor(r.available/1048576)+' Mio disponibles selon le navigateur';diagnostic.textContent=[r.secure?'Contexte sécurisé':'Contexte non sécurisé',r.controlled?'Cache applicatif actif':'Cache non actif',m,r.storage==='low'?'Marge conseillée insuffisante':r.storage==='unknown'?'Vérifier manuellement l’espace':'Marge estimée suffisante',r.persisted===true?'Stockage persistant accordé':r.persisted===false?'Stockage susceptible d’être évincé':'Persistance non vérifiable','Ce diagnostic ne remplace pas une sauvegarde.'].join(' · ')}finally{if(authorized())check.disabled=false}};
 const device=el('select');device.setAttribute('aria-label','Type d’appareil de recette');for(const [id,label] of [['phone','Téléphone'],['tablet','Tablette'],['two-devices','Deux appareils ensemble']]){const o=el('option',label,device);o.value=id}
 const status=el('p','');status.setAttribute('role','status');const fields={};function refresh(){if(!authorized())return;const r=report();status.textContent=r.passed+' réussis · '+r.failed+' en échec · '+r.pending+' à faire. Aucune publication autorisée.'}
 function report(){return candidateReport(device.value,Object.fromEntries(Object.entries(fields).map(([id,f])=>[id,f.value])),authorized())}
 for(const [id,label] of DEVICE_CHECKS){const l=el('label',label);l.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0';const s=el('select',undefined,l);s.setAttribute('aria-label',label);for(const [id,text] of [['pending','À faire'],['pass','Réussi'],['fail','Échec']]){const o=el('option',text,s);o.value=id}s.onchange=refresh;fields[id]=s}
 device.onchange=()=>{for(const s of Object.values(fields))s.value='pending';refresh()};const b=el('button','Exporter le rapport de recette');b.type='button';b.onclick=()=>{if(authorized())download(JSON.stringify(report(),null,2),'notre-univers-recette-'+device.value+'.json')};refresh();
 el('h3','Réunir les rapports des appareils');el('p','Sélectionne les rapports JSON de cette version uniquement. Aucun fichier ne sera conservé.');const input=el('input');input.type='file';input.multiple=true;input.accept='.json';input.setAttribute('aria-label','Rapports de recette à réunir');const summary=el('p','');summary.setAttribute('role','status');let verified=null;input.onchange=()=>{verified=null;summary.textContent=''};const compare=el('button','Comparer les rapports');compare.type='button';compare.onclick=async()=>{if(!authorized())return;verified=null;const files=Array.from(input.files||[]);try{if(!files.length||files.length>3||files.some(f=>f.size>64000))throw Error('Choisis un à trois rapports JSON');const texts=await Promise.all(files.map(f=>f.text()));if(!authorized()||files.some((f,i)=>f!==input.files[i])||files.length!==input.files.length)return;verified=consolidateCandidate(texts,true);summary.textContent=verified.failed+' échecs · '+verified.pending+' contrôles non réalisés · '+verified.missing.length+' types d’appareils absents. Aucune publication autorisée.'}catch(e){if(authorized())summary.textContent=e.message}};const exportSummary=el('button','Exporter le bilan des appareils');exportSummary.type='button';exportSummary.onclick=()=>{if(authorized()&&verified)download(JSON.stringify(verified,null,2),'notre-univers-recette-bilan.json')};
}

