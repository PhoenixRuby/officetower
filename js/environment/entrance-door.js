import {interiorLocalSign} from '../layout/edges.js';
import {doorDimensions} from '../layout/door-dimensions.js';
import {wallDepth} from './wall-joins.js';

export function entranceDoor(T, group, edge, ceiling, box, wallMaterial) {
  const width = edge.length, height = Math.min(2.35, ceiling);
  const {jamb, leafWidth, hingeDepth} = doorDimensions(width);
  const inside = interiorLocalSign(edge);
  const stile = Math.min(.052, leafWidth / 4);
  const leafDepth = .10, jambDepth = .16;
  const frame = new T.MeshStandardMaterial({color:0x25262a, roughness:.55});
  const steel = new T.MeshStandardMaterial({color:0xbfc5c8, metalness:.72, roughness:.26});
  const glass = new T.MeshStandardMaterial({color:0xaec2c9, transparent:true, opacity:.24,
    roughness:.13, depthWrite:false});
  const obstacles = [-1, 1].map(side =>
    box(group, frame, jamb, height, jambDepth, side * (width-jamb)/2, height/2, 0));
  const motions=[];
  box(group, frame, width, .055, jambDepth, 0, height-.0275, 0);
  if (ceiling > height) {
    box(group, wallMaterial, width, ceiling-height, wallDepth, 0, (ceiling+height)/2, 0);
  }
  for (const side of [-1, 1]) {
    const pivot = new T.Group();
    pivot.position.x = side * (width / 2 - jamb);
    pivot.position.z = inside * hingeDepth;
    group.add(pivot);
    const center = -side * leafWidth / 2;
    const top = height - .065, bottom = .012;
    const rail = .11;
    const openAngle=side*inside*Math.PI/2;
    let isOpen=false,from=0,to=0,elapsed=0,duration=0;
    const toggle=()=>{
      isOpen=!isOpen;
      from=pivot.rotation.y;
      to=isOpen?openAngle:0;
      elapsed=0;
      const fullSwingSeconds=isOpen?1.15:1.00;
      duration=Math.max(.10,fullSwingSeconds*Math.abs(to-from)/Math.abs(openAngle));
    };
    motions.push(dt=>{
      if(elapsed>=duration)return false;
      elapsed=Math.min(duration,elapsed+dt);
      const t=elapsed/duration;
      pivot.rotation.y=elapsed===duration?to:from+(to-from)*t*t*(3-2*t);
      return true;
    });
    const add = (mat,w,h,d,x,y,z) => {
      const mesh = box(pivot,mat,w,h,d,x,y,z-pivot.position.z);
      mesh.userData.action = toggle;
      return mesh;
    };
    for (const x of [center-(leafWidth-stile)/2, center+(leafWidth-stile)/2])
      add(frame,stile,top-bottom,leafDepth,x,(top+bottom)/2,0);
    for (const y of [bottom+rail/2,top-rail/2])
      add(frame,leafWidth,rail,leafDepth,center,y,0);
    add(glass,leafWidth-2*stile,top-bottom-2*rail,.024,center,(top+bottom)/2,0);
    const handleX = -side * (leafWidth - stile);
    for (const side of [-1,1]) {
      const face = side * leafDepth / 2;
      add(steel, .017, 1.3, .017, handleX, 1.2, face + side * .037);
      for (const y of [.66,1.74]) add(steel,.014,.014,.037,handleX,y,face + side * .0185);
    }
    obstacles.push(pivot);
  }
  return {
    tick(dt){
      let moved=false;
      for(const motion of motions)moved=motion(dt)||moved;
      return moved;
    },
    bounds(){return obstacles.map(object => {
      object.updateWorldMatrix(true, true);
      const {min,max} = new T.Box3().setFromObject(object);
      return [min.x,min.z,max.x,max.z];
    })}
  };
}
