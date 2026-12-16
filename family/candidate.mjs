// Candidate preparation: this register never changes family saves or authorizes release.
export const CANDIDATE='1.0.0-rc-prep.1';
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
export function mountCandidate(root,{authorized,download}){
 if(!authorized())return;const el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 el('h2','Recette de la candidate '+CANDIDATE);el('p','Essais manuels sur appareils réels. Aucun résultat précoché. Exporte chaque rapport avant de quitter ; aucune sauvegarde familiale n’est modifiée. Ne saisis aucune donnée personnelle.');
 const device=el('select');device.setAttribute('aria-label','Type d’appareil de recette');for(const [id,label] of [['phone','Téléphone'],['tablet','Tablette'],['two-devices','Deux appareils ensemble']]){const o=el('option',label,device);o.value=id}
 const status=el('p','');status.setAttribute('role','status');const fields={};function refresh(){if(!authorized())return;const r=report();status.textContent=r.passed+' réussis · '+r.failed+' en échec · '+r.pending+' à faire. Aucune publication autorisée.'}
 function report(){return candidateReport(device.value,Object.fromEntries(Object.entries(fields).map(([id,f])=>[id,f.value])),authorized())}
 for(const [id,label] of DEVICE_CHECKS){const l=el('label',label);l.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0';const s=el('select',undefined,l);s.setAttribute('aria-label',label);for(const [id,text] of [['pending','À faire'],['pass','Réussi'],['fail','Échec']]){const o=el('option',text,s);o.value=id}s.onchange=refresh;fields[id]=s}
 device.onchange=()=>{for(const s of Object.values(fields))s.value='pending';refresh()};const b=el('button','Exporter le rapport de recette');b.type='button';b.onclick=()=>{if(authorized())download(JSON.stringify(report(),null,2),'notre-univers-recette-'+device.value+'.json')};refresh()
}
