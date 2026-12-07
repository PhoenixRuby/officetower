import {prepareModelResource,instantiateModelResource} from '../../objects/model-loader.js';
export const resource=Object.freeze({id:'seat:fileSorter',urls:Object.freeze({near:new URL('./model.glb',import.meta.url),medium:new URL('./lod1.glb',import.meta.url),far:new URL('./lod2.glb',import.meta.url)})});
export const prepare=T=>prepareModelResource(T,resource);
export function create(T){const g=instantiateModelResource(T,resource);g.userData.surface='top';return g;}
