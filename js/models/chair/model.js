import * as T from '../../../vendor/three.module.js';
import {chairMaterials} from './materials.js';
export function buildChair(T, quality=0) {
  const chair = new T.Group();
  const {white,black,chrome,fabric,binding,net,hubColor}=chairMaterials(T);
  function mesh(name,geometry,material,x=0,y=0,z=0) {
    const part = new T.Mesh(geometry,material);
    part.name = name;
    part.position.set(x,y,z);
    chair.add(part);
    return part;
  }

  function pad(name,material,x,y,z,w,h,d,r,bevel) {
    const a=w/2-bevel, b=h/2-bevel;
    const shape=new T.Shape();
    shape.moveTo(-a+r,-b);
    shape.lineTo(a-r,-b); shape.quadraticCurveTo(a,-b,a,-b+r);
    shape.lineTo(a,b-r); shape.quadraticCurveTo(a,b,a-r,b);
    shape.lineTo(-a+r,b); shape.quadraticCurveTo(-a,b,-a,b-r);
    shape.lineTo(-a,-b+r); shape.quadraticCurveTo(-a,-b,-a+r,-b);
    const core=d-2*bevel;
    const extruded = new T.ExtrudeGeometry(shape,{depth:core,steps:1,curveSegments:quality===2?1:quality===1?2:5,
      bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:quality?1:3});
    extruded.translate(0,0,-core/2);
    const geometry = new T.BufferGeometry().copy(extruded);
    extruded.dispose();
    const uv = geometry.attributes.uv, points = geometry.attributes.position;
    for(let i=0;i<uv.count;i++) uv.setXY(i,points.getX(i)/w+.5,points.getY(i)/h+.5);
    return mesh(name,geometry,material,x,y,z);
  }

  function rail(name, material, points, width, thickness, closed=false) {
    const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
    const sections = Math.max(quality===2?3:quality===1?5:8,points.length*(quality===2?1:quality===1?2:4)), sides=quality===2?4:quality===1?6:8;
    const vertices=[], normals=[], indices=[];
    const rings=sections+(closed?0:1);
    for(let j=0;j<rings;j++){
      const t=j/sections, center=curve.getPointAt(t), tangent=curve.getTangentAt(t);
      const across=new T.Vector3(-tangent.y,tangent.x,0);
      if(across.lengthSq()<1e-8) across.set(1,0,0);
      across.normalize();
      const normal=tangent.clone().cross(across).normalize();
      for(let i=0;i<sides;i++){
        const a=i*2*Math.PI/sides, c=Math.cos(a), s=Math.sin(a);
        vertices.push(...center.clone().addScaledVector(across,c*width/2).addScaledVector(normal,s*thickness/2).toArray());
        normals.push(...across.clone().multiplyScalar(c/width).addScaledVector(normal,s/thickness).normalize().toArray());
        if(j<sections){
          const k=j*sides+i, next=j*sides+(i+1)%sides;
          const nextRing=((j+1)%rings)*sides;
          indices.push(k,next,nextRing+i,next,nextRing+(i+1)%sides,nextRing+i);
        }
      }
    }
    if(!closed) for(const edge of [0,1]){
      const offset=edge*sections*sides;
      const n=curve.getTangentAt(edge).multiplyScalar(edge?1:-1).toArray();
      const start=vertices.length/3;
      for(let i=0;i<sides;i++){
        vertices.push(...vertices.slice((offset+i)*3,(offset+i+1)*3));
        normals.push(...n);
      }
      for(let i=1;i<sides-1;i++){
        if(edge) indices.push(start,start+i,start+i+1);
        else indices.push(start,start+i+1,start+i);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setIndex(indices);
    return mesh(name,geo,material);
  }

  const seat=pad('seat cushion',fabric,0,.450,-.004,.49,.48,.085,.042,.022);
  seat.rotation.x=-Math.PI/2;

  // The chair faces -Z. The lumbar curve projects forward, while the shoulders lean back.
  const backDepth=(x,t) => .215+.083*t-.060*Math.exp(-((t-.28)**2)/.035)-.038*(x/.245)**2;
  const backWidth=t => .201+.045*t-.013*Math.sin(Math.PI*t);
  const backPoint=(u,t,offset=0) => {
    const x=u*backWidth(t);
    return [x,.51+.557*t+.042*u*u*(1-t)**3+.008*u*u,backDepth(x,t)+offset];
  };
  const positions=[], uv=[], faces=[], span=quality===2?4:quality===1?8:18, rise=quality===2?6:quality===1?12:24;
  for(let j=0;j<=rise;j++) for(let i=0;i<=span;i++){
    const t=j/rise, u=2*i/span-1;
    const cornerTrim=.045*Math.max(0,1-Math.min(t,1-t)/.045);
    positions.push(...backPoint(u*(1-cornerTrim),t,-.009));
    uv.push(i/span,j/rise);
    if(j<rise&&i<span){
      const k=j*(span+1)+i;
      faces.push(k,k+1,k+span+1,k+1,k+span+2,k+span+1);
    }
  }
  const back=new T.BufferGeometry();
  back.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  back.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  back.setIndex(faces);
  back.computeVertexNormals();
  mesh('tensioned mesh back',back,net);
  const acrossBack=(t,offset=.009)=>[-1,-.66,-.33,0,.33,.66,1].map(u=>backPoint(u,t,offset));
  const perimeter=[
    [-.92,0],[-1,.033],[-1,.15],[-1,.35],[-1,.60],[-1,.82],[-1,.965],[-.93,1],
    [-.64,1],[-.32,1],[0,1],[.32,1],[.64,1],[.93,1],
    [1,.965],[1,.82],[1,.60],[1,.35],[1,.15],[1,.033],[.92,0],
    [.64,0],[.32,0],[0,0],[-.32,0],[-.64,0]
  ];
  rail('closed white back frame',white,perimeter.map(([u,t])=>backPoint(u,t,.009)),.039,.039,true);
  rail('closed navy mesh binding',binding,perimeter.map(([u,t])=>backPoint(u,t,-.014)),.019,.016,true);
  rail('lower support arch',white,[backPoint(-.93,.019,.016),[-.16,.519,.246],[-.13,.479,.267],[0,.447,.285],
    [.13,.479,.267],[.16,.519,.246],backPoint(.93,.019,.016)],.026,.031);
  for(const [t,drop] of (quality===2?[]:[[.235,.014],[.274,.018],[.314,.02],[.354,.013]])) {
    const band=acrossBack(t,.019).map(([x,y,z])=>[x,y-drop*(1-(x/.207)**2),z]);
    rail('curved lumbar slat',white,band,.016,.012);
  }

  const stem=rail('headrest adjustment stem',white,[[0,.89,.307],[0,1.06,.317],[0,1.168,.328],[0,1.226,.284]],.047,.029);
  pad('headrest mount',white,0,1.059,.310,.078,.067,.046,.008,.004);
  const head=pad('curved padded headrest',fabric,0,1.228,.246,.322,.160,.088,.029,.023);
  const vertices=head.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++) vertices.setZ(i,vertices.getZ(i)-.022*(vertices.getX(i)/.161)**2);
  head.geometry.computeVertexNormals();
  head.geometry.computeBoundingBox();
  const cradle=rail('headrest rear cradle',white,[[-.163,1.179,.266],[-.161,1.285,.274],[-.106,1.254,.281],
    [0,1.229,.293],[.106,1.254,.281],[.161,1.285,.274],[.163,1.179,.266]],.025,.024);

  for(const side of [-1,1]) {
    const armX=.287*side;
    rail('white armrest stem',white,[[side*.274,.409,.053],[side*.277,.49,.021],
      [side*.280,.573,-.01],[armX,.638,-.039]],.056,.047);
    rail('under-seat arm bracket',black,[[side*.20,.397,.052],[side*.245,.392,.053],
      [side*.274,.405,.053]],.045,.027);
    const trim=pad('white armrest trim',white,armX,.638,-.039,.093,.252,.012,.034,.004);
    trim.rotation.x=-Math.PI/2;
    const arm=pad('rounded black arm pad',black,armX,.650,-.039,.094,.253,.025,.033,.008);
    arm.rotation.x=-Math.PI/2;
  }
  for(const part of [stem,head,cradle])part.userData.detachableHeadrest=true;
  mesh('seat mechanism',new T.CylinderGeometry(.077,.062,.041,16),black,0,.395,0);
  for(const part of chair.children)part.userData.seatRestY=part.position.y;
  mesh('height cylinder',new T.CylinderGeometry(.030,.033,.210,16),chrome,0,.186,0);
  mesh('telescoping piston',new T.CylinderGeometry(.018,.018,1,16),chrome);
  mesh('base hub',new T.CylinderGeometry(.048,.047,.052,14),chrome,0,.085,0);
  const wheel=new T.CylinderGeometry(.031,.031,.021,quality?6:16);
  wheel.rotateZ(Math.PI/2);
  const hub=new T.SphereGeometry(.016,quality?6:10,quality?4:8);
  const cap=new T.CircleGeometry(.019,quality?6:16);

  for(let i=0;i<5;i++){
    const angle=2*Math.PI*i/5, x=Math.sin(angle), z=Math.cos(angle);
    rail('polished base spoke',chrome,[[x*.025,.093,z*.025],[x*.141,.082,z*.141],
      [x*.278,.072,z*.278],[x*.292,.069,z*.292]],.039,.026);
    const caster=new T.Group();
    caster.name='swivel caster';
    caster.position.set(x*.292,0,z*.292);
    caster.rotation.y=angle;
    chair.add(caster);
    const housing=new T.Mesh(hub,black);
    housing.position.y=.058;
    caster.add(housing);
    const axle=new T.Group();
    axle.name='rolling axle';
    axle.position.y=.031;
    caster.add(axle);
    for(const side of [-1,1]) {
      const tire=new T.Mesh(wheel,black);
      tire.name='black twin caster';
      tire.position.x=side*.012;
      axle.add(tire);
      const hubFace=new T.Mesh(cap,hubColor);
      hubFace.position.set(side*.0226,.0035,0);
      hubFace.rotation.y=side*Math.PI/2;
      axle.add(hubFace);
    }
  }
  chair.traverse(part=>{
    if(part.isMesh) part.geometry.userData.sharedChair=true;
  });
  const anchor=new T.Group();anchor.name="seat_anchor";anchor.position.set(0,.49,0);anchor.userData.seatRestY=.49;chair.add(anchor);
  const approach=new T.Group();approach.name="approach_anchor";approach.position.set(0,0,-.55);chair.add(approach);
  return chair;
}


export function createModel(){const root=buildChair(T),roles=chairMaterials(T);root.traverse(o=>{if(o.isMesh){const role=Object.keys(roles).find(k=>roles[k]===o.material);if(!role)throw Error('Unknown chair material');o.userData.materialRole=role;o.material=new T.MeshStandardMaterial({color:o.material.color??0xbfc0c2,roughness:o.material.roughness??.35,metalness:role==='chrome'?.7:0,side:o.material.side});}});return root;}
