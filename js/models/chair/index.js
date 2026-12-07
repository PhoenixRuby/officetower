import {prepareModelResource,instantiateModelResource} from '../../objects/model-loader.js';
import {chairMaterials} from './materials.js';
import {bindChair} from './behavior.js';
export {applyChairSettings,rollChairCasters} from './behavior.js';
export {chairSettings} from './state.js';
export const resource=Object.freeze({id:'seat:chair',urls:Object.freeze({near:new URL('./model.glb',import.meta.url),medium:new URL('./lod1.glb',import.meta.url),far:new URL('./lod2.glb',import.meta.url)})});
export const prepare=async T=>{await prepareModelResource(T,resource);await Promise.allSettled(['medium','far'].map(t=>prepareModelResource(T,resource,t)));};
export function makeChair(T,part){const chair=instantiateModelResource(T,resource),materials=chairMaterials(T);chair.traverse(o=>{if(o.isMesh){const m=materials[o.userData.materialRole];if(!m)throw Error('Missing chair material role');o.material=m;}});return bindChair(chair,part);}
