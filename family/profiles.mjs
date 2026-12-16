import {snapshot,writeData} from './backup.mjs';
// Local experimental profile model; not a network authentication system.
export function createFamily({storage,derive,random,now=()=>Date.now()}){
 const prefix="notre-univers:v1:",ids=["older","younger","adult1","adult2"],children=ids.slice(0,2),defaults={older:"Grand frère",younger:"Petite sœur",adult1:"Parent 1",adult2:"Parent 2"};
 const valid=id=>ids.includes(id),adult=id=>valid(id)&&!children.includes(id);
 const dataKey=k=>k==="last-child"||k.startsWith("name:")||k.startsWith("data:");
 const get=(k,fallback)=>{if(dataKey(k))return snapshot(storage)[k]??fallback;const s=storage.getItem(prefix+k);return s===null?fallback:JSON.parse(s)};
 const put=(k,v)=>dataKey(k)?writeData(storage,k,v):storage.setItem(prefix+k,JSON.stringify(v));
 const pinOk=pin=>typeof pin==="string"&&/^\d{6}$/.test(pin);
 const credential=()=>get("pin",null);
 const validateCredential=c=>c&&typeof c.salt==="string"&&/^[a-f0-9]{32}$/.test(c.salt)&&typeof c.hash==="string"&&/^[a-f0-9]{64}$/.test(c.hash);
 let active=null,expires=0,busy=false,epoch=0;
 const authorized=()=>expires>now();
 const lock=()=>{epoch++;expires=0;if(adult(active))active=null};
 const requireParent=()=>{if(!authorized()){lock();throw Error("Accès parent verrouillé")}};
 const equal=(a,b)=>{if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
 function profiles(){return ids.map(id=>({id,role:adult(id)?"adult":"child",name:get("name:"+id,defaults[id])}))}
 function current(){if(adult(active)&&!authorized())lock();return active}
 function select(id){if(!valid(id))throw Error("Profil inconnu");if(adult(id))requireParent();else {lock();put("last-child",id)}active=id;return id}
 function remembered(){const id=get("last-child",null);return children.includes(id)?id:null}
 function selected(){const id=current();if(!id)throw Error("Aucun profil");return id}
 function read(){return get("data:"+selected(),{completed:0})}
 function complete(){const id=selected();if(adult(id))throw Error("Action réservée aux enfants");const data=read();if(!Number.isSafeInteger(data.completed)||data.completed<0||data.completed>=Number.MAX_SAFE_INTEGER)throw Error("Données invalides");const result={...data,completed:data.completed+1};put("data:"+id,result);return result}
 function rename(id,name){requireParent();if(!adult(current()))throw Error("Profil adulte requis");if(!valid(id)||typeof name!=="string"||!name.trim()||name.trim().length>40)throw Error("Nom invalide");put("name:"+id,name.trim())}
 async function setupPin(pin,confirm){if(busy)throw Error("Opération en cours");if(credential()!==null)throw Error("Code déjà configuré");if(!pinOk(pin)||pin!==confirm)throw Error("Deux codes identiques de six chiffres requis");busy=true;const e=epoch;try{const salt=random();const hash=await derive(pin,salt);if(e!==epoch)throw Error("Opération annulée");if(!validateCredential({salt,hash}))throw Error("Protection indisponible");if(credential()!==null)throw Error("Code déjà configuré");put("pin",{salt,hash});put("attempts",{count:0,until:0});return true}finally{busy=false}}
 function attempts(){const tries=get("attempts",{count:0,until:0});if(!tries||!Number.isSafeInteger(tries.count)||tries.count<0||tries.count>5||!Number.isFinite(tries.until)||tries.until<0||tries.count===5&&!tries.until||tries.count<5&&tries.until!==0)throw Error("Verrou indisponible");return tries.until&&tries.until<=now()?{count:0,until:0}:tries}
 async function unlock(pin){if(busy)throw Error("Opération en cours");const c=credential();if(!validateCredential(c)||!pinOk(pin))return false;if(attempts().until>now())return false;busy=true;const e=epoch;try{const hash=await derive(pin,c.salt);if(e!==epoch)return false;const latest=credential();if(!validateCredential(latest)||latest.salt!==c.salt||latest.hash!==c.hash){lock();return false}
 // Read again after the asynchronous derivation: another tab may have recorded failures or started a cooldown.
 const tries=attempts();if(tries.until>now()){lock();return false}if(!equal(hash,c.hash)){const count=tries.count+1;put("attempts",{count,until:count>=5?now()+60000:0});lock();return false}put("attempts",{count:0,until:0});expires=now()+300000;return true}finally{busy=false}}
 return {profiles,current,select,remembered,read,complete,rename,setupPin,unlock,lock,authorized,hasPin:()=>credential()!==null};
}
