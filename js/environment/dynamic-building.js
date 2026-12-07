import {effectiveFootprint,footprintPerimeter} from '../layout/building-footprint.js';
import {buildingBody,buildingFacadeRuns} from './building-body.js?v=63.1';
import {config} from '../config.js';
import {storyHeight,verticalRect} from '../layout/levels.js?v=63.2.65';

// Rectangle difference preserves holes and non-rectangular floor outlines.
export function subtractRegions(regions,cuts){
  for(const [x,z,X,Z] of cuts)regions=regions.flatMap(r=>{
    const [a,b,c,d]=r,l=Math.max(a,x),t=Math.max(b,z),h=Math.min(c,X),v=Math.min(d,Z);
    if(h-l<1e-7||v-t<1e-7)return [r];
    return [[a,b,l,d],[h,b,c,d],[l,b,h,t],[l,v,h,d]].filter(q=>q[2]-q[0]>1e-7&&q[3]-q[1]>1e-7);
  });
  return regions;
}
export function buildingStories(floors){
  const plans=floors.map(f=>({...f,regions:effectiveFootprint(f)})).sort((a,b)=>a.level-b.level);
  return plans.map((f,i)=>({...f,roof:subtractRegions(f.regions,plans[i+1]?.regions??[]),
    overhang:i?subtractRegions(f.regions,plans[i-1].regions):[],perimeter:footprintPerimeter(f.regions)}));
}
// Split facade runs at configured wall/window endpoints; only actual perimeter is rendered.
export function facadeSections(run,edges=[]){
  const [x,z,X,Z]=run, horizontal=z===Z, at=horizontal?z:x;
  const lo=Math.min(horizontal?x:z,horizontal?X:Z),hi=Math.max(horizontal?x:z,horizontal?X:Z);
  const matches=edges.filter(e=>['wall','window','door','panelWall'].includes(e.type)&&e.axis===(horizontal?'x':'z')&&Math.abs((horizontal?e.z:e.x)-at)<.03).map(e=>({e,a:(horizontal?e.x:e.z)-e.length/2,b:(horizontal?e.x:e.z)+e.length/2})).filter(e=>e.b>lo&&e.a<hi);
  const points=[...new Set([lo,hi,...matches.flatMap(e=>[Math.max(lo,e.a),Math.min(hi,e.b)])])].sort((a,b)=>a-b);
  return points.slice(1).map((b,i)=>{const a=points[i],edge=matches.find(e=>e.a<=(a+b)/2&&e.b>=(a+b)/2)?.e;return {a,b,at,horizontal,configured:!!edge,type:edge?.type??'wall',panelWidth:edge?.panelWidth??1};});
}
export function dynamicBuilding(T,floors,active,verticals=[],night=false){
  const root=new T.Group(), full=new T.Group(), cutaway=new T.Group();root.add(full,cutaway);
  const structure=storyHeight-config.ceiling;
  const geometry=new T.BoxGeometry(1,1,1), materials=[], facades=[], moods=[];
  const mat=(color,nightColor)=>{const m=new T.MeshStandardMaterial({color:night?nightColor:color,roughness:.85});materials.push(m);moods.push([m,new T.Color(color),new T.Color(nightColor)]);return m;};
  const infill=new T.MeshBasicMaterial({color:night?0x394c60:0x8296a4});materials.push(infill);moods.push([infill,new T.Color(0x8296a4),new T.Color(0x394c60)]);
  const slab=mat(0xb9b9b1,0x303942),roof=mat(0xaaa9a0,0x252e38),parapet=mat(0xd3d1c6,0x343e49),cap=mat(0x999d98,0x404b56),shaft=mat(0xd0cec3,0x303a45);
  function box(group,m,x,y,z,w,h,d){if(w<1e-7||d<1e-7)return;const mesh=new T.Mesh(geometry,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);if(m===infill)mesh.userData.exteriorSkin=true;return mesh;}
  const stories=buildingStories(floors);
  for(const f of stories){
    const y=(f.level-active)*storyHeight, top=y+storyHeight, group=new T.Group(), roofs=new T.Group();
    for(const [x,z,X,Z] of f.regions)box(group,slab,(x+X)/2,y-structure/2,(z+Z)/2,X-x,structure,Z-z);
    const facade=buildingBody(T,f.regions,night,storyHeight,!f.placeholder,null,0,f.level);facade.position.y=y;group.add(facade);facades.push(facade);
    if(!f.placeholder){
      for(const run of f.perimeter)for(const s of facadeSections(run,f.edges??[])){
        const len=s.b-s.a,mid=(s.a+s.b)/2;
        const x=s.horizontal?mid:s.at,z=s.horizontal?s.at:mid;
        if(!s.configured)box(group,infill,x,y+config.ceiling/2,z,s.horizontal?len:.12,config.ceiling,s.horizontal?.12:len);
        else if(s.type==='wall'||s.type==='panelWall'){
          // Exterior-only skin, outside the interior wall; never copied into cutaway.
          const dx=run[2]-run[0],dz=run[3]-run[1],length=Math.hypot(dx,dz);
          const offset=.075;
          box(group,infill,x+dz/length*offset,y+config.ceiling/2,z-dx/length*offset,s.horizontal?len:.012,config.ceiling,s.horizontal?.012:len);
        }
      }
    }
    for(const [x,z,X,Z] of f.roof)box(roofs,roof,(x+X)/2,top-structure/2,(z+Z)/2,X-x,structure,Z-z);
    if(f.roof.length){const runs=f===stories.at(-1)?buildingFacadeRuns(f.regions):buildingFacadeRuns(f.roof).filter(([x,z,X,Z])=>f.perimeter.some(([a,b,c,d])=>z===Z?b===d&&Math.abs(z-b)<1e-6&&Math.min(x,X)<Math.max(a,c)&&Math.max(x,X)>Math.min(a,c):a===c&&Math.abs(x-a)<1e-6&&Math.min(z,Z)<Math.max(b,d)&&Math.max(z,Z)>Math.min(b,d)));const trim=buildingBody(T,f.roof,night,storyHeight,true,runs,1.07);trim.position.y=top;roofs.add(trim);facades.push(trim);}
    // Parapets only on exposed exterior perimeter, never along an upper-floor wall.
    for(const [x,z,X,Z] of (f.roof.length?buildingFacadeRuns(f.roof):[])){
      const horizontal=z===Z,midX=(x+X)/2,midZ=(z+Z)/2,len=Math.hypot(X-x,Z-z);
      const upper=stories.find(q=>q.level===f.level+1);
      const covered=upper?.regions.some(([a,b,c,d])=>midX>=a-1e-6&&midX<=c+1e-6&&midZ>=b-1e-6&&midZ<=d+1e-6);
      if(covered)continue;
      box(roofs,parapet,midX,top+.50,midZ,horizontal?len+.18:.18,1,horizontal?.18:len+.18);
      box(roofs,cap,midX,top+1.035,midZ,horizontal?len+.24:.24,.07,horizontal?.24:len+.24);
    }
    if(f===stories.at(-1))for(const v of verticals.filter(v=>v.type==='elevator')){
      const [a,b,c,d]=verticalRect(v);if(subtractRegions([[a,b,c,d]],f.regions).length)continue;
      box(roofs,shaft,v.x,top+.85,v.z,v.width,1.7,v.depth);
      box(roofs,cap,v.x,top+1.77,v.z,v.width+.14,.14,v.depth+.14);
    }
    group.userData.storyLevel=f.level;full.add(group);group.add(roofs);
    if(f.level<active){const copy=group.clone();copy.children.at(-1).visible=false;if(!f.placeholder){const fallback=buildingBody(T,f.regions,night,storyHeight,false,null,0,f.level);fallback.position.y=y;facades.push(fallback);copy.clear();for(const child of group.children)if(child.material===slab)copy.add(child.clone());copy.add(fallback);}cutaway.add(copy);}
    else if(f.level===active){
      // The active floor's structural band belongs to both exterior and cutaway.
      // Do not clone its infill walls or roof into the interior overview.
      const base=new T.Group();
      for(const child of group.children){if(child===facade || child.material===slab)base.add(child.clone());}
      cutaway.add(base);
    }
  }
  full.visible=false;return {root,full,cutaway,blend(t){for(const [m,day,n] of moods)m.color.copy(day).lerp(n,t);for(const f of facades)f.material.uniforms.night.value=t;},dispose(){geometry.dispose();materials.forEach(m=>m.dispose());facades.forEach(m=>m.userData.dispose());}};
}
