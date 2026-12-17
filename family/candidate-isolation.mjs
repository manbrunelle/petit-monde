// Explicit target binding for a future isolated delivery. No deployment or storage writes.
export function isolatedOrigin(value){
 if(typeof value!=='string')throw Error('Origine HTTPS requise');
 const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||u.origin!==value.replace(/\/$/,''))throw Error('Indique uniquement une origine HTTPS canonique');return u.origin;
}
export function candidateConfig(target,production,version){
 const origin=isolatedOrigin(target),live=isolatedOrigin(production);
 if(new URL(origin).hostname===new URL(live).hostname)throw Error('Utilise un hôte distinct de la production, pas un autre chemin ou port');
 if(!/^1\.0\.0-rc-prep\.\d+$/.test(version))throw Error('Version de recette invalide');
 return {origin,production:live,version,scope:'/family/'};
}
export function candidateLaunch(config,location){
 const checked=candidateConfig(config.origin,config.production,config.version);
 if(config.scope!==checked.scope||location.origin!==checked.origin||!['/family/','/family/index.html'].includes(location.pathname)||location.search||location.hash)throw Error('Installation isolée refusée : adresse non autorisée');
 return checked;
}
