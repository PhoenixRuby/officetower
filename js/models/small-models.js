import {prepareModelResource,instantiateModelResource} from '../objects/model-loader.js';
export const smallIds=['membrane','keypad','mechanical','mouse','paperCarton','trayStack'];
export const smallResources=Object.fromEntries(smallIds.map(id=>[id,{id,urls:{near:new URL(`./${id}/model.glb`,import.meta.url),medium:new URL(`./${id}/lod1.glb`,import.meta.url),far:new URL(`./${id}/lod2.glb`,import.meta.url)}}]));
const ready=new WeakMap();
export async function prepareSmallModel(T,id){await prepareModelResource(T,smallResources[id]);let set=ready.get(T);if(!set)ready.set(T,set=new Set());set.add(id);}
export function createSmallModel(T,id){return ready.get(T)?.has(id)?instantiateModelResource(T,smallResources[id]):null;}
