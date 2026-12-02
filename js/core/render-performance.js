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
}) {
  let generation = 0;
  return function queue() {
    const ticket = ++generation;
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
    schedule(() => {
      if (ticket !== generation || document.hidden) return;
      try { renderer.compile(scene, camera); }
      catch (error) { console.warn('Shader warmup:', error); }
    });
  };
}
