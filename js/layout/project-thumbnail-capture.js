// Capture one configured floor using the existing renderer, without moving the live camera.
export function captureProjectThumbnail(T,renderer,scene,{floor,boundary,desks,footprint,format="image/webp"}){
 if(!footprint.length)return null;
 const roots=[floor,boundary,...desks].filter(Boolean), keep=new Set(roots);
 const visible=scene.children.map(o=>[o,o.visible]);
 const background=scene.background, fog=scene.fog, target=renderer.getRenderTarget(), viewport=renderer.getViewport(new T.Vector4()), scissor=renderer.getScissor(new T.Vector4()), scissorTest=renderer.getScissorTest();
 const clearColor=renderer.getClearColor(new T.Color()),clearAlpha=renderer.getClearAlpha();
 const exposure=renderer.toneMappingExposure, hard=floor.material.uniforms.hard.value, brightness=floor.material.uniforms.officeBrightness.value;
 const w=480,h=360, rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true});rt.texture.colorSpace=T.SRGBColorSpace;
 const base=new T.Group(), material=new T.MeshStandardMaterial({color:0xd9dce0,roughness:.85});
 const minX=Math.min(...footprint.map(r=>r[0])),maxX=Math.max(...footprint.map(r=>r[2])),minZ=Math.min(...footprint.map(r=>r[1])),maxZ=Math.max(...footprint.map(r=>r[3]));
 for(const [x,z,X,Z] of footprint){const m=new T.Mesh(new T.BoxGeometry(X-x,.22,Z-z),material);m.position.set((x+X)/2,-.12,(z+Z)/2);m.receiveShadow=true;base.add(m)}
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,200), center=new T.Vector3((minX+maxX)/2,1.4,(minZ+maxZ)/2);
 camera.position.copy(center).add(new T.Vector3(1,.95,1).normalize().multiplyScalar(60));camera.lookAt(center);camera.updateMatrixWorld(true);
 camera.layers.enable(29); const points=[];for(const x of [minX,maxX])for(const y of [-.24,3.2])for(const z of [minZ,maxZ])points.push(new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse));
 const half=Math.max(...points.map(p=>Math.max(Math.abs(p.y),Math.abs(p.x)/(w/h))))*1.12;Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});camera.updateProjectionMatrix();
 const lights=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity,o.color?.clone()]);
 try{
  for(const [o] of visible)o.visible=keep.has(o)||o.isLight||lights.some(([l])=>l.target===o);
  scene.add(base);scene.background=null;renderer.setClearColor(0x000000,0);scene.fog=null;
  for(const [o] of lights){if(o.isHemisphereLight)o.intensity=1.45;if(o.isAmbientLight)o.intensity=.4;if(o.isDirectionalLight){o.intensity=2.2;o.color.set(0xfffbf4)}}
  floor.material.uniforms.hard.value=1;floor.material.uniforms.officeBrightness.value=1;renderer.toneMappingExposure=1.1;
  renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(rt);renderer.render(scene,camera);
  const pixels=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,pixels);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),data=ctx.createImageData(w,h);for(let y=0;y<h;y++)data.data.set(pixels.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);ctx.putImageData(data,0,0);return canvas.toDataURL(format,.8);
 }finally{
  scene.remove(base);for(const m of base.children)m.geometry.dispose();material.dispose();for(const [o,v] of visible)o.visible=v;for(const [o,i,c] of lights){o.intensity=i;if(c)o.color.copy(c)}renderer.setClearColor(clearColor,clearAlpha);scene.background=background;scene.fog=fog;floor.material.uniforms.hard.value=hard;floor.material.uniforms.officeBrightness.value=brightness;renderer.toneMappingExposure=exposure;renderer.setRenderTarget(target);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);renderer.shadowMap.needsUpdate=true;rt.dispose();
 }
}
