// Build only; deliberately no hosting, publishing, git push, or private-data inputs.
import {readFile,mkdir,writeFile,cp,access} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {candidateConfig} from './candidate-isolation.mjs';
import {CANDIDATE} from './candidate.mjs';
import {writeDeliveryInventory} from './delivery-integrity.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const [target,production,directory,legacyUrl]=process.argv.slice(2);
if(!target||!production||!directory)throw Error('Usage: node family/build-isolated-candidate.mjs https://hote-recette https://hote-production /chemin/nouveau-dossier https://hote-production/chemin/index.html');
const config=candidateConfig(target,production,CANDIDATE),out=resolve(directory);
if(!legacyUrl)throw Error('Indique aussi l’URL exacte du Petit Monde historique');const legacy=new URL(legacyUrl);if(legacy.origin!==config.production||legacy.username||legacy.password||legacy.search||legacy.hash)throw Error('URL historique non conforme à l’origine déclarée');
try{await access(out);throw Error('Le dossier existe déjà : aucun écrasement autorisé')}catch(e){if(e.code!=='ENOENT')throw e}
const sw=await readFile(join(root,'family/sw.js'),'utf8'),m=sw.match(/const assets=(\[[^\n]+?\])\.map/);
if(!m)throw Error('Liste runtime introuvable');
const files=[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
if(!files.length||files.some(p=>!['../graphic-library.js','../icon.svg'].includes(p)&&!/^[a-zA-Z0-9._-]+$/.test(p)))throw Error('Liste runtime invalide');
await mkdir(out,{recursive:false});
for(const p of files){const dst=resolve(out,'family',p);await mkdir(dirname(dst),{recursive:true});await cp(resolve(root,'family',p),dst,{errorOnExist:true,force:false})}
await cp(join(root,'family/candidate-isolation.mjs'),join(out,'family/candidate-isolation.mjs'),{errorOnExist:true,force:false});
await writeFile(join(out,'family/candidate-config.mjs'),'export default '+JSON.stringify(config)+';\n',{flag:'wx'});
await writeFile(join(out,'family/candidate-bootstrap.mjs'),"import config from './candidate-config.mjs';import {candidateLaunch} from './candidate-isolation.mjs';try{candidateLaunch(config,location);await import('./shell.mjs')}catch(e){document.querySelector('#main').textContent=e.message;}\n",{flag:'wx'});
const html=join(out,'family/index.html'),source=await readFile(html,'utf8');
if(!source.includes('src="./shell.mjs"'))throw Error('Entrée inattendue');
await writeFile(html,source.replace('src="./shell.mjs"','src="./candidate-bootstrap.mjs"').replace('<title>Notre Univers — prototype</title>','<title>Notre Univers — recette isolée</title>'));
const shell=join(out,'family/shell.mjs'),s=await readFile(shell,'utf8');
if(!s.includes("a.href='../index.html';"))throw Error('Lien historique inattendu');
// No historical application bundled or opened implicitly from the isolated origin.
const guard="import config from './candidate-config.mjs';import {candidateLaunch} from './candidate-isolation.mjs';\n";
const entry="const main=document.querySelector('#main'),nav=document.querySelector('#nav');";
if(!s.includes(entry))throw Error('Entrée du module principal inattendue');
await writeFile(shell,guard+s.replace(entry,"candidateLaunch(config,location);\n"+entry).replace("a.href='../index.html';","a.href="+JSON.stringify(legacy.href)+";a.target='_blank';a.rel='noopener noreferrer';"));
const manifestPath=join(out,'family/manifest.webmanifest'),manifest=JSON.parse(await readFile(manifestPath,'utf8'));
await writeFile(manifestPath,JSON.stringify({...manifest,id:'/family/recette-notre-univers',name:'Notre Univers — recette isolée',short_name:'NU Recette'},null,2));
await writeFile(join(out,'family/sw.js'),sw.replace("'shell.mjs',","'candidate-bootstrap.mjs','candidate-config.mjs','candidate-isolation.mjs','shell.mjs',").replace("const scope=new URL(self.registration.scope);","const scope=new URL(self.registration.scope);\nif(scope.origin!=="+JSON.stringify(config.origin)+"||scope.pathname!=='/family/')throw Error('Scope de recette refusé');"),{flag:'wx'});
await writeFile(join(out,'RECETTE.txt'),'Préparation locale uniquement. Héberger uniquement après autorisation sur '+config.origin+' ; ouvrir /family/index.html. Aucun fichier Giulia, archive réelle, PIN ou donnée familiale inclus. Le pack OCR facultatif et le ZIP V3 sont à fournir séparément.\n',{flag:'wx'});
await writeDeliveryInventory(out,CANDIDATE);
console.log('Dossier local préparé, aucune publication : '+out);
