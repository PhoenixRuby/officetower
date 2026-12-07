import {rollChairCasters} from '../models/chair/index.js';
import {covers} from '../layout/floor-grid.js';

// Per-mesh world AABBs preserve the open space under the desktop.
export function partMover(T, roots, bounds) {
  function box(mesh) {
    if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
  }
  function meshes(root, skip) {
    const out=[];
    function visit(object) {
      if(object===skip||object.userData.skipCollision)return;
      if(object.isMesh&&!object.isInstancedMesh)out.push(object);
      for(const child of object.children)visit(child);
    }
    visit(root);
    return out;
  }
  function obstacleBoxes(part) {
    for(const root of roots)root.updateMatrixWorld(true);
    return roots.flatMap(root=>meshes(root,part).map(box));
  }
  const intersects=(a,b)=>Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.004&&
    Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>.004&&
    Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.004;
  function contacts(part,obstacles,own=meshes(part)) {
    part.updateWorldMatrix(true,true);
    const set=new Map();
    for(const mesh of own){
      const a=box(mesh), id=mesh.uuid;
      if(bounds?.cells&&!covers(bounds.cells,[a.min.x,a.min.z,a.max.x,a.max.z]))set.set(id+':floor',1);
      if(bounds&&(a.min.x<bounds.minX||a.max.x>bounds.maxX||a.min.z<bounds.minZ||a.max.z>bounds.maxZ))set.set(id+':floor',1);
      for(let i=0;i<obstacles.length;i++){
        const b=obstacles[i];
        if(intersects(a,b))set.set(id+':'+i,Math.min(a.max.x-b.min.x,b.max.x-a.min.x,
          a.max.y-b.min.y,b.max.y-a.min.y,a.max.z-b.min.z,b.max.z-a.min.z));
      }
    }
    return set;
  }
  const worsens=(next,previous)=>[...next].some(([key,depth])=>!previous.has(key)||depth>previous.get(key)+.0001);

  function move(part,target,angle=part.rotation.y) {
    const start=part.position.clone(), startAngle=part.rotation.y;
    const obstacles=obstacleBoxes(part),own=meshes(part);
    let previous=contacts(part,obstacles,own);
    const delta=target.clone().sub(start), steps=Math.max(1,Math.ceil(delta.length()/.025));
    for(let i=0;i<steps;i++)for(const axis of ['x','z']){
      const old=part.position[axis];
      part.position[axis]+=delta[axis]/steps;
      const next=contacts(part,obstacles,own);
      if(worsens(next,previous))part.position[axis]=old;
      else previous=next;
    }
    const turn=angle-part.rotation.y, turns=Math.max(1,Math.ceil(Math.abs(turn)/.025));
    for(let i=0;i<turns;i++){
      const old=part.rotation.y;
      part.rotation.y+=turn/turns;
      const next=contacts(part,obstacles,own);
      if(worsens(next,previous)){part.rotation.y=old;break}
      previous=next;
    }
    rollChairCasters(part,start,startAngle);
    part.updateWorldMatrix(true,true);
    return part.position.clone().sub(start);
  }

  move.adjust=(part,apply,undo)=>{
    const obstacles=obstacleBoxes(part), before=contacts(part,obstacles);
    apply();
    if(!worsens(contacts(part,obstacles),before))return true;
    undo();
    part.updateWorldMatrix(true,true);
    return false;
  };
  return move;
}
