// Web Crypto uniquement ; pas de repli vers une protection faible.
export function makePinCrypto(api=globalThis.crypto){
 if(!api?.subtle||!api?.getRandomValues)throw Error('Contexte sécurisé HTTPS requis');
 const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return {
  random:()=>hex(api.getRandomValues(new Uint8Array(16))),
  derive:async(pin,salt)=>{
   const enc=new TextEncoder();
   const key=await api.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
   const bits=await api.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),s=>parseInt(s,16)),iterations:600000},key,256);
   return hex(new Uint8Array(bits));
  }
 };
}
