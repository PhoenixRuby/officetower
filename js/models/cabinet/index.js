import {prepareModelResource,instantiateModelResource} from '../../objects/model-loader.js';
import {bindCabinet} from './behavior.js';
export const resource=Object.freeze({id:'seat:cabinet',urls:Object.freeze({near:new URL('./model.glb',import.meta.url),medium:new URL('./lod1.glb',import.meta.url),far:new URL('./lod2.glb',import.meta.url)})});
export const prepare=async T=>{await prepareModelResource(T,resource);await Promise.allSettled(['far'].map(t=>prepareModelResource(T,resource,t)));};
export const create=T=>bindCabinet(instantiateModelResource(T,resource));
