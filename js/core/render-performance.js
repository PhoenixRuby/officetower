// Only call for rebuilt, non-interactive scene branches. World matrices remain automatic.
export function cacheStaticMatrices(root) {
  root.traverse(object => {
    object.updateMatrix();
    object.matrixAutoUpdate = false;
  });
}

// r160 compile() submits shader work without querying the program log.
// On supported drivers compilation can proceed while the user views the scene.
export function shaderWarmup(renderer, scene, camera, schedule = callback => {
  if (typeof requestIdleCallback === 'function') return requestIdleCallback(callback);
  return setTimeout(callback, 150);
}, isPaused = () => false) {
  let generation = 0;
  return function queue() {
    const ticket = ++generation;
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
    schedule(() => {
      if (ticket !== generation || document.hidden || isPaused()) return;
      try { renderer.compile(scene, camera); }
      catch (error) { console.warn('Shader warmup:', error); }
    });
  };
}

// Submit a small batch only in idle time. Never leave live materials swapped across an await.
export function fadeWarmup(renderer,scene,camera,collect,event,paused,schedule=cb=>typeof requestIdleCallback==='function'?requestIdleCallback(cb):setTimeout(cb,50)){
 let generation=0;
 function cancel(){generation++;}
 function queue(){const ticket=++generation;if(!renderer.extensions.has('KHR_parallel_shader_compile')){event('fade-warmup-skipped',{reason:'parallel-compile-unavailable'});return;}
 let jobs=null,index=0;const run=()=>{if(ticket!==generation)return;if(paused()){schedule(run);return;}try{if(!jobs){const t=performance.now();jobs=collect();event('fade-warmup-start',{jobs:jobs.length,prepareMs:performance.now()-t});}const t=performance.now();let count=0;while(index<jobs.length&&count<4&&performance.now()-t<8){const {object,material}=jobs[index++],original=object.material;try{object.material=material;renderer.compile({traverse:fn=>fn(object),traverseVisible:()=>{}},camera,scene);}finally{object.material=original;}count++;}event('fade-warmup-batch',{submitted:count,totalSubmitted:index,elapsedMs:performance.now()-t});if(index<jobs.length)schedule(run);else event('fade-warmup-submitted',{jobs:index});}catch(error){event('fade-warmup-error',{message:String(error)});console.warn('Fade warmup:',error);}};schedule(run);}
 return {queue,cancel};
}
