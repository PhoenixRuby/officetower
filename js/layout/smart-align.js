// Rectangles in world metres. Axis corrections translate the entire selection.
export function smartAlign(moving, fixed, tolerance, enabled=true){
 const result={dx:0,dz:0,lines:[],gaps:[]};
 for(let axis=0;axis<2;axis++){
  const other=1-axis, lo=axis, hi=axis+2, ol=other, oh=other+2;
  const anchors=r=>[r[lo],(r[lo]+r[hi])/2,r[hi]];
  let best=null; const offer=(d,priority)=>{if(Math.abs(d)<=tolerance&&(!best||Math.abs(d)<Math.abs(best.d)-.00001||(Math.abs(Math.abs(d)-Math.abs(best.d))<.00001&&priority>best.priority)))best={d,priority}};
  const near=(a,b)=>Math.min(a[oh],b[oh])-Math.max(a[ol],b[ol])>.001;
  const gap=(a,b)=>a[hi]<=b[lo]+.00001?{a:a[hi],b:b[lo],cross:(Math.max(a[ol],b[ol])+Math.min(a[oh],b[oh]))/2}:null;
  // Reference gaps between facing, unobstructed edges.
  const nearby=fixed.filter(b=>moving.some(a=>Math.max(a[0]-b[2],b[0]-a[2],a[1]-b[3],b[1]-a[3])<4));const gaps=[];for(const a of nearby)for(const b of nearby){if(a===b||!near(a,b))continue;const g=gap(a,b);if(!g||g.b-g.a<.05)continue;if(nearby.some(r=>r!==a&&r!==b&&r[lo]<g.b-.001&&r[hi]>g.a+.001&&r[ol]<g.cross&&r[oh]>g.cross))continue;gaps.push(g)}
  for(const a of moving)for(const b of nearby){if(Math.max(a[ol]-b[oh],b[ol]-a[oh])>4)continue;for(const x of anchors(a))for(const y of anchors(b))offer(y-x,1);if(!near(a,b))continue;for(const g of gaps){const w=g.b-g.a;if(a[lo]>=b[hi]-.001)offer(b[hi]+w-a[lo],2);if(a[hi]<=b[lo]+.001)offer(b[lo]-w-a[hi],2)}}
  const d=enabled?(best?.d||0):0;result[axis?'dz':'dx']=d;
  const shifted=moving.map(r=>r.map((v,i)=>v+(i%2===axis?d:0)));
  let closest=null;
  for(const a of shifted)for(const b of nearby){if(Math.max(a[ol]-b[oh],b[ol]-a[oh])>4)continue;for(const x of anchors(a))for(const y of anchors(b))if(Math.abs(x-y)<(enabled?.001:tolerance)){if(!result.lines.some(l=>l.axis===axis&&Math.abs(l.at-y)<.001))result.lines.push({axis,at:y,from:Math.min(a[ol],b[ol]),to:Math.max(a[oh],b[oh])})}if(!near(a,b))continue;const g=gap(a,b)||gap(b,a);if(!g||g.b-g.a<.05)continue;if(nearby.some(r=>r!==b&&r[lo]<g.b-.001&&r[hi]>g.a+.001&&r[ol]<g.cross&&r[oh]>g.cross))continue;const w=g.b-g.a;if(!closest||w<closest.b-closest.a)closest=g}
  if(closest){const w=closest.b-closest.a;const ref=gaps.reduce((p,g)=>!p||Math.abs(g.b-g.a-w)<Math.abs(p.b-p.a-w)?g:p,null);const equal=!!ref&&Math.abs(ref.b-ref.a-w)<.001;result.gaps.push({...closest,axis,equal});if(ref&&Math.abs(ref.b-ref.a-w)<Math.max(.3,tolerance*3))result.gaps.push({...ref,axis,equal,reference:true})}
 }
 return result;
}
