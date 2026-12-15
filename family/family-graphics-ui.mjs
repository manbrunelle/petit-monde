import {loadCatalog,inspectPack,graphicsStore} from './family-graphics.mjs';
export function mountGraphics(root,{authorized}){
 let dead=false,db=null,busy=false,catalog=null,pending=null;
 const live=()=>!dead&&authorized(),el=(tag,t,p=root)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;p.append(n);return n};
 const msg=el('p','Chargement du catalogue…');msg.setAttribute('role','status');const area=el('div');
 const btn=(p,t,fn)=>{const b=el('button',t,p);b.type='button';b.onclick=async()=>{if(!live()||busy)return;busy=true;try{await fn()}catch(e){if(live())msg.textContent=e.message}finally{busy=false}};return b};
 const download=(s,name)=>{const u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)};
 async function render(){if(!live())return;area.replaceChildren();el('h2','Packs graphiques Notre Univers',area);el('p','Les packs partiels sont acceptés. Chaque ZIP contient manifest.json et les WebP nommés dans le catalogue. Les fichiers de Giulia restent indépendants.',area);
 btn(area,'Exporter le catalogue complet',()=>download(catalog,'notre-univers-inventaire.json'));
 const file=el('input',undefined,area);file.type='file';file.accept='.zip';file.setAttribute('aria-label','Pack graphique ZIP');
 const report=el('p','',area);file.onchange=()=>{pending=null;report.textContent=''};
 btn(area,'Vérifier le ZIP sans installer',async()=>{pending=null;const f=file.files[0];if(!f)throw Error('Choisis un ZIP');const v=await inspectPack(f,catalog);if(!live())return;pending={file:f,verified:v};report.textContent=v.pack+' : '+v.records.length+' images valides, '+v.missing.length+' non présentes dans ce ZIP.'});
 btn(area,'Installer le pack vérifié',async()=>{if(!pending||pending.file!==file.files[0])throw Error('Vérifie le ZIP avant import');if(!confirm('Installer ces images ? Les autres ressources du pack sont conservées.'))return;await db.install(pending.verified,live);pending=null;msg.textContent='Pack installé.';await render()});
 for(const p of catalog.packs){const r=await db.read(p.id);if(!live())return;const card=el('section',undefined,area);card.className='game-tile';el('h3',p.id,card);const installed=new Set(r?.current?.records.map(x=>x.id)||[]);el('p',installed.size+' / '+p.count+' fichiers présents',card);
 btn(card,'Exporter le modèle de manifeste',()=>download({format:'notre-univers-graphics',schema:1,pack:p.id,assets:catalog.assets.filter(a=>a.pack===p.id&&!installed.has(a.id)).map(a=>({id:a.id,file:a.file,sha256:'A_CALCULER'}))},p.id+'-manifest-modele.json'));
 btn(card,'Exporter les ressources manquantes',()=>download(catalog.assets.filter(a=>a.pack===p.id&&!installed.has(a.id)),p.id+'-manquants.json'));
 if(r?.previous)btn(card,'Restaurer la version précédente',async()=>{if(!confirm('Restaurer ce pack uniquement ?'))return;await db.restore(p.id,live);await render()})
 }
 }
 (async()=>{catalog=await loadCatalog();if(!live())return;const d=await graphicsStore();if(!live()){d.close();return}db=d;await render();if(live())msg.textContent='Catalogue prêt.'})().catch(e=>{if(live())msg.textContent=e.message});
 return ()=>{dead=true;pending=null;db?.close()}
}
