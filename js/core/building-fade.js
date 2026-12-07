// Screen-door coverage keeps opaque surfaces in the depth buffer. One threshold
// per pixel for the entire building prevents interior layers showing through.
const mask=`uniform float buildingCoverage;
void main(){
  {
    vec2 buildingFadePixel=floor(gl_FragCoord.xy);
    float buildingFadeThreshold=fract(52.9829189*fract(dot(buildingFadePixel,vec2(0.06711056,0.00583715))));
    if(buildingCoverage<=buildingFadeThreshold) discard;
  }
`;
export function injectCoverage(source){return source.replace(/void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/,mask);}
export function buildingFade(T){
 const objects=new Map(); let variants=new Map(), depths=new Map(), retired=null;
 let hits=0, misses=0;
 function variant(original,channel){
  let channels=variants.get(original);if(!channels)variants.set(original,channels=new Map());
  if(channels.has(channel)){hits++;return channels.get(channel);}
  misses++;
  const material=original.clone(), coverage={value:1};
  if(original.isShaderMaterial){material.uniforms={...original.uniforms,buildingCoverage:coverage};material.fragmentShader=injectCoverage(original.fragmentShader);}
  else {const hook=original.onBeforeCompile,key=original.customProgramCacheKey();material.onBeforeCompile=function(shader,renderer){hook.call(this,shader,renderer);shader.uniforms.buildingCoverage=coverage;shader.fragmentShader=injectCoverage(shader.fragmentShader);};material.customProgramCacheKey=()=>key+'|building-coverage-v2';}
  const result={material,coverage};channels.set(channel,result);return result;
 }
 function apply(root,alpha,channel='exterior'){
  root?.traverse(o=>{
   if(!(o.isMesh||o.isLine)||!o.material)return;
   let entry=objects.get(o);
   if(!entry){const original=o.material, list=Array.isArray(original)?original:[original];const items=list.map(m=>variant(m,channel));entry={original,items,depth:o.customDepthMaterial};objects.set(o,entry);o.material=Array.isArray(original)?items.map(v=>v.material):items[0].material;
    if(o.castShadow&&o.isMesh){const m=list[0];let depth=o.customDepthMaterial;if(!depth){depth=depths.get(m);if(!depth){depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest,side:m.side});depths.set(m,depth);}}entry.depthVariant=variant(depth,channel);o.customDepthMaterial=entry.depthVariant.material;}
   }
   for(const [i,v] of entry.items.entries()){v.coverage.value=alpha;const source=Array.isArray(entry.original)?entry.original[i]:entry.original;if(source.color&&v.material.color)v.material.color.copy(source.color);if(source.emissive&&v.material.emissive)v.material.emissive.copy(source.emissive);if(source.emissiveIntensity!==undefined)v.material.emissiveIntensity=source.emissiveIntensity;}if(entry.depthVariant)entry.depthVariant.coverage.value=alpha;
  });
 }
 function restore(){for(const [o,e] of objects){o.material=e.original;o.customDepthMaterial=e.depth;}objects.clear();}
 // Keep compiled variants across view changes, but release them before scene rebuild.
 function release(vs,ds){for(const channels of vs.values())for(const v of channels.values())v.material.dispose();for(const depth of ds.values())depth.dispose();}
 function releaseRetired(){if(!retired)return false;release(retired.variants,retired.depths);retired=null;return true;}
 // Keep old compiled coverage programs alive until the replacement scene has rendered.
 // Never reuse clones of disposed originals; uniforms/textures may be floor-specific.
 function rotate(){restore();releaseRetired();retired={variants,depths};variants=new Map();depths=new Map();}
 function clear(){restore();releaseRetired();release(variants,depths);variants.clear();depths.clear();}
 // Collect representative actual meshes, without changing the live scene between batches.
 function* candidates(roots){
  for(const [root,channel] of roots){const stack=[root];while(stack.length){const o=stack.pop();if(!o)continue;for(const child of o.children||[])stack.push(child);if(!(o.isMesh||o.isLine)||!o.material){yield null;continue;}for(const original of Array.isArray(o.material)?o.material:[o.material])yield {object:o,material:variant(original,channel).material};}}
 }
 function prepare(roots){const jobs=[],seen=new Map();for(const [root,channel] of roots){root?.traverse(o=>{if(!(o.isMesh||o.isLine)||!o.material)return;const list=Array.isArray(o.material)?o.material:[o.material];for(const original of list){const v=variant(original,channel).material;const key=[o.type,!!o.isInstancedMesh,!!o.isSkinnedMesh,!!o.geometry?.attributes?.color,!!o.geometry?.attributes?.uv1,!!o.geometry?.attributes?.tangent,!!o.geometry?.morphAttributes?.position,o.receiveShadow].join('|');let keys=seen.get(v);if(!keys)seen.set(v,keys=new Set());if(!keys.has(key)){keys.add(key);jobs.push({object:o,material:v});}}});}return jobs;}
 return {apply,restore,clear,rotate,releaseRetired,hasRetired:()=>!!retired,prepare,candidates,stats:()=>({hits,misses,retiredVariants:retired?[...retired.variants.values()].reduce((n,m)=>n+m.size,0):0,variants:[...variants.values()].reduce((n,m)=>n+m.size,0)})};
}
