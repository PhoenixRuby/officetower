// FBX shoe vertices should follow the foot rather than stretch between foot and leg.
// Preserve a smooth ankle transition and leave all non-foot vertices untouched.
export function stabilizeFootWeights(mesh){
 const g=mesh.geometry, indices=g.getAttribute('skinIndex'), weights=g.getAttribute('skinWeight');
 if(!indices||!weights||!mesh.skeleton)return 0;
 const feet=new Set(mesh.skeleton.bones.map((b,i)=>/^Foot[._]?[LR]$/i.test(b.name)?i:-1).filter(i=>i>=0));
 if(!feet.size)return 0;
 let changed=0;
 for(let i=0;i<weights.count;i++){
  const ids=[indices.getX(i),indices.getY(i),indices.getZ(i),indices.getW(i)];
  const w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)].map(v=>Math.max(0,v));
  const sum=w.reduce((a,b)=>a+b,0);if(!sum)continue;
  const f=ids.findIndex((id,j)=>feet.has(id)&&w[j]/sum>=.5);if(f<0)continue;
  const p=w[f]/sum, t=Math.min(1,Math.max(0,(p-.5)/.3));
  const target=p+(1-p)*t*t*(3-2*t);
  const rest=sum-w[f];
  for(let j=0;j<4;j++)w[j]=j===f?target:rest>0?w[j]/rest*(1-target):0;
  weights.setXYZW(i,...w);changed++;
 }
 if(changed)weights.needsUpdate=true;
 return changed;
}
