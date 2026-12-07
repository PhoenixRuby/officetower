import {instantiateModelResource} from '../objects/model-loader.js';
import {resource as cabinetResource} from '../models/cabinet/index.js';
import {deskBatchManager} from './desk-batch.js';
import {chairProxyManager} from './chair-proxy.js';
// Render-only detail filtering. Original meshes, transforms and picking remain intact.
export function furnitureLOD(T){
 const chairProxy=chairProxyManager(T),deskBatch=deskBatchManager(T);
 const cache=new WeakMap(), hiddenLayer=29, stats={near:0,medium:0,far:0,hiddenMeshes:0,switches:0,culledRoots:0,culledMeshes:0,shadowProtected:0,cabinetProxies:0,cabinetSavedMeshes:0};
 const world=new T.Vector3(), view=new T.Vector3(), frustum=new T.Frustum(), matrix=new T.Matrix4();
 const bounds=new WeakMap();
 function cullStatic(roots,camera){stats.culledRoots=stats.culledMeshes=stats.shadowProtected=0;camera.updateMatrixWorld();frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const hidden=[];for(const root of roots){if(!root.visible)continue;let b=bounds.get(root);if(!b){root.updateWorldMatrix(true,true);let meshes=0,shadow=false;root.traverse(o=>{if(o.isMesh){meshes++;shadow||=o.castShadow;}});b={box:new T.Box3().setFromObject(root).expandByScalar(.75),meshes,shadow};bounds.set(root,b);}if(b.box.isEmpty()||frustum.intersectsBox(b.box))continue;if(b.shadow){stats.shadowProtected++;continue;}root.visible=false;hidden.push(root);stats.culledRoots++;stats.culledMeshes+=b.meshes;}return ()=>{for(const root of hidden)root.visible=true;};}
 // Temporary render proxies: never alter saved layout, picking or drawer state.
 const cabinetCache=new WeakMap();let proxyGeometry;
 function cabinetProxies(roots,camera,height,force=false){
  stats.cabinetProxies=stats.cabinetSavedMeshes=0;const undo=[];
  if(force)return ()=>{};
  const focal=height*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360));
  for(const root of roots){if(!root.visible)continue;for(const cab of root.children){
   if(cab.userData.movablePart!=="cabinet"||!cab.visible)continue;
   let item=cabinetCache.get(cab);if(!item){const front=cab.getObjectByName('drawer_1_front');if(!front)continue;const drawers=[1,2,3].map(i=>cab.getObjectByName(`drawer_${i}`));if(drawers.some(d=>!d))continue;let count=0,shadow=false,receive=false;cab.traverse(o=>{if(o.isMesh){count++;shadow||=o.castShadow;receive||=o.receiveShadow;}});let proxy;try{const g=instantiateModelResource(T,cabinetResource,'far');if(g.children.length===1&&g.children[0].isMesh)proxy=g.children[0];}catch{}if(!proxy){proxyGeometry??=new T.BoxGeometry(1,1,1);proxy=new T.Mesh(proxyGeometry,front.material);proxy.position.set(0,.34,0);proxy.scale.set(.397,.535,.49);}proxy.castShadow=shadow;proxy.receiveShadow=receive;item={front,drawers,count,proxy,far:false};cabinetCache.set(cab,item);}
   cab.getWorldPosition(world);view.copy(world).applyMatrix4(camera.matrixWorldInverse);const pixels=.62*focal/Math.max(.1,-view.z-.35);item.far=view.z<0&&pixels<(item.far?32:24);
   if(!item.far||item.drawers.some(d=>Math.abs(d.position.z)>.001||d.userData.actionState?.open))continue;
   // Keep the current coverage-fade material and shadow silhouette.
   const proxy=item.proxy;proxy.material=item.front.material;const children=cab.children.slice();const visible=children.map(o=>o.visible);for(const o of children)o.visible=false;cab.add(proxy);stats.cabinetProxies++;stats.cabinetSavedMeshes+=Math.max(0,item.count-1);undo.push(()=>{cab.remove(proxy);children.forEach((o,i)=>o.visible=visible[i]);});
  }}return ()=>{for(const restore of undo)restore();};
 }
 function collect(root){const parts=[];root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.action||o.userData.adjust||Array.isArray(o.material)||o.material?.transparent)return;const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();let size=2*g.boundingSphere.radius;for(let p=o;p&&p!==root;p=p.parent)size*=Math.max(Math.abs(p.scale.x),Math.abs(p.scale.y),Math.abs(p.scale.z));if(size<=.20)parts.push({o,size,mask:o.layers.mask});});return {parts,level:-1,bucket:null,hidden:0};}
 function update(roots,camera,height,force=false){stats.near=stats.medium=stats.far=stats.hiddenMeshes=0;camera.updateMatrixWorld();const focal=height*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360));for(const root of roots){if(!root.visible)continue;let item=cache.get(root);if(!item){item=collect(root);cache.set(root,item);}root.getWorldPosition(world);view.copy(world).applyMatrix4(camera.matrixWorldInverse);const distance=Math.max(.1,Math.abs(view.z)-2);const ppm=focal/distance;let level=force?0:ppm>=150?0:ppm>=45?1:2;if(!force&&item.level>=0){if(item.level===0&&ppm>125)level=0;if(item.level===1&&ppm<175&&ppm>38)level=1;if(item.level===2&&ppm<52)level=2;}if(level!==item.level){stats.switches++;item.level=level;}stats[['near','medium','far'][level]]++;const bucket=level===0?0:Math.ceil(ppm/4)*4;if(item.bucket===bucket&&item.appliedLevel===level){stats.hiddenMeshes+=item.hidden;continue;}item.bucket=bucket;item.appliedLevel=level;item.hidden=0;for(const p of item.parts){const hide=level!==0&&p.size*bucket<(level===1?3:6);p.o.layers.mask=hide?(1<<hiddenLayer):p.mask;p.o.userData.lodHidden=hide;if(hide)item.hidden++;}stats.hiddenMeshes+=item.hidden;}}
 return {update,cullStatic,clearDeskBatches:()=>deskBatch.clear(),deskBatches:(roots,camera,height,force)=>deskBatch.apply(roots,camera,height,force,stats),cabinetProxies,chairProxies:(roots,camera,height,force)=>chairProxy.apply(roots,camera,height,force,stats),stats:()=>({...stats})};
}
