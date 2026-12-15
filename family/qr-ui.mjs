import {drawQR,makeFrames,frameCollector} from './qr.mjs';
export function mountQR(root,{output,input,notice}){
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;root.append(n);return n};
 let frames=[],index=0,dead=false,stream=null,timer=null,scanning=false,rotation=null;const collector=frameCollector();
 const canvas=el('canvas');canvas.hidden=true;canvas.style.maxWidth='100%';canvas.setAttribute('aria-label','Code QR de jumelage');
 const label=el('p');label.setAttribute('aria-live','polite');const video=el('video');video.hidden=true;video.playsInline=true;video.muted=true;video.style.maxWidth='100%';
 const btn=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=async()=>{try{await fn()}catch(e){if(!dead)notice.textContent=e.message}};return b};
 function render(){if(!frames.length)return;canvas.hidden=false;drawQR(canvas,frames[index]);label.textContent='QR '+(index+1)+' / '+frames.length+' · scanner tous les fragments';}
 btn('Afficher les QR à transmettre',async()=>{if(!output.value)throw Error('Crée d’abord un code');frames=await makeFrames(output.value);if(dead)return;index=0;render()});
 btn('QR précédent',()=>{if(frames.length){index=(index+frames.length-1)%frames.length;render()}});
 btn('QR suivant',()=>{if(frames.length){index=(index+1)%frames.length;render()}});
 function stopRotation(){clearInterval(rotation);rotation=null;}
 btn('Défilement automatique des QR',()=>{if(!frames.length)throw Error('Affiche les QR d’abord');stopRotation();rotation=setInterval(()=>{index=(index+1)%frames.length;render()},1800)});
 btn('Arrêter le défilement',stopRotation);
 btn('Copier le code',async()=>{if(!output.value)throw Error('Aucun code');if(!navigator.clipboard?.writeText){output.focus();output.select();throw Error('Copie manuelle : sélection prête')}await navigator.clipboard.writeText(output.value);notice.textContent='Code copié'});
 function stop(){clearInterval(timer);timer=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true}
 async function receive(raw){const r=await collector.add(raw);if(dead)return;notice.textContent=r.received+' / '+r.total+' fragments reçus';if(r.text!==null){input.value=r.text;stop();notice.textContent='Code reconstitué. Poursuis le jumelage et compare les codes de sécurité.'}}
 async function detector(){if(!globalThis.BarcodeDetector)throw Error('Scanner QR natif indisponible : utilise le fichier texte ou le copier-coller.');return new BarcodeDetector({formats:['qr_code']})}
 btn('Scanner les QR avec la caméra',async()=>{const d=await detector();stop();const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(dead){s.getTracks().forEach(t=>t.stop());return}stream=s;video.srcObject=s;video.hidden=false;await video.play();timer=setInterval(async()=>{if(scanning||dead)return;scanning=true;try{for(const r of await d.detect(video))await receive(r.rawValue)}catch(e){if(!dead)notice.textContent=e.message}finally{scanning=false}},350)});
 btn('Arrêter la caméra',stop);
 const photo=el('input');photo.type='file';photo.accept='image/*';photo.setAttribute('aria-label','Lire une photo de QR');photo.onchange=async()=>{try{const f=photo.files[0];if(!f||f.size>10000000)throw Error('Image invalide');const d=await detector(),im=await createImageBitmap(f);try{const hits=await d.detect(im);if(!hits.length)throw Error('Aucun QR trouvé');for(const r of hits)await receive(r.rawValue)}finally{im.close()}}catch(e){if(!dead)notice.textContent=e.message}};
 btn('Recommencer la lecture des QR',()=>{collector.reset();notice.textContent='Lecture réinitialisée'});
 const hide=()=>{if(document.hidden){stop();stopRotation()}};document.addEventListener('visibilitychange',hide);
 return ()=>{dead=true;document.removeEventListener('visibilitychange',hide);stop();stopRotation()}
}
