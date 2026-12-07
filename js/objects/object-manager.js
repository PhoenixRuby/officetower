import {getModel} from './model-registry.js';
// Synchronous compatibility boundary: existing scene factories retain ownership of resources.
// Future v6 providers must be prepared before synchronous create; no silent fallback on v6 errors.
export function createObjectManager({desk,equipment,avatar,providers={}}){
 const legacy={desk,equipment,avatar};
 function route(id,scope,...args){
  const entry=getModel(id);
  if(entry?.architecture==='v6'){
   if(entry.scope!==scope)throw Error(`Wrong model scope: ${id}`);
   const provider=providers[id];if(typeof provider!=='function')throw Error(`Missing v6 provider: ${id}`);
   return provider(...args);
  }
  if(scope==='avatar')return legacy.avatar(...args);
  // Preserve v5 unknown-type fallback (equipment factory creates a carton).
  return legacy[entry?.scope==='scene'?entry.adapter:'equipment'].create(...args);
 }
 return Object.freeze({create:spec=>route(spec.type,'scene',spec),createAvatar:()=>route('character','avatar')});
}
