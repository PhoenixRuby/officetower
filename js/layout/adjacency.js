import {edges,overlap,point} from './geometry.js';
export function applyAdjacency(items){
 const desks=items.filter(a=>a.addJoin); const used=new Set();
 function join(a,x,z){const k=`${Math.round(x*500)},${Math.round(z*500)}`;if(used.has(k))return;used.add(k);const s=a.root.userData.spec,t=s.rotation*Math.PI/180,dx=x-s.x,dz=z-s.z;a.addJoin(dx*Math.cos(t)-dz*Math.sin(t),dx*Math.sin(t)+dz*Math.cos(t));}
 for(const a of desks){const s=a.root.userData.spec;a.joins.clear();for(const [k,e] of Object.entries(a.edges)){e.g.visible=k!=='extension'||s.extendedDivider===true;e.upper.visible=true;}if(s.extendedDivider){const p=point(s,s.variant==='left'?.6:-.6,.7);join(a,...p);}}
 for(let i=0;i<desks.length;i++)for(let j=i+1;j<desks.length;j++){
 const a=desks[i],b=desks[j],sa=a.root.userData.spec,sb=b.root.userData.spec;
 const ea=edges(sa),eb=edges(sb);
 for(const [ka,pa] of Object.entries(ea))for(const [kb,pb] of Object.entries(eb)){
 const n=overlap(pa,pb);if(n>=.01){const la=Math.hypot(pa[1][0]-pa[0][0],pa[1][1]-pa[0][1]),lb=Math.hypot(pb[1][0]-pb[0][0],pb[1][1]-pb[0][1]);if(n>=Math.min(la,lb)-.002){if(ka!=='back'||kb!=='back'){a.edges[ka].upper.visible=false;b.edges[kb].upper.visible=false}if(la>=lb)b.edges[kb].g.visible=false;else a.edges[ka].g.visible=false;}}
 for(const p of pa)for(const q of pb)if(Math.hypot(p[0]-q[0],p[1]-q[1])<.003 && (ka==='back'||kb==='back'))join(a,...p);
 }
 function ext(s){const x=s.variant==='left'?.6:-.6;return [point(s,x,.7),point(s,x,1.55)];}
 for(const [u,v,sv] of [[a,b,sb],[b,a,sa]])if(u.root.userData.spec.extendedDivider){const p=ext(u.root.userData.spec);for(const [k,q] of Object.entries(edges(sv)))if(overlap(p,q)>.848&&v.edges[k].g.visible&&v.edges[k].upper.visible)u.edges.extension.g.visible=false;}
 if(sa.extendedDivider&&sb.extendedDivider&&overlap(ext(sa),ext(sb))>.848)b.edges.extension.g.visible=false;
 }
}
