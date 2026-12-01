export function officeLighting(T, scene, renderer) {
  const hemi=new T.HemisphereLight(0xffffff, 0xc8c8c8, 2.2), ambient=new T.AmbientLight(0xffffff,.45);scene.add(hemi,ambient);
  const light = new T.DirectionalLight(0xfffbf4, 1.65);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -.00015;
  light.shadow.normalBias = .022;
  scene.add(light, light.target);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  function invalidate() {
    renderer.shadowMap.needsUpdate = true;
  }
  function fit({minX,maxX,minZ,maxZ}) {
    const x = (minX+maxX)/2, z = (minZ+maxZ)/2;
    const extent = Math.hypot(maxX-minX,maxZ-minZ)/2 + 3;
    light.target.position.set(x,0,z);
    light.position.set(x-12,16,z+5);
    Object.assign(light.shadow.camera, {left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:extent+32});
    light.shadow.camera.updateProjectionMatrix();
    invalidate();
  }
  function register(root) {
    root.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = !object.material.transparent || object.material.opacity >= .9;
      object.receiveShadow = true;
    });
  }
  return {fit, register, invalidate, setMood(night,off){hemi.intensity=night?(off?.22:.72):1.45;ambient.intensity=night?(off?.06:.32):.4;light.intensity=night?.25:2.2;light.color.set(night?0xb6caff:0xfffbf4);invalidate()}};
}
