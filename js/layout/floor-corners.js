import {ends,cutsFloor,exteriorSide} from './edges.js';
// Convex exterior corners only: both segments extend away from the exterior quadrant.
export function floorCorners(edges,tolerance=.06){
 const exterior=edges.filter(cutsFloor), result=[];
 for(const a of exterior.filter(e=>e.axis==='x'))for(const b of exterior.filter(e=>e.axis==='z')){
  const sx=exteriorSide(b)==='positive'?1:-1, sz=exteriorSide(a)==='positive'?1:-1;
  const x=b.x,z=a.z;
  if(!ends(a).some(p=>Math.hypot(p[0]-x,p[1]-z)<=tolerance)||!ends(b).some(p=>Math.hypot(p[0]-x,p[1]-z)<=tolerance))continue;
  if((a.x-x)*sx>=0||(b.z-z)*sz>=0)continue;
  result.push([x,z,sx,sz]);
 }
 return result;
}
