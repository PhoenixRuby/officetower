import {chairSettings} from './state.js';
const headrests=new WeakMap();
export function bindChair(chair,part){headrests.set(chair,chair.children.filter(p=>p.userData.detachableHeadrest));applyChairSettings(chair,part);return chair;}
export function applyChairSettings(chair,part) {
  const {headrest,seatHeight}=chairSettings(part);
  const lift=seatHeight-.49;
  for(const object of headrests.get(chair)){
    if(headrest && object.parent!==chair)chair.add(object);
    else if(!headrest && object.parent===chair)chair.remove(object);
  }
  for(const object of chair.children){
    if(object.userData.seatRestY!==undefined) object.position.y=object.userData.seatRestY+lift;
  }
  const rod=chair.getObjectByName('telescoping piston');
  const length=.147+lift;
  rod.scale.y=length;
  rod.position.y=.24+length/2;
}

export function rollChairCasters(chair, start, startAngle) {
  if (chair.userData.movablePart !== 'chair') return;
  const axis = chair.position.clone().set(0,1,0);
  for (const caster of chair.children) {
    if (caster.name !== 'swivel caster') continue;
    const before=caster.position.clone().applyAxisAngle(axis,startAngle).add(start);
    const after=caster.position.clone().applyAxisAngle(axis,chair.rotation.y).add(chair.position);
    const delta=after.sub(before).applyAxisAngle(axis,-chair.rotation.y);
    const travel=Math.hypot(delta.x,delta.z);
    if(travel<1e-6) continue;
    caster.rotation.y=Math.atan2(delta.x,delta.z);
    const axle=caster.getObjectByName('rolling axle');
    axle.rotation.x=(axle.rotation.x+travel/.031)%(2*Math.PI);
  }
}

