import {edges,overlap,point} from './geometry.js';
export function applyAdjacency(items){
 const desks=items.filter(a=>a.addJoin); const used=new Set(), supportUsed=new Set(),joinPoints=[];
 function join(a,x,z){const k=`${Math.round(x*500)},${Math.round(z*500)}`;if(used.has(k))return;used.add(k);joinPoints.push([x,z]);const s=a.root.userData.spec,t=s.rotation*Math.PI/180,dx=x-s.x,dz=z-s.z;a.addJoin(dx*Math.cos(t)-dz*Math.sin(t),dx*Math.sin(t)+dz*Math.cos(t));}
 for(const a of desks){const s=a.root.userData.spec;a.joins.clear();a.lowerJunctions?.clear();for(const e of [...Object.values(a.edges),a.frontDivider].filter(Boolean)){for(const r of [...(e.roundedEnds??[]),...(e.upperEnds??[])]){r.end.position.x=r.sign*(e.length/2-.019);r.inset=0;}for(const m of e.upperSpans??[]){m.position.x=0;m.scale.x=e.length-.038;}if(e.lowerTrim){e.lowerBody.position.x=e.lowerTrim.position.x=0;e.lowerBody.scale.x=e.length;e.lowerTrim.scale.x=e.length-.076;}}a.sharedSupports?.clear();for(const p of a.supports??[]){p.leg.visible=p.foot.visible=true;}for(const [k,e] of Object.entries(a.edges)){e.g.visible=k!=='extension'||s.extendedDivider===true;e.upper.visible=true;for(const end of e.ends??[])end.visible=true;}if(s.extendedDivider){const p=point(s,s.variant==='left'?.6:-.6,.7);join(a,...p);}}
 for(let i=0;i<desks.length;i++)for(let j=i+1;j<desks.length;j++){
 const a=desks[i],b=desks[j],sa=a.root.userData.spec,sb=b.root.userData.spec;
 const ea=edges(sa),eb=edges(sb);
 for(const [ka,pa] of Object.entries(ea))for(const [kb,pb] of Object.entries(eb)){
 const n=overlap(pa,pb);if(n>=.01){const la=Math.hypot(pa[1][0]-pa[0][0],pa[1][1]-pa[0][1]),lb=Math.hypot(pb[1][0]-pb[0][0],pb[1][1]-pb[0][1]);if(n>=Math.min(la,lb)-.002){if(ka!=='back'||kb!=='back'){a.edges[ka].upper.visible=false;b.edges[kb].upper.visible=false}if(la>=lb)b.edges[kb].g.visible=false;else a.edges[ka].g.visible=false;if(ka!=='back'&&kb!=='back'){
 const axis=Math.abs(pa[0][0]-pa[1][0])>.01?0:1,other=1-axis;
 const lo=Math.max(Math.min(pa[0][axis],pa[1][axis]),Math.min(pb[0][axis],pb[1][axis])),hi=lo+n;
 for(const d of [a,b])for(const p of d.supports??[]){const w=point(d.root.userData.spec,p.x,p.z);if(Math.abs(w[other]-pa[0][other])<.03&&w[axis]>=lo-.05&&w[axis]<=hi+.05)p.leg.visible=p.foot.visible=false;}
 // Feet inset inside the integrated rounded panel ends.
 for(const v of [lo+.019,hi-.019]){const w=[];w[axis]=v;w[other]=pa[0][other];const key=w.map(x=>Math.round(x*500)).join(',');if(supportUsed.has(key))continue;supportUsed.add(key);const owner=la>=lb?a:b,sp=owner.root.userData.spec,t=sp.rotation*Math.PI/180,dx=w[0]-sp.x,dz=w[1]-sp.z;owner.addSharedSupport?.(dx*Math.cos(t)-dz*Math.sin(t),dx*Math.sin(t)+dz*Math.cos(t));}
 for(const [d,k] of [[a,ka],[b,kb]])for(const end of d.edges[k].ends??[]){const g=d.edges[k].g,sp=d.root.userData.spec,w=point(sp,g.position.x+end.position.x*Math.cos(g.rotation.y),g.position.z-end.position.x*Math.sin(g.rotation.y));if(Math.abs(w[axis]-lo)<.02||Math.abs(w[axis]-hi)<.02)end.visible=false;}
 }}}
 for(const p of pa)for(const q of pb)if(Math.hypot(p[0]-q[0],p[1]-q[1])<.003 && (ka==='back'||kb==='back'))join(a,...p);
 }
 function ext(s){const x=s.variant==='left'?.6:-.6;return [point(s,x,.7),point(s,x,1.55)];}
 for(const [u,v,sv] of [[a,b,sb],[b,a,sa]])if(u.root.userData.spec.extendedDivider){const p=ext(u.root.userData.spec);for(const [k,q] of Object.entries(edges(sv)))if(overlap(p,q)>.848&&v.edges[k].g.visible&&v.edges[k].upper.visible)u.edges.extension.g.visible=false;}
 if(sa.extendedDivider&&sb.extendedDivider&&overlap(ext(sa),ext(sb))>.848)b.edges.extension.g.visible=false;
 }
 // Keep each upper end cap separate from the central connector.
 for(const d of desks)for(const e of Object.values(d.edges)){
 if(!e.g.visible||!e.upper.visible)continue;const g=e.g,s=d.root.userData.spec,c=Math.cos(g.rotation.y),v=Math.sin(g.rotation.y);
 for(const r of e.upperEnds??[]){const x=r.sign*e.length/2,p=point(s,g.position.x+x*c,g.position.z-x*v);const j=joinPoints.find(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.025);if(!j)continue;const delta=(j[0]-p[0])*Math.cos(s.rotation*Math.PI/180+g.rotation.y)-(j[1]-p[1])*Math.sin(s.rotation*Math.PI/180+g.rotation.y);r.inset=Math.max(0,.019-r.sign*delta);r.end.position.x-=r.sign*r.inset;}
 const l=e.upperEnds?.find(r=>r.sign<0)?.inset||0,h=e.upperEnds?.find(r=>r.sign>0)?.inset||0;for(const m of e.upperSpans??[]){m.scale.x=e.length-.038-l-h;m.position.x=(l-h)/2;}
 }
 // Visible lower panel ends: a T junction has three distinct outgoing directions.
 const candidates=[];
 for(const d of desks)for(const e of [...Object.values(d.edges),d.frontDivider].filter(Boolean)){
 if(!e.g.visible||(!e.lowerOnly&&e.upper.visible))continue;
 const s=d.root.userData.spec,g=e.g;
 for(const r of e.roundedEnds??[]){const x=r.sign*e.length/2, c=Math.cos(g.rotation.y),v=Math.sin(g.rotation.y);const p=point(s,g.position.x+x*c,g.position.z-x*v),q=point(s,g.position.x+(x-r.sign*.1)*c,g.position.z-(x-r.sign*.1)*v);candidates.push({d,e,r,p,dir:Math.round(Math.atan2(q[1]-p[1],q[0]-p[0])/(Math.PI/2))%4});}}
 const consumed=new Set();
 for(const a of candidates){if(consumed.has(a))continue;const group=candidates.filter(b=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])<.025);if(new Set(group.map(b=>(b.dir+4)%4)).size<3)continue;for(const b of group)consumed.add(b);
 const x=group.reduce((n,b)=>n+b.p[0],0)/group.length,z=group.reduce((n,b)=>n+b.p[1],0)/group.length;
 const s=a.d.root.userData.spec,t=s.rotation*Math.PI/180,dx=x-s.x,dz=z-s.z;a.d.addLowerJunction(dx*Math.cos(t)-dz*Math.sin(t),dx*Math.sin(t)+dz*Math.cos(t));
 for(const b of group){b.r.inset=.019;b.r.end.position.x-=b.r.sign*.019;const e=b.e,l=e.roundedEnds.find(r=>r.sign<0).inset||0,h=e.roundedEnds.find(r=>r.sign>0).inset||0;e.lowerBody.scale.x=e.length-l-h;e.lowerTrim.scale.x=e.length-.076-l-h;e.lowerBody.position.x=e.lowerTrim.position.x=(l-h)/2;}
 }
}
