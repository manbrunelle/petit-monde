// Integrity inventory of a local delivery; no private data or network requests.
import {readFile,readdir,lstat,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const name='DELIVERY-SHA256.json';
async function inventory(root,dir=''){const rows=[];for(const entry of (await readdir(join(root,dir))).sort()){const p=dir?dir+'/'+entry:entry;if(p===name)continue;const full=join(root,p),s=await lstat(full);if(s.isSymbolicLink())throw Error('Lien symbolique refusé');if(s.isDirectory())rows.push(...await inventory(root,p));else if(s.isFile()){const bytes=await readFile(full);rows.push({path:p,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})}else throw Error('Fichier spécial refusé')}return rows}
export async function writeDeliveryInventory(root,version){root=resolve(root);const result={format:'notre-univers-delivery',schema:1,version,files:await inventory(root)};await writeFile(join(root,name),JSON.stringify(result,null,2)+'\n',{flag:'wx'});return result}
export async function verifyDeliveryInventory(root){root=resolve(root);const original=JSON.parse(await readFile(join(root,name),'utf8'));if(original.format!=='notre-univers-delivery'||original.schema!==1||!Array.isArray(original.files)||!/^1\.0\.0-rc-prep\.\d+$/.test(original.version)||JSON.stringify(original.files)!==JSON.stringify(await inventory(root)))throw Error('Inventaire de livraison différent');return original}
