// Scene-derived candidates. Three's own program cache remains the authority for
// actual GLSL keys; these keys only deduplicate representative objects per scan.
export function geometrySignature(o){
 const g=o.geometry;
 return JSON.stringify([o.type,!!o.isInstancedMesh,!!o.instanceColor,!!o.isBatchedMesh,!!o.isSkinnedMesh,o.receiveShadow,!!o.morphTargetInfluences,Object.entries(g?.attributes||{}).map(([k,a])=>[k,a.itemSize]).sort(),Object.entries(g?.morphAttributes||{}).map(([k,a])=>[k,a.length]).sort()]);
}
export function* sceneCandidates(root){
 const stack=[root];
 while(stack.length){const o=stack.pop();if(!o)continue;for(const child of o.children||[])stack.push(child);
  if(o.geometry&&o.material)for(const material of Array.isArray(o.material)?o.material:[o.material])yield {object:o,material};
  else yield null; // bound traversal even when no meshes exist
 }
}
export function dynamicShaderWarmup(renderer,scene,camera,collect,event,paused,{schedule=cb=>setTimeout(()=>typeof requestIdleCallback==='function'?requestIdleCallback(cb):cb(),150),now=()=>performance.now(),batchSize=4,budgetMs=6,contexts=()=>[null]}={}){
 let generation=0,queued=false;
 const stats={scans:0,candidates:0,duplicates:0,submitted:0,newPrograms:0,ready:0,errors:0,pending:0};
 const programs=()=>renderer.info.programs||[];
 function cancel(){generation++;queued=false;stats.pending=0;}
 function queue(){
  if(queued)return;
  if(!renderer.extensions.has('KHR_parallel_shader_compile')){event('shader-warmup-skipped',{reason:'parallel-compile-unavailable'});return;}
  queued=true;const ticket=++generation;let iterator,seen,targets,job=null,targetIndex=0;const pending=new Set();
  const run=deadline=>{
   if(ticket!==generation)return;
   if(paused()||(deadline&&deadline.timeRemaining()<2)){schedule(run);return;}
   const start=now();let count=0,visited=0;
   try{
    if(!iterator){iterator=collect()[Symbol.iterator]();seen=new Map();targets=contexts();stats.scans++;event('shader-warmup-start',{scan:stats.scans});}
    while(count<batchSize&&visited<128&&now()-start<budgetMs){
     if(!job){const next=iterator.next();if(next.done){iterator=null;break;}visited++;if(!next.value)continue;
      const {object,material}=next.value;stats.candidates++;const key=geometrySignature(object);let keys=seen.get(material);if(!keys)seen.set(material,keys=new Set());if(keys.has(key)){stats.duplicates++;continue;}keys.add(key);job=next.value;targetIndex=0;}
     const {object,material}=job,original=object.material,oldTarget=renderer.getRenderTarget();const before=new Set(programs());
     try{object.material=material;if(oldTarget!==targets[targetIndex])renderer.setRenderTarget(targets[targetIndex]);renderer.compile({traverse:fn=>fn(object),traverseVisible:()=>{}},camera,scene);}
     finally{object.material=original;if(renderer.getRenderTarget()!==oldTarget)renderer.setRenderTarget(oldTarget);}
     for(const p of programs())if(!before.has(p)){pending.add(p);stats.newPrograms++;}
     stats.submitted++;count++;if(++targetIndex>=targets.length)job=null;
    }
    for(const p of pending){if(!programs().includes(p)){pending.delete(p);continue;}if(p.isReady?.()){pending.delete(p);stats.ready++;}}
    stats.pending=pending.size;
    event('shader-warmup-batch',{...stats,batchSubmitted:count,visited,elapsedMs:now()-start});
    if(iterator||job){schedule(run);return;}
    // Do not poll forever or claim GPU readiness for unobserved programs.
    queued=false;event('shader-warmup-submitted',{...stats});
   }catch(error){queued=false;stats.errors++;event('shader-warmup-error',{message:String(error),...stats});}
  };schedule(run);
 }
 return {queue,cancel,stats:()=>({...stats})};
}
// Start timing after the first frame was actually submitted. Physics keeps its
// own capped delta; transitions use active wall-clock time.
export function advanceTransition(flight,elapsedMs,duration=600){return flight.painted?Math.min(duration,flight.elapsed+Math.min(120,Math.max(0,elapsedMs))):flight.elapsed;}
