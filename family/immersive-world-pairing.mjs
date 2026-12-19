import {createMapLink} from './immersive-world-link.mjs';
export function mountMapPairing(root,{grid,profile,position,authorize,onPeers,map=null}){
 let link=null,dead=false;
 const el=(tag,label)=>{const n=document.createElement(tag);if(label)n.textContent=label;root.append(n);return n};
 const peer=el('select');for(const id of ['older','younger','adult1','adult2']){const o=document.createElement('option');o.value=id;o.textContent=id;peer.append(o)}
 const input=el('textarea'),output=el('textarea'),status=el('p');output.readOnly=true;input.placeholder='Code reçu';output.placeholder='Code à transmettre';
 const button=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status.textContent=e.message}finally{b.disabled=false}}};
 function fresh(){link?.close();link=createMapLink({grid,profile:profile(),peerProfile:peer.value,position,authorize,onPeers,map,onState:s=>{status.textContent=s.ready?'Connecté':s.code?'Comparer : '+s.code:'En attente'}});return link}
 button('Créer une invitation',async()=>{output.value=await fresh().makeOffer()});
 button('Rejoindre',async()=>{output.value=await fresh().acceptOffer(input.value)});
 button('Lire la réponse',async()=>{if(!link)throw Error('Invitation absente');await link.acceptAnswer(input.value)});
 button('Confirmer les codes',async()=>{if(!link)throw Error('Invitation absente');await link.approve()});
 const close=()=>{link?.close();link=null;input.value='';output.value='';onPeers([])};
 button('Déconnecter',close);
 const hide=()=>{if(document.hidden)close()};document.addEventListener('visibilitychange',hide);
 return ()=>{if(dead)return;dead=true;close();document.removeEventListener('visibilitychange',hide);root.replaceChildren()};
}
