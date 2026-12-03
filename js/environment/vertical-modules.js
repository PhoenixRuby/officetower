import {storyHeight,verticalRect} from '../layout/levels.js?v=63.2.65';
import {buildingPerimeter} from './building-body.js';
import {effectiveFootprint} from '../layout/building-footprint.js';

export function verticalModules(T, modules, level, floorCount, travel) {
  const root=new T.Group(), obstacles=[];
  const geometry=new T.BoxGeometry(1,1,1);
  const colors=new Map();
  function block(group,x,y,z,w,h,d,color,action){
    if(!colors.has(color))colors.set(color,new T.MeshStandardMaterial({color,roughness:.72}));
    const box=new T.Mesh(geometry,colors.get(color));
    box.position.set(x,y,z);box.scale.set(w,h,d);group.add(box);
    if(action)box.userData.action=action;
    return box;
  }
  for(const module of modules){
    const part=new T.Group(),{width:w,depth:d,x,z}=module;
    part.position.set(x,0,z);
    root.add(part);
    obstacles.push(verticalRect(module));
    const rise=(offset)=>()=>travel(level+offset,module);
    if(module.type==='elevator'){
      for(const offset of [-1,1])block(part,offset*(w/2-.06),1.40,0,.12,2.8,d,0xb5bdbe);
      block(part,0,1.40,-d/2+.06,w,2.8,.12,0xb5bdbe);
      block(part,0,2.55,d/2-.07,w,.26,.14,0x485960);
      for(const side of [-1,1])block(part,side*w*.22,1.18,d/2-.08,w*.43,2.36,.09,0x798b93);
    }else if(floorCount>1){
      const steps=16,stepDepth=d/steps,stepHeight=storyHeight/steps;
      const sign=level+1<floorCount?1:-1;
      for(let i=0;i<steps;i++){
        const height=sign*(i+1)*stepHeight;
        block(part,0,height-.085,d/2-(i+.5)*stepDepth,w-.095,.17,stepDepth,0xacb2b1);
      }
      for(const side of [-1,1])for(const i of [0,5,10,15])
        block(part,side*(w/2-.045),sign*(i+1)*stepHeight+.37,d/2-(i+.5)*stepDepth,.045,.74,.045,0x50676b);
      for(const side of [-1,1]){
        const rail=block(part,side*(w/2-.045),sign*1.6+.77,0,.047,.05,Math.hypot(d,storyHeight),0x50676b);
        rail.rotation.x=sign*Math.atan2(storyHeight,d);
      }
    }else{
      block(part,0,.055,0,w,.11,d,0xacb2b1);
    }
    const panelX=w/2-.12;
    block(part,panelX,1.13,d/2-.035,.15,.32,.075,0x354852);
    if(level+1<floorCount){
      block(part,panelX,1.22,d/2+.021,.09,.09,.037,0x3b9777,rise(1));
      block(part,panelX,1.25,d/2+.044,.035,.027,.011,0xffffff,rise(1)).rotation.z=Math.PI/4;
    }
    if(level>0){
      block(part,panelX,1.05,d/2+.021,.09,.09,.037,0x416892,rise(-1));
      block(part,panelX,1.02,d/2+.044,.035,.027,.011,0xffffff,rise(-1)).rotation.z=Math.PI/4;
    }
  }
  return {root,obstacles,dispose(){geometry.dispose();for(const material of colors.values())material.dispose()}};
}

export function floorStack(T,floors,active) {
  const points=[];
  for(const floor of floors){
    if(floor.level===active)continue;
    const y=(floor.level-active)*storyHeight;
    for(const [x,z,X,Z] of buildingPerimeter(effectiveFootprint(floor)))points.push(x,y,z,X,y,Z);
  }
  const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
  const material=new T.LineBasicMaterial({color:0x557b86,transparent:true,opacity:.48});
  const root=new T.LineSegments(geometry,material);
  return {root,dispose(){geometry.dispose();material.dispose()}};
}
