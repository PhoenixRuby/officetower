import {wallpaper,meeting} from './meeting.js?v=63.2.28';
import {wallCornerFills,wallDepth} from './wall-joins.js';
import {ends,modelWindowParts,interiorLocalSign} from '../layout/edges.js';
import {entranceDoor} from './entrance-door.js?v=33';
import {config as c} from '../config.js';
export function boundaries(T,edges,wallColor="#eee9df",palette={},changed=()=>{}){const root=new T.Group(), obstacles=[], doors=[];const mat=(color,extra={})=>new T.MeshStandardMaterial({color,...extra});const frame=mat(0xa5aaad),blind=mat(palette.blind||0x747a7c),glass=mat(0xe4e9e9,{transparent:true,opacity:.12,roughness:.15,metalness:.6,envMapIntensity:1.2,depthWrite:false});blind.userData.officeCurtain=true;const exteriorFrame=frame.clone();exteriorFrame.userData.officeExteriorFrame=true;const wallPalette=new Map(), papers=new Map(); const paper=color=>{if(!papers.has(color))papers.set(color,wallpaper(T,color));return papers.get(color)};
function wallFaces(color,axis='x'){
  const key=color+':'+axis;
  if(!wallPalette.has(key)){
    const paint=new T.Color(color);
    const north=mat(paint), east=mat(paint.clone().multiplyScalar(.80));
    const sides=axis==='x'?[east,east,north,north,north,north]:[north,north,north,north,east,east];
    wallPalette.set(key,sides);
  }
  return wallPalette.get(key);
}
function box(g,m,w,h,d,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);if(m.map){const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);uv.setX(i,uv.getX(i)*(face<2?d:w)*8)}}o.position.set(x,y,z);g.add(o);return o}for(const e of edges){const g=new T.Group(), horizontal=e.axis==='x',w=e.length||(e.type==='window'?1:1.6);g.position.set(e.x,0,e.z);g.rotation.y=horizontal?0:Math.PI/2;root.add(g);const h=c.ceiling; if(e.type==='meetingDoor'||e.type==='meetingGlass'){const m=meeting(T,g,e,h,box,paper(wallColor),edges);if(m){doors.push(m);continue}}else if(e.type==='panelWall'){let x=-w/2;for(const part of modelWindowParts(e)){box(g,paper(e.color||wallColor),Math.max(.001,part-.002),h,wallDepth,x+part/2,h/2,0);x+=part}}else if(e.type==='door'){doors.push(entranceDoor(T,g,e,h,box,wallFaces(wallColor,e.axis)));continue}else if(e.type==='pillar'){const d=e.width||.8;box(g,paper(e.color||palette.pillar||"#eee9df"),w,h,d,0,h/2,0);obstacles.push(horizontal?[e.x-w/2,e.z-d/2,e.x+w/2,e.z+d/2]:[e.x-d/2,e.z-w/2,e.x+d/2,e.z+w/2]);continue}else if(e.type==='wall')box(g,wallFaces(e.color||wallColor,e.axis),w,h,wallDepth,0,h/2,0);else if(e.type==='window'){const inside=interiorLocalSign(e);const structuralFrame=(w,h,d,x,y)=>{
  // Split the extrusion at the glazing plane; only the inward half receives office fill.
  box(g,frame,w,h,d/2,x,y,inside*d/4);
  box(g,exteriorFrame,w,h,d/2,x,y,-inside*d/4);
};box(g,glass,Math.max(.01,w-.08),h-.18,.012,0,h/2,0);for(const x of [-w/2,w/2]){const p=ends(e)[x<0?0:1];const shared=edges.slice(0,edges.indexOf(e)).some(o=>o.type==='window'&&o.axis===e.axis&&ends(o).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.001));if(!shared)structuralFrame(.035,h,.065,x,h/2);}for(const y of [.035,h-.035])structuralFrame(w,.07,.065,0,y);const parts=modelWindowParts(e),n=parts.length;let offset=-w/2;for(let i=0;i<n;i++){const pw=parts[i],x=offset+pw/2,bw=Math.max(.005,pw-.035); if(i)structuralFrame(.035,h,.065,offset,h/2);offset+=pw;box(g,frame,bw,.075,.09,x,h-.04,.07*inside);const cloth=box(g,blind,bw,1,.012,x,h-.1,.08*inside),bar=box(g,frame,bw,.025,.025,x,0,.08*inside);const chain=box(g,frame,.009,1.5,.012,x+bw/2-.02,h-.8,.1*inside);e.blinds??=Array(n).fill(.8);function update(){const a=Math.max(.01,Math.min(1,e.blinds[i]??.8)),len=(h-.17)*a;cloth.scale.y=len;cloth.position.y=h-.09-len/2;bar.position.y=h-.09-len;}const action=()=>{e.blinds[i]=((e.blinds[i]??.8)+.25)%1.25;update()};const adjust=dy=>{e.blinds[i]=Math.max(0,Math.min(1,(e.blinds[i]??.8)+dy));update()};cloth.userData.adjust=bar.userData.adjust=chain.userData.adjust=adjust;cloth.userData.action=bar.userData.action=chain.userData.action=action;update()}}else continue;obstacles.push(horizontal?[e.x-w/2,e.z-.06,e.x+w/2,e.z+.06]:[e.x-.06,e.z-w/2,e.x+.06,e.z+w/2]);}for(const {x,z,size,color} of wallCornerFills(edges)){
  box(root,wallFaces(color||wallColor),size,c.ceiling,size,x,c.ceiling/2,z);
  const half=size/2;
  obstacles.push([x-half,z-half,x+half,z+half]);
}
function dispose(){
  const materials=new Set([frame,exteriorFrame,blind,glass,...[...wallPalette.values()].flat()]);
  root.traverse(object=>{
    if(!object.isMesh)return;
    object.geometry.dispose();
    for(const material of [object.material].flat())materials.add(material);
  });
  for(const material of materials){material.map?.dispose();material.dispose();}
}
return {root,dispose,tick(dt){let moved=false;for(const door of doors)moved=door.tick(dt)||moved;if(moved)changed();return moved},get obstacles(){return [...obstacles,...doors.flatMap(door=>door.bounds())]}};}
