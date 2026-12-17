import {DESTINATIONS} from './immersive-world-engine.mjs';
export const PROFILES=Object.freeze(['adult1','adult2','older','younger']);
export const STORAGE_KEY='notre-univers-immersive-preview-v1';
export function parsePositions(raw){try{const v=JSON.parse(raw||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
export function validPosition(grid,p){return !!p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&grid[p.y]?.[p.x]===0}
export function restorePosition(grid,all,profile){const p=PROFILES.includes(profile)?all[profile]:null;return validPosition(grid,p)?{x:p.x,y:p.y}:{x:2,y:2}}
export function savePosition(grid,all,profile,p){if(!PROFILES.includes(profile))return all;const q={x:Math.round(p.x),y:Math.round(p.y)};return validPosition(grid,q)?{...all,[profile]:q}:all}
export function isTap(origin,end,moved,count){return !!origin&&!moved&&count===1&&Math.hypot(end.x-origin.x,end.y-origin.y)<=7}
const targets=Object.freeze({school:'schoolHome',dinos:'collectionScreen',vehicles:'collectionScreen',fishing:'collectionScreen',animals:'collectionScreen',science:'collectionScreen',fossils:'labsScreen',mechanic:'labsScreen',space:'labsScreen',body:'labsScreen',geography:'labsScreen',experiments:'labsScreen',village:'explorerHome'});
export function enterActivity(id,handlers,onReturn){if(!DESTINATIONS.includes(id))return false;const fn=handlers[targets[id]];if(typeof fn!=='function')return false;fn(id,onReturn);return true}
export async function decodeGraphic(resource,decode){if(!resource?.asset?.alpha||resource.blob?.type!=='image/webp')return null;const image=await decode(resource.blob);if(image.width!==resource.asset.width||image.height!==resource.asset.height){image.close?.();return null}return image}
