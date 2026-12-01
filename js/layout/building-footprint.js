import {grid,rect,bounds} from './floor-grid.js';
import {cutsFloor,exteriorSide} from './edges.js';
import {floorCorners} from './floor-corners.js';

// Same directional exterior cuts as the floor renderer, without visual seam padding.
export function effectiveFootprint(layout,edges=layout.edges??[]){
  const cells=grid(layout), b=bounds(cells);
  const exterior=edges.filter(e=>['wall','window','door','panelWall'].includes(e.type)&&cutsFloor(e));
  const cuts=exterior.map(e=>{
    const neg=exteriorSide(e)==='negative', h=e.length/2;
    return e.axis==='x'?[e.x-h,neg?b.minZ:e.z,e.x+h,neg?e.z:b.maxZ]:[neg?b.minX:e.x,e.z-h,neg?e.x:b.maxX,e.z+h];
  });
  for(const [x,z,sx,sz] of floorCorners(exterior))cuts.push([sx<0?b.minX:x,sz<0?b.minZ:z,sx<0?x:b.maxX,sz<0?z:b.maxZ]);
  let regions=cells.map(rect);
  for(const [x,z,X,Z] of cuts){
    regions=regions.flatMap(r=>{
      const [a,b,c,d]=r, l=Math.max(a,x),t=Math.max(b,z),h=Math.min(c,X),v=Math.min(d,Z);
      if(h-l<1e-7||v-t<1e-7)return [r];
      return [[a,b,l,d],[h,b,c,d],[l,b,h,t],[l,v,h,d]].filter(q=>q[2]-q[0]>1e-7&&q[3]-q[1]>1e-7);
    });
  }
  return regions;
}

// Split shared edges at every junction; cancel opposite-facing interior segments.
export function footprintPerimeter(regions){
  const lines=new Map();
  for(const [x,z,X,Z] of regions){
    for(const [axis,at,a,b,dir] of [['z',x,z,Z,-1],['z',X,z,Z,1],['x',z,x,X,1],['x',Z,x,X,-1]]){
      const key=axis+','+at.toFixed(7);
      if(!lines.has(key))lines.set(key,{axis,at,events:new Map()});
      const events=lines.get(key).events;
      for(const [p,d] of [[a,dir],[b,-dir]]){const k=+p.toFixed(7);events.set(k,(events.get(k)||0)+d);}
    }
  }
  const result=[];
  for(const {axis,at,events} of lines.values()){
    let sum=0,prev;
    for(const [p,d] of [...events].sort((a,b)=>a[0]-b[0])){
      if(sum&&p-prev>1e-7){const [a,b]=sum>0?[prev,p]:[p,prev];result.push(axis==='x'?[a,at,b,at]:[at,a,at,b]);}
      sum+=d;prev=p;
    }
  }
  return result;
}
