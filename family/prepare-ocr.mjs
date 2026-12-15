import {mkdtemp,cp,mkdir,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const tmp=await mkdtemp(join(tmpdir(),'nu-ocr-')),dest=resolve('family/ocr-assets');
try{
 execFileSync('npm',['install','--prefix',tmp,'--ignore-scripts','--no-audit','--no-fund','--no-package-lock','--save-exact','tesseract.js@6.0.1','tesseract.js-core@6.0.0','@tesseract.js-data/fra@1.0.0'],{stdio:'inherit'});
 const nm=join(tmp,'node_modules');await mkdir(dest,{recursive:true});
 for(const name of ['tesseract.min.js','worker.min.js'])await cp(join(nm,'tesseract.js','dist',name),join(dest,name));
 for(const name of ['tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm'])await cp(join(nm,'tesseract.js-core',name),join(dest,name));
 await cp(join(nm,'@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz'),join(dest,'fra.traineddata.gz'));
 for(const pkg of ['tesseract.js','tesseract.js-core','@tesseract.js-data/fra']){const dir=join(nm,pkg),files=await readdir(dir);const license=files.find(n=>/^licen[cs]e(?:\..*)?$/i.test(n));if(license)await cp(join(dir,license),join(dest,pkg.replace(/[@/]/g,'-')+'-LICENSE'));else console.warn('Notice de licence non incluse dans le paquet npm : '+pkg);}
 console.log('Pack OCR français préparé localement, sans publication');
}finally{await rm(tmp,{recursive:true,force:true})}
