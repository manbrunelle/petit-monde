import {recognizeWithPack,ocrReady} from './ocr-offline.mjs';
import {mediaBlob,bookTemplate} from './media.mjs';
export const GENRES=['dinos','vehicles','sea','animals','space'];
export const THEMES={dinos:'les dinosaures',vehicles:'les véhicules',sea:'la mer',animals:'les animaux',space:'les étoiles'};
export function appendPhotos(book,files){if(!Array.isArray(files)||!files.length||book.pages.length+files.length>80)throw Error('Nombre de pages invalide');return {...book,pages:[...book.pages,...files.map(image=>({image:mediaBlob(image,'image'),audio:null,text:''}))]}}
export function librarySearch(books,query){const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const q=norm(query).trim();return books.filter(b=>norm(b.title+' '+b.author).includes(q))}
export function originalStory({hero,companion,theme,audience,names={},length='short'},id){
 if(!GENRES.includes(theme)||!['older','younger'].includes(hero)||!['sibling','dog','parent'].includes(companion))throw Error('Options invalides');
 if(!['short','medium','long'].includes(length))throw Error('Longueur invalide');const name=(key,fallback)=>typeof names[key]==='string'&&names[key].trim()&&names[key].trim().length<=40?names[key].trim():fallback;
 const protagonist=name(hero,hero==='older'?'Le grand explorateur':'La petite exploratrice'),friend=companion==='dog'?name('dog','le chien de la famille'):companion==='parent'?name('parent','un parent'):name(hero==='older'?'younger':'older','son frère ou sa sœur');
 const scene={dinos:['une vallée de dinosaures imaginaires','une empreinte dans la terre','observer les traces sans déranger les animaux'],vehicles:['un garage merveilleux','un petit train à réparer','choisir les bons outils avec un adulte'],sea:['un port lumineux','un bateau miniature','observer les vagues depuis le quai avec un adulte'],animals:['une forêt paisible','un oiseau qui cherche son nid','observer en silence'],space:['un observatoire imaginaire','une étoile très brillante','compter les étoiles visibles'] }[theme];
 const b=bookTemplate('Une aventure avec '+THEMES[theme],'Histoire originale locale',audience,id);
 const pages=[{text:protagonist+' part avec '+friend+' vers '+scene[0]+'. Ensemble, ils découvrent '+scene[1]+'.',image:null,audio:null},{text:'Ils décident de '+scene[2]+'. Chacun propose une idée et écoute l’autre. Ils avancent doucement, en équipe.',image:null,audio:null},{text:'Le soir, ils racontent leur découverte à la famille. Leur plus beau souvenir est d’avoir partagé cette aventure. Puis ils rentrent se reposer. Fin.',image:null,audio:null}];
 const extra=[{text:'Sur le chemin, '+protagonist+' remarque de petits détails. Il faut prendre le temps de regarder, écouter et poser des questions.',image:null,audio:null},{text:'Une idée leur vient : dessiner leur découverte dans un carnet. Chacun choisit une couleur et ajoute un détail.',image:null,audio:null},{text:'Ils font une pause, boivent un peu d’eau et discutent de ce qu’ils ont appris. Puis ils repartent ensemble.',image:null,audio:null},{text:'Avant de rentrer, ils inventent une devinette pour la famille. Ils se promettent de raconter leur aventure dès leur retour.',image:null,audio:null}];
 pages.splice(2,0,...extra.slice(0,length==='short'?0:length==='medium'?2:4));return {...b,pages}
}
export async function recognizePhotoLocal(blob,env=globalThis){
 mediaBlob(blob,'image');if(await ocrReady(env.caches))return recognizeWithPack(blob,env);if(typeof env.TextDetector!=='function'||typeof env.createImageBitmap!=='function')throw Error('Reconnaissance locale non disponible sur cet appareil. Saisis le texte manuellement.');
 // Native experimental detector only. No HTTP, cloud OCR, uploads or remote script.
 const detector=new env.TextDetector();const bitmap=await env.createImageBitmap(blob);
 try{if(bitmap.width*bitmap.height>24000000)throw Error('Photo trop grande');const rows=await detector.detect(bitmap);if(!Array.isArray(rows))throw Error('Résultat OCR invalide');return rows.map(r=>String(r.rawValue||'')).filter(Boolean).join('\n').slice(0,6000)}finally{bitmap.close()}
}
