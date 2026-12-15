// Replays original historical drawing geometry into a read-only PNG copy. Never accesses historical storage.
import {GiuliaCraft} from './legacy-craft.mjs';
const schoolShapes42=[['le rond','circle'],['le carré','square'],['le triangle','triangle'],['le rectangle','rectangle'],['l’étoile','star']];
const schoolTracePathsNext={
 circle:'M150 35 A115 115 0 0 1 150 265 A115 115 0 0 1 150 35 Z',
 square:'M55 55 H245 V245 H55 Z',
 triangle:'M150 35 L260 245 H40 Z',
 rectangle:'M30 80 H270 V220 H30 Z',
 star:'M150 25 L185 111 L278 118 L207 178 L230 270 L150 220 L70 270 L93 178 L22 118 L115 111 Z',
 oval:'M150 60 A120 90 0 0 1 150 240 A120 90 0 0 1 150 60 Z',
 diamond:'M150 25 L270 150 L150 275 L30 150 Z',
 heart:'M150 78 C96 0 15 48 30 112 C41 173 110 226 150 268 C190 226 259 173 270 112 C285 48 204 0 150 78 Z'
};
const schoolDigitPathsNext=[
 'M150 40 C50 40 50 260 150 260 C250 260 250 40 150 40 Z',
 'M100 90 L150 40 V260',
 'M65 90 C65 20 235 20 235 105 Q235 145 65 260 H240',
 'M65 65 C230 5 270 130 150 145 C275 135 255 290 65 245',
 'M195 40 L55 180 H245',
 'M230 40 H80 L65 145 C270 65 280 300 65 245',
 'M225 55 C100 5 48 135 70 210 C90 300 250 260 230 175 C210 100 90 120 70 190',
 'M55 40 H245 L125 260',
 'M150 145 C25 95 70 15 150 40 C230 15 275 95 150 145 C10 195 80 275 150 260 C220 275 290 195 150 145',
 'M230 110 C230 5 65 15 65 110 C65 205 230 190 230 110 V165 Q220 245 100 260'
];
const schoolCapitalPathsNext={
 A:['M50 260 L150 40 L250 260','M90 175 H210'],B:['M65 260 V40 H150 C255 40 255 145 150 145 H65','M150 145 C275 145 275 260 150 260 H65'],
 C:['M240 75 C145 -5 45 45 45 150 C45 255 145 305 240 225'],D:['M65 260 V40 H125 C295 40 295 260 125 260 H65'],
 E:['M240 40 H65 V260 H240','M65 145 H205'],F:['M240 40 H65 V260','M65 145 H205'],
 G:['M240 75 C145 -5 45 45 45 150 C45 255 145 305 240 225 V150 H165'],
 H:['M65 40 V260','M235 40 V260','M65 150 H235'],I:['M150 40 V260'],J:['M225 40 V195 C225 285 65 285 65 195'],
 K:['M65 40 V260','M240 40 L65 150 L240 260'],L:['M65 40 V260 H240'],M:['M45 260 V40 L150 165 L255 40 V260'],
 N:['M65 260 V40 L235 260 V40'],O:['M150 40 C15 40 15 260 150 260 C285 260 285 40 150 40 Z'],
 P:['M65 260 V40 H150 C275 40 275 155 150 155 H65'],Q:['M150 40 C15 40 15 260 150 260 C285 260 285 40 150 40 Z','M185 200 L260 275'],
 R:['M65 260 V40 H150 C275 40 275 150 150 150 H65','M150 150 L245 260'],S:['M235 70 C125 -15 20 85 115 135 L190 165 C280 215 175 315 65 235'],
 T:['M45 40 H255','M150 40 V260'],U:['M65 40 V180 C65 290 235 290 235 180 V40'],V:['M45 40 L150 260 L255 40'],
 W:['M35 40 L90 260 L150 115 L210 260 L265 40'],X:['M55 40 L245 260','M245 40 L55 260'],Y:['M45 40 L150 155 L255 40','M150 155 V260'],Z:['M55 40 H245 L55 260 H245']
};
const gesturesG=[
 ['Le trait couché','M35 150 H265'],['Le trait debout','M150 35 V265'],
 ['La montée','M35 240 L265 60'],['La descente','M35 60 L265 240'],
 ['Le pont','M40 232 Q40 52 150 52 Q260 52 260 232'],
 ['La cuvette','M40 68 Q40 248 150 248 Q260 248 260 68'],
 ['Les vagues','M25 150 Q87 15 150 150 T275 150'],
 ['Les montagnes','M30 225 L90 75 L150 225 L210 75 L270 225'],
 ['Les ponts','M25 220 Q25 75 87 75 Q150 75 150 220 Q150 75 213 75 Q275 75 275 220'],
 ['La spirale','M150 150 C100 95 70 195 150 205 C275 215 270 42 150 40 C-15 38 -10 270 155 270']
];
const originalPaints='rouge:e43649 orange:ff8526 jaune:ffdb24 vert:49b849 turquoise:21bcac bleu:2474e2 violet:8541cb rose:f45b9d marron:905231 noir:202337 gris:88919e blanc:ffffff corail:ff786b pêche:ffb484 citron:fff18b menthe:98e5bd ciel:87d6ff lilas:c9a6f6 framboise:b51f65 marine:182c72'.split(' ');

const inkG='#253552',whiteG='#ffffff';
function templateG(title,parts,details=''){return {title,parts,details}}
function ovalG(x,y,a,b=a){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"/>'}
function pathG(d){return '<path d="'+d+'Z"/>'}
function boxG(x,y,w,h,r=6){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'}
function eyesG(x,y,d){return '<g fill="'+inkG+'" stroke="none">'+ovalG(x,y,5)+ovalG(x+d,y,5)+'</g>'}
function smileG(x,y){return '<path fill="none" d="M'+x+' '+y+'q12 14 24 0"/>'}
const motifsG={
 poisson:templateG('Le poisson',[
 ['queue',pathG('M202 100Q240 45 279 39Q264 100 279 161Q240 155 202 100')],
 ['nageoire du haut',pathG('M96 62Q122 4 191 20L178 60')],
 ['corps',ovalG(126,103,103,63)],['tête',pathG('M94 43Q60 102 94 163C-1 144-1 63 94 43')],
 ['rayure',pathG('M168 46Q204 103 168 160L194 150Q226 103 194 56')],
 ['nageoire',pathG('M102 102Q130 69 155 85Q151 128 112 126')]],eyesG(53,92,0)+smileG(35,114)),
 requin:templateG('Le requin',[
 ['queue',pathG('M214 103Q250 65 270 24L267 89L287 143Q247 139 214 103')],
 ['aileron',pathG('M91 69Q143 13 169 13L167 77')],
 ['corps',pathG('M14 110Q62 23 215 88L239 104Q65 196 14 110')],
 ['ventre',pathG('M14 110Q80 136 229 108Q71 195 14 110')],
 ['nageoire',pathG('M115 108Q154 117 181 175Q124 164 115 108')]],eyesG(66,88,0)+'<path fill="none" d="M35 105q16 13 31-4 M88 82l-3 15 M99 82l-3 15"/>'),
 tortue:templateG('La tortue',[
 ['patte avant gauche',ovalG(88,46,43,29)],['patte avant droite',ovalG(88,154,43,29)],
 ['patte arrière gauche',ovalG(198,46,32,24)],['patte arrière droite',ovalG(198,154,32,24)],
 ['tête',ovalG(48,100,38,34)],['carapace',ovalG(158,100,90,64)],['écaille centrale',pathG('M116 100L136 65H180L200 100L180 135H136')]],eyesG(30,93,26)+smileG(29,108)),
 bateau:templateG('Le voilier',[
 ['soleil',ovalG(245,42,29)],['grande voile',pathG('M141 21V123H36Q105 76 141 21')],['petite voile',pathG('M154 45L233 123H154')],
 ['drapeau',pathG('M154 10L207 23L154 38')],['coque',pathG('M23 132H277L235 178H65')],
 ['mer',pathG('M6 169Q30 151 54 169T102 169T150 169T198 169T246 169T294 169V194H6')]],'<path d="M148 12V132"/>'),
 fleur:templateG('La fleur',[
 ['tige',boxG(140,90,20,104)],['feuille gauche',pathG('M140 183Q65 188 42 129Q116 119 140 183')],['feuille droite',pathG('M160 183Q235 188 258 129Q184 119 160 183')],
 ...Array.from({length:6},(_,i)=>['pétale '+(i+1),ovalG(150+45*Math.cos(i*Math.PI/3),73+45*Math.sin(i*Math.PI/3),26)]),['cœur',ovalG(150,73,28)]]),
 papillon:templateG('Le papillon',[
 ['aile du haut à gauche',pathG('M150 103C-11 -105 -41 168 150 103')],['aile du haut à droite',pathG('M150 103C311 -105 341 168 150 103')],
 ['aile du bas à gauche',pathG('M145 107C-17 68 64 272 145 107')],['aile du bas à droite',pathG('M155 107C317 68 236 272 155 107')],
 ['rond gauche',ovalG(72,66,21)],['rond droit',ovalG(228,66,21)],['corps',ovalG(150,113,17,60)],['tête',ovalG(150,49,21)]],eyesG(142,46,16)+'<path fill="none" d="M141 30Q133 10 119 10M159 30Q167 10 181 10"/>'),
 maison:templateG('La maison',[
 ['cheminée',boxG(184,21,34,58)],['mur',boxG(55,76,190,110)],['toit',pathG('M26 84L150 10L274 84')],
 ['porte',boxG(126,117,48,69)],['fenêtre gauche',boxG(70,102,40,43)],['fenêtre droite',boxG(190,102,40,43)]],'<circle cx="163" cy="152" r="3" fill="'+inkG+'"/>'),
 voiture:templateG('La voiture',[
 ['carrosserie',pathG('M13 144V105Q13 85 60 85L97 33H190L232 85Q284 85 284 112V144')],
 ['vitre gauche',pathG('M78 85L105 46H137V85')],['vitre droite',pathG('M151 46H184L214 85H151')],
 ['roue gauche',ovalG(74,146,33)],['roue droite',ovalG(223,146,33)],['phare',boxG(249,97,35,26)]]),
 chien:templateG('Arlo',[
 ['tête',ovalG(150,100,87,86)],['oreille gauche',pathG('M92 32Q18 20 17 137Q73 176 92 32')],['oreille droite',pathG('M208 32Q282 20 283 137Q227 176 208 32')],
 ['tache',ovalG(110,79,29,34)],['museau',ovalG(150,132,51,39)],['truffe',ovalG(150,119,23,16)]],eyesG(111,79,78)+'<path fill="none" d="M150 135V145q-12 15-24 0M150 145q12 15 24 0"/>'),
 chat:templateG('Le chat',[
 ['oreille gauche',pathG('M50 93L52 9L125 51')],['oreille droite',pathG('M250 93L248 9L175 51')],['tête',ovalG(150,108,108,78)],['œil gauche',ovalG(103,95,21,24)],['œil droit',ovalG(197,95,21,24)],['nez',pathG('M130 118Q150 110 170 118L150 138')]],eyesG(103,95,94)+'<path fill="none" d="M150 138q-12 20-30 6M150 138q12 20 30 6M90 128L13 116M90 140L16 153M210 128L287 116M210 140L284 153"/>'),
 glace:templateG('La glace',[
 ['cornet',pathG('M83 96H217L150 192')],['boule gauche',ovalG(108,86,43)],['boule droite',ovalG(192,86,43)],['boule du haut',ovalG(150,47,40)],['cerise',ovalG(180,26,17)]],'<path fill="none" d="M180 11q9-8 22-4M120 144l32 32M180 144l-32 32"/>'),
 gateau:templateG('Le gâteau',[
 ['bougie',boxG(136,39,28,58)],['flamme',pathG('M150 5Q114 41 150 41Q186 41 150 5')],
 ['gâteau',boxG(43,85,214,99,15)],['crème',boxG(43,135,214,26)],['glaçage',pathG('M43 112Q60 134 78 112T114 112T150 112T186 112T222 112T257 112V94Q257 76 234 76H66Q43 76 43 94')]])
};


const paintsG=originalPaints.map(v=>v.split(':')).map(([name,value])=>[name,'#'+value]);
function artSvgG(model,values=[],live=false){
 const parts=model.parts.map(([label,geometry],i)=>{
 const fill=paintsG.some(p=>p[1]===values[i])?values[i]:whiteG;
 return '<g fill="'+fill+'" '+(live?'data-paint-zone="'+i+'" role="button" tabindex="0" aria-label="'+label+'"':'')+'>'+geometry+'</g>'
 }).join('');
 return '<svg viewBox="0 0 300 200" stroke="'+inkG+'" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" '+(live?'aria-label="'+model.title+'"':'aria-hidden="true"')+'>'+parts+'<g pointer-events="none">'+model.details+'</g></svg>'
}

function traceSetsG(){
 const sets=[
 ['Les gestes',gesturesG.map(([label,d])=>[label,[d]])],
 ['Les formes',schoolShapes42.map(([label,k])=>[label,[schoolTracePathsNext[k]]])],
 ['Les chiffres',schoolDigitPathsNext.map((d,i)=>[String(i),i===4?[d,'M195 40 V260']:[d]])],
 ['Les lettres',Object.entries(schoolCapitalPathsNext)]
 ];
 return sets
}
function traceIconG(paths,steps=Infinity){
 return '<svg aria-hidden="true" viewBox="0 0 300 300" class="artTraceIconG" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths.map((d,i)=>'<path d="'+d+'" stroke="#b9c9dd" stroke-width="16"/><path d="'+d+'" pathLength="100" stroke="#6749a9" stroke-width="16" stroke-dasharray="'+Math.max(0,Math.min(100,steps-100*i))+' 101"/>').join('')+'</svg>'
}

const colors={rouge:'#e94d59',jaune:'#f6d54b',bleu:'#418bdb',vert:'#55ad79',rose:'#e98ab4',violet:'#9b78cc',orange:'#f3a24e',blanc:'#ffffff'};
const stickers=[["gommette_soleil","Soleil","☀️"],["gommette_etoile","Étoile","⭐"],["gommette_coeur","Cœur","❤️"],["gommette_fleur","Fleur","🌸"],["gommette_papillon","Papillon","🦋"],["gommette_arc_en_ciel","Arc-en-ciel","🌈"],["gommette_poisson","Poisson","🐟"],["gommette_requin","Requin","🦈"],["gommette_poulpe","Poulpe","🐙"],["gommette_dauphin","Dauphin","🐬"],["gommette_tortue","Tortue","🐢"],["gommette_chien","Chien","🐶"],["gommette_chat","Chat","🐱"],["gommette_lapin","Lapin","🐰"],["gommette_cheval","Cheval","🐴"],["gommette_pomme","Pomme","🍎"],["gommette_fraise","Fraise","🍓"],["gommette_voiture","Voiture","🚗"],["gommette_velo","Vélo","🚲"],["gommette_bateau","Bateau","⛵"],["gommette_ballon","Ballon","🎈"]];
const materials=[["papier_colore","Papier coloré","🟨"],["feuille_verte","Feuille verte","🍃"],["plume","Plume","🪶"],["papillon","Papillon","🦋"],["coccinelle","Coccinelle","🐞"],["bouton","Bouton","🔘"],["paillettes","Paillettes","✨"],["tampon","Tampon","⭐"]];
const outfitData={tenue_jour:['histoires','👕'],tenue_hiver:['histoires','🧥'],tenue_pluie:['histoires','🌧️'],tenue_plage:['histoires','☀️'],pantalon:['histoires','👖'],bonnet:['histoires','🧢'],echarpe:['histoires','🧣'],chapeau_soleil:['saison','👒'],lunettes_soleil:['saison','🕶️']};
const W=900,H=600;
function paintSand(ctx,values){
 ctx.fillStyle='#edcf9f';ctx.fillRect(0,0,W,H);
 // Deterministic light grain, no per-frame randomness.
 ctx.fillStyle='#d5b080';for(let i=0;i<1150;i++)ctx.fillRect((i*7919)%W,(i*3571)%H,2,2);
 for(const s of values){ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=s.width+4;ctx.strokeStyle='#b19068';ctx.beginPath();ctx.moveTo(s.points[0][0],s.points[0][1]);if(s.points.length===1)ctx.lineTo(s.points[0][0]+.1,s.points[0][1]);for(const p of s.points.slice(1))ctx.lineTo(...p);ctx.stroke();ctx.lineWidth=s.width;ctx.strokeStyle=colors[s.color];ctx.stroke()}
}

function canvas(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function png(c){return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Restitution PNG impossible')),'image/png'))}
async function decodeImage(blob){const url=URL.createObjectURL(blob);try{const im=new Image();im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}}
function drawAsset(ctx,im,emoji,x,y,size){if(!im||!im.naturalWidth||!im.naturalHeight)throw Error('Illustration historique indisponible');const ratio=Math.min(size/im.naturalWidth,size/im.naturalHeight),w=im.naturalWidth*ratio,h=im.naturalHeight*ratio;ctx.drawImage(im,x-w/2,y-h/2,w,h)}
// Exact archived pack entries only: no guessing or replacing with newly generated artwork.
function archivedAsset(state,pack,slot){const db=state.dbs.find(d=>d.name==='giulia-graphic-library-v1');if(!db)return null;const p=db.stores.find(s=>s.name==='packs')?.rows.find(([key])=>key===pack)?.[1];const items=p?.items||{};const keys=[pack+'_'+slot,slot];const item=keys.map(k=>Object.hasOwn(items,k)?items[k]:null).find(Boolean);if(!item)return null;const blob=db.stores.find(s=>s.name==='assets')?.rows.find(([key])=>key===item.key)?.[1]?.blob;return blob instanceof Blob&&/^image\/(png|jpeg|webp|svg\+xml)$/.test(blob.type)?blob:null}
function requiredAssets(r){if(r.type==='craft-v1'){if(['mosaic','beads'].includes(r.mode))return [];const slots=r.values.filter(Boolean).map(id=>[r.mode==='dress'?outfitData[id][0]:'atelier',id]);return r.mode==='dress'?[['atelier','personnage_base'],...slots]:slots}if(r.mode==='sand')return [];return r.values.map(o=>['atelier',o.id])}
function traceModel(r){if(![r.group,r.index,r.step].every(Number.isInteger))return null;const item=traceSetsG()[r.group]?.[1][r.index];return item&&r.step>=0&&r.step<=item[1].length*100?item:null}
function validPaints(r){return Array.isArray(r.values)&&r.values.length<=5000&&r.values.every(v=>v===null||paintsG.some(p=>p[1]===v))}
export function legacyCreationSupport(state,r){if(!r||typeof r!=='object')return false;if(GiuliaCraft.valid(r))return requiredAssets(r).every(([p,s])=>!!archivedAsset(state,p,s));if(r.type==='trace-v1')return !!traceModel(r);if(r.type==='coloring-v1')return Object.hasOwn(motifsG,r.id)&&validPaints(r)&&r.values.length===motifsG[r.id].parts.length;if(r.type==='imported-coloring-v1')return typeof r.id==='string'&&/^atelier_coloriage_[a-z0-9_]{1,100}$/.test(r.id)&&r.blob instanceof Blob&&r.blob.type==='image/svg+xml'&&r.blob.size<=512*1024&&validPaints(r);return false}
export function legacyModelSVG(r){if(r.type==='trace-v1'){const item=traceModel(r);if(!item)throw Error('Tracé invalide');return traceIconG(item[1],r.step)}if(r.type==='coloring-v1'&&legacyCreationSupport({dbs:[]},r))return artSvgG(motifsG[r.id],r.values);throw Error('Modèle invalide')}
async function svgPNG(xml,w,h){const svg=xml.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" ');const im=await decodeImage(new Blob([svg],{type:'image/svg+xml'}));const c=canvas(w,h),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);return png(c)}
async function exportGrid(record,loadAsset){
 if(!GiuliaCraft.valid(record))throw Error('Invalid craft');
 const c=canvas(),ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
 const columns={mosaic:6,collage:3,beads:4,card:3,dress:3}[record.mode],rows=Math.ceil(record.values.length/columns);
 const left=35,top=record.mode==='dress'?240:35,cellW=(W-70)/columns,cellH=(H-top-35)/rows;
 if(record.mode==='dress'){const img=await loadAsset('atelier','personnage_base');drawAsset(ctx,img,'🧒',W/2,125,190)}
 if(record.mode==='beads'){ctx.strokeStyle='#a39280';ctx.lineWidth=6;for(let j=0;j<rows;j++){ctx.beginPath();ctx.moveTo(left,top+(j+.5)*cellH);ctx.lineTo(W-left,top+(j+.5)*cellH);ctx.stroke()}}
 const unique=[...new Set(record.values.filter(x=>x!==null))],loaded=new Map();
 if(!['mosaic','beads'].includes(record.mode))await Promise.all(unique.map(async id=>{const spec=record.mode==='dress'?outfitData[id]:['atelier',materials.find(x=>x[0]===id)?.[2]||'⭐'];loaded.set(id,{im:await loadAsset(spec[0],id),emoji:spec[1]})}));
 for(const [i,id] of record.values.entries()){const x=left+(i%columns)*cellW,y=top+Math.floor(i/columns)*cellH;ctx.strokeStyle='#c2c8d3';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,cellW-6,cellH-6);if(id===null)continue;
 if(record.mode==='mosaic'){ctx.fillStyle=colors[id];ctx.fillRect(x+4,y+4,cellW-8,cellH-8)}
 else if(record.mode==='beads'){ctx.fillStyle=colors[id];ctx.beginPath();ctx.arc(x+cellW/2,y+cellH/2,Math.min(cellW,cellH)*.33,0,Math.PI*2);ctx.fill();ctx.stroke()}
 else {const v=loaded.get(id);drawAsset(ctx,v.im,v.emoji,x+cellW/2,y+cellH/2,Math.min(cellW,cellH)*.83)}}
 return png(c)
}

export async function renderLegacyCreation(state,r){if(!legacyCreationSupport(state,r))throw Error('Modèle ou illustration historique indisponible : original conservé');if(typeof document==='undefined')throw Error('Restitution disponible dans le navigateur');if(r.type==='trace-v1'||r.type==='coloring-v1')return svgPNG(legacyModelSVG(r),900,r.type==='trace-v1'?900:600);
 if(r.type==='imported-coloring-v1'){if(!globalThis.GraphicLibrary)await import('../graphic-library.js');const model=GraphicLibrary.coloringModel(new Uint8Array(await r.blob.arrayBuffer()));if(model.regions.length!==r.values.length)throw Error('Zones du coloriage incohérentes');model.regions.forEach((region,i)=>region.shapes.forEach(s=>{const fill=r.values[i]??s.original;if(fill===null)s.node.removeAttribute('fill');else s.node.setAttribute('fill',fill)}));const svg=model.svg;svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','900');svg.setAttribute('height','900');const im=await decodeImage(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));const c=canvas(900,900),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,900,900);ctx.drawImage(im,0,0,900,900);return png(c)}
 const loadAsset=async(p,s)=>{const b=archivedAsset(state,p,s);if(!b)throw Error('Illustration historique manquante');return decodeImage(b)};
 if(r.type==='craft-v1')return exportGrid(r,loadAsset);
 const c=canvas(),ctx=c.getContext('2d');if(r.mode==='sand')paintSand(ctx,r.values);else{ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);const loaded=new Map();for(const o of r.values){if(!loaded.has(o.id))loaded.set(o.id,await loadAsset('atelier',o.id));drawAsset(ctx,loaded.get(o.id),'',o.x,o.y,o.size)}}return png(c)
}

// Self-contained editable copies carry only bounded, verified historical assets.
const MAX_RESOURCES=6*1024*1024,MAX_RESOURCE=2*1024*1024;
const gridOptions={collage:materials.filter(x=>x[0]!=='tampon'),card:materials.filter(x=>x[0]!=='papier_colore'),dress:Object.keys(outfitData).map(id=>[id,id.replaceAll('_',' '),outfitData[id][1]])};
function artworkOptions(r){if(r.type==='craft-v1'&&Object.hasOwn(gridOptions,r.mode))return gridOptions[r.mode];if(r.type==='craft-free-v1'&&r.mode==='stickers')return stickers;if(r.type==='craft-free-v1'&&r.mode==='collage')return materials;return []}
const packFor=(r,id)=>r.mode==='dress'?outfitData[id]?.[0]:'atelier';
const isArtwork=r=>GiuliaCraft.valid(r)&&!(r.type==='craft-v1'&&['mosaic','beads'].includes(r.mode))&&r.mode!=='sand';
function allowedSlots(r){if(r.type==='imported-coloring-v1')return [['atelier',r.id]];const slots=artworkOptions(r).map(([id])=>[packFor(r,id),id]);if(r.mode==='dress')slots.unshift(['atelier','personnage_base']);return slots}
function resourceKey(p,s){return p+'/'+s}
function cleanResources(r){if(!Array.isArray(r.resources)||!r.resources.length||r.resources.length>40)throw Error('Ressources de création invalides');const allowed=new Set(allowedSlots(r).map(([p,s])=>resourceKey(p,s))),seen=new Set();let total=0;return r.resources.map(a=>{const key=resourceKey(a?.pack,a?.slot);if(!allowed.has(key)||seen.has(key)||!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(a.type)||typeof a.data!=='string'||!a.data.length||a.data.length%4!==0||a.data.length>MAX_RESOURCE||! /^[A-Za-z0-9+/]+={0,2}$/.test(a.data)||(total+=a.data.length)>MAX_RESOURCES)throw Error('Ressource de création invalide');if(r.type==='imported-coloring-v1'?a.type!=='image/svg+xml'||a.data.length>Math.ceil(512*1024/3)*4:a.type==='image/svg+xml')throw Error('Format de ressource invalide');seen.add(key);return {pack:a.pack,slot:a.slot,type:a.type,data:a.data}})}
function plainRecord(r){if(r.type==='trace-v1')return {type:r.type,group:r.group,index:r.index,step:r.step};if(r.type==='coloring-v1'||r.type==='imported-coloring-v1')return {type:r.type,id:r.id,values:r.values.slice()};return {type:r.type,mode:r.mode,values:r.mode==='sand'?r.values.map(s=>({color:s.color,width:s.width,points:s.points.map(p=>p.slice())})):r.type==='craft-free-v1'?r.values.map(o=>({id:o.id,x:o.x,y:o.y,size:o.size})):r.values.slice()}}
export function cleanEditableCreation(r){if(!r||typeof r!=='object')throw Error('Création non rééditable');const simple=GiuliaCraft.valid(r)&&(r.type==='craft-v1'&&['mosaic','beads'].includes(r.mode)||r.type==='craft-free-v1'&&r.mode==='sand')||(r.type==='coloring-v1'||r.type==='trace-v1')&&legacyCreationSupport({dbs:[]},r);if(simple){if(Object.hasOwn(r,'resources'))throw Error('Ressources inattendues');return plainRecord(r)}
 const imported=r.type==='imported-coloring-v1'&&typeof r.id==='string'&&/^atelier_coloriage_[a-z0-9_]{1,100}$/.test(r.id)&&validPaints(r)&&r.values.length>=1&&r.values.length<=200;
 if(!imported&&!isArtwork(r))throw Error('Création non rééditable');const resources=cleanResources(r),keys=new Set(resources.map(a=>resourceKey(a.pack,a.slot)));const needed=imported?[['atelier',r.id]]:requiredAssets(r);if(needed.some(([p,s])=>!keys.has(resourceKey(p,s))))throw Error('Ressource historique manquante');return {...plainRecord(r),resources}}
export function editableCreation(r){try{cleanEditableCreation(r);return true}catch{return false}}
async function toResource(pack,slot,blob,keepSVG=false){if(!blob||blob.size>MAX_RESOURCE)return null;let b=blob;if(b.type==='image/svg+xml'&&!keepSVG){if(!globalThis.GraphicLibrary)await import('../graphic-library.js');GraphicLibrary.validateSVG(new Uint8Array(await b.arrayBuffer()));const im=await decodeImage(b),ratio=Math.min(1,768/Math.max(im.naturalWidth,im.naturalHeight)),c=canvas(Math.max(1,Math.round(im.naturalWidth*ratio)),Math.max(1,Math.round(im.naturalHeight*ratio)));c.getContext('2d').drawImage(im,0,0,c.width,c.height);b=await png(c)}
 if(!b.size||Math.ceil(b.size/3)*4>MAX_RESOURCE)return null;const a=new Uint8Array(await b.arrayBuffer());let str='';for(let i=0;i<a.length;i+=16384)str+=String.fromCharCode(...a.subarray(i,i+16384));return {pack,slot,type:b.type,data:btoa(str)}}
export async function portableCreation(state,r){if(editableCreation(r))return cleanEditableCreation(r);if(!legacyCreationSupport(state,r))return null;try{const imported=r.type==='imported-coloring-v1',needed=imported?[['atelier',r.id]]:requiredAssets(r),all=[...needed,...allowedSlots(r)],resources=[],seen=new Set();let total=0;for(const [p,s] of all){const k=resourceKey(p,s);if(seen.has(k))continue;seen.add(k);const blob=imported?r.blob:archivedAsset(state,p,s);if(!blob)continue;const a=await toResource(p,s,blob,imported);if(a&&total+a.data.length<=MAX_RESOURCES){resources.push(a);total+=a.data.length}}return cleanEditableCreation({...plainRecord(r),resources})}catch{return null}}
function resourceBlob(a){return new Blob([Uint8Array.from(atob(a.data),x=>x.charCodeAt(0))],{type:a.type})}
export async function renderEditableCreation(record){const r=cleanEditableCreation(record);if(!r.resources)return renderLegacyCreation({dbs:[]},r);const {resources,...plain}=r;if(r.type==='imported-coloring-v1')return renderLegacyCreation({dbs:[]},{...plain,blob:resourceBlob(resources[0])});const packs=new Map(),assets=[];for(const a of resources){if(!packs.has(a.pack))packs.set(a.pack,{items:{}});const key=resourceKey(a.pack,a.slot);packs.get(a.pack).items[a.slot]={key};assets.push([key,{blob:resourceBlob(a)}])}return renderLegacyCreation({dbs:[{name:'giulia-graphic-library-v1',stores:[{name:'packs',rows:[...packs]},{name:'assets',rows:assets}]}]},plain)}
export function creationControls(record){const r=cleanEditableCreation(record);if(r.type==='trace-v1')return {kind:'trace',max:traceModel(r)[1].length*100,label:traceModel(r)[0]};if(r.type==='coloring-v1'||r.type==='imported-coloring-v1')return {kind:'color',palette:paintsG.map(([name,color])=>({name,color,value:color})),zones:r.type==='coloring-v1'?motifsG[r.id].parts.map(([name])=>name):r.values.map((_,i)=>'Zone '+(i+1))};if(r.resources){const keys=new Set(r.resources.map(a=>resourceKey(a.pack,a.slot)));return {kind:r.type==='craft-free-v1'?'free':'art-grid',columns:3,palette:artworkOptions(r).filter(([id])=>keys.has(resourceKey(packFor(r,id),id))).map(([value,name,emoji])=>({name,emoji,value}))}}return {kind:r.mode,palette:Object.entries(colors).map(([name,color])=>({name,color,value:name}))}}
