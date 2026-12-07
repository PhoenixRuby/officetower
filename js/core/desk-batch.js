// Render-only instancing of fixed desk boxes. Keep source geometry and interaction intact.
export function deskBatchManager(T){
 let cache=new WeakMap();const allocated=new Set(),world=new T.Vector3(),view=new T.Vector3(),inverse=new T.Matrix4(),local=new T.Matrix4();
 function clear(){for(const m of allocated)m.dispose();allocated.clear();cache=new WeakMap();}
 function apply(roots,camera,height,force,stats){
  stats.deskBatches=stats.deskSavedMeshes=stats.deskHiddenDots=0;const undo=[];if(force)return ()=>{};
  const focal=height*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360));
  for(const root of roots){if(!root.visible||!root.userData.deskBatch)continue;root.getWorldPosition(world);view.copy(world).applyMatrix4(camera.matrixWorldInverse);if(view.z>=0)continue;const ppm=focal/Math.max(.1,-view.z-2);let item=cache.get(root);if(!item){item={batches:new Map(),far:false};cache.set(root,item);}item.far=ppm<(item.far?60:45);if(ppm>150)continue;
   const groups=new Map(),hidden=[];root.updateWorldMatrix(true,true);inverse.copy(root.matrixWorld).invert();
   root.traverseVisible(o=>{if(!o.layers.test(camera.layers))return;if(o.userData.deskDots&&item.far){hidden.push(o);stats.deskHiddenDots++;return;}if(!o.userData.deskFixedBox||!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material))return;const key=[o.userData.deskFixedBox,o.castShadow,o.receiveShadow,o.renderOrder].join('|');let a=groups.get(key);if(!a)groups.set(key,a=[]);a.push(o);});
   const added=[];for(const [key,parts] of groups){if(parts.length<2)continue;const first=parts[0];if(parts.some(o=>o.material!==first.material||o.customDepthMaterial!==first.customDepthMaterial||o.geometry!==first.geometry))continue;let batch=item.batches.get(key);if(!batch||batch.instanceMatrix.count<parts.length){if(batch){batch.dispose();allocated.delete(batch);}batch=new T.InstancedMesh(first.geometry,first.material,parts.length);item.batches.set(key,batch);allocated.add(batch);}batch.count=parts.length;batch.material=first.material;batch.customDepthMaterial=first.customDepthMaterial;batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.renderOrder=first.renderOrder;batch.layers.mask=first.layers.mask;for(let i=0;i<parts.length;i++){local.multiplyMatrices(inverse,parts[i].matrixWorld);batch.setMatrixAt(i,local);hidden.push(parts[i]);}batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();root.add(batch);added.push(batch);stats.deskBatches++;stats.deskSavedMeshes+=parts.length-1;}
   for(const o of hidden)o.visible=false;undo.push(()=>{for(const o of added)root.remove(o);for(const o of hidden)o.visible=true;});
  }return ()=>{for(const f of undo)f();};
 }return {apply,clear};
}
