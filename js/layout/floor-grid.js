export const base={minX:-7.5,minZ:-4,maxX:6,maxZ:5.5};
export const dx=3.375,dz=9.5/3;
export const initial=()=>Array.from({length:12},(_,i)=>`${i%4},${Math.floor(i/4)}`);
export function grid(d={}){if(d.floorCells)return d.floorCells;const b=d.floorBounds;if(!b)return initial();const a=[];for(let j=Math.floor((b.minZ-base.minZ)/dz);j<Math.ceil((b.maxZ-base.minZ)/dz);j++)for(let i=Math.floor((b.minX-base.minX)/dx);i<Math.ceil((b.maxX-base.minX)/dx);i++)a.push(`${i},${j}`);return a}
export function rect(k){const [i,j]=k.split(',').map(Number);return [base.minX+i*dx,base.minZ+j*dz,base.minX+(i+1)*dx,base.minZ+(j+1)*dz]}
export function neighbors(k){const [i,j]=k.split(',').map(Number);return [[i-1,j],[i+1,j],[i,j-1],[i,j+1]].map(a=>a.join(','))}
export function connected(a){if(!a.length)return false;const seen=new Set([a[0]]);for(const k of seen)for(const n of neighbors(k))if(a.includes(n))seen.add(n);return seen.size===a.length}
export function bounds(a){const r=a.map(rect);return {minX:Math.min(...r.map(v=>v[0])),minZ:Math.min(...r.map(v=>v[1])),maxX:Math.max(...r.map(v=>v[2])),maxZ:Math.max(...r.map(v=>v[3]))}}
export function inside(a,x,z){return a.some(k=>{const r=rect(k);return x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]})}
export function covers(a,r){let area=0;for(const k of a){const b=rect(k);area+=Math.max(0,Math.min(r[2],b[2])-Math.max(r[0],b[0]))*Math.max(0,Math.min(r[3],b[3])-Math.max(r[1],b[1]))}return area>=(r[2]-r[0])*(r[3]-r[1])-1e-6}
