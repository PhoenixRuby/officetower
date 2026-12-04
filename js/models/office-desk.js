import {accessory,accessoryTypes} from "./seat-accessories.js";
import {grommetXs,grommetZ,outletOffsets,outletTurn,outletY,outletZ,seatCables} from "./seat-cables.js";
import {makeChair} from "./chair.js";
// Dimensions in metres, derived from v4 (3 old units per metre).
export function deskFactory(T){
 const geometry=new T.BoxGeometry(1,1,1), mats=new Map();
 const footGeometry=new T.LatheGeometry([
   [0,0],[.027,0],[.030,.003],[.030,.009],[.026,.016],
   [.021,.024],[.016,.030],[.015,.033],[.015,.040],[0,.040]
 ].map(([radius,height])=>new T.Vector2(radius,height)),24);
 const material=(color,glass=false)=>{const k=color+':'+glass;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness:.85,transparent:glass,opacity:glass?.55:1,depthWrite:!glass}));return mats.get(k)};
 function box(p,x,y,z,w,h,d,color,glass=false){const m=new T.Mesh(geometry,material(color,glass));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 const joinGeometry=new T.CylinderGeometry(.019,.019,.519,12),capGeometry=new T.SphereGeometry(.019,12,6,0,Math.PI*2,0,Math.PI/2);joinGeometry.userData.sharedChair=capGeometry.userData.sharedChair=true;
 const frame=0xdedfd9,white=0xecece7,top=0xdcded7,gray=0xc7c9ca;
 function divider(p,x,z,length,alongX,extension=false){const g=new T.Group();p.add(g);g.position.set(x,0,z);if(!alongX)g.rotation.y=Math.PI/2;box(g,0,.363,0,length,.674,.019,white);const n=alongX?25:length>1?32:8;const dots=new T.InstancedMesh(geometry,material(white),n*2*2),dummy=new T.Object3D();let di=0;for(const side of [-1,1])for(const center of [.13,.57])for(let i=0;i<n;i++){const cols=Math.ceil(n/2),row=Math.floor(i/cols),col=i%cols;dummy.position.set((col-(cols-1)/2)*Math.min(.045,(length-.12)/cols),center+row*.035,side*.0105);dummy.scale.set(.012,.012,.003);dummy.updateMatrix();dots.setMatrixAt(di++,dummy.matrix);}g.add(dots);const upper=new T.Group();g.add(upper);const frameH=.013, greenH=.29, glassH=.19, bottom=.71-frameH/2;
 const greenBottom=bottom+frameH, middle=greenBottom+greenH, glassBottom=middle+frameH, top=glassBottom+glassH, end=top+frameH;
 box(upper,0,greenBottom+greenH/2,0,length,greenH,.019,0x98a75f);box(upper,0,glassBottom+glassH/2,0,length,glassH,.017,0xb9c5c4,true);for(const y of [bottom+frameH/2,middle+frameH/2,top+frameH/2])box(upper,0,y,0,length,frameH,.024,frame);for(const x of [-length/2+.008,length/2-.008]){box(g,x,.36,0,.022,.68,.022,frame);box(upper,x,(bottom+end)/2,0,.022,end-bottom,.022,frame)}if(extension){const foot=new T.Mesh(footGeometry,material(0x202123));foot.position.set(-length/2+.008,0,0);g.add(foot);}return {g,upper};}
 function create(spec,{wiring=true}={}){const root=new T.Group();root.position.set(spec.x,0,spec.z);root.rotation.y=spec.rotation*Math.PI/180;root.userData.spec=spec;const s=spec.variant==='left'?-1:1;const wing=s*.415;const shape=new T.Shape();shape.moveTo(-.6,0);shape.lineTo(.6,0);shape.lineTo(.6,-.7);shape.lineTo(-.6,-.7);shape.closePath();for(const x of grommetXs){const h=new T.Path();h.absarc(x,-grommetZ,.03,0,Math.PI*2,true);shape.holes.push(h)}const desktop=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:false,curveSegments:24}),material(top));desktop.rotation.x=-Math.PI/2;desktop.position.y=.67;root.add(desktop);box(root,wing,.685,1.125,.37,.03,.85,top);for(const [x,z] of [[-.58,.045],[.58,.045],[-s*.58,.67],[wing-.165,1.52],[wing+.165,1.52]]){box(root,x,.355,z,.038,.63,.04,frame);const foot=new T.Mesh(footGeometry,material(0x202123));foot.position.set(x,0,z);foot.userData.deskFoot=true;root.add(foot)}box(root,wing,.34,1.535,.33,.66,.022,white);
 const edges={back:divider(root,0,0,1.18,true),left:divider(root,-.6,(s===-1?1.55:.7)/2,s===-1?1.55:.7,false),right:divider(root,.6,(s===1?1.55:.7)/2,s===1?1.55:.7,false)};
 const extension=divider(root,-s*.6,1.125,.85,false,true);extension.g.visible=spec.extendedDivider===true;extension.g.userData.extensionDivider=true;edges.extension=extension;
 const joins=new T.Group();root.add(joins);joins.userData.skipCollision=true;
 function addJoin(x,z){const h=.519;const post=new T.Mesh(joinGeometry,material(frame));post.position.set(x,.71+h/2,z);joins.add(post);const cap=new T.Mesh(capGeometry,material(white));cap.position.set(x,1.229,z);joins.add(cap);}
 if(spec.extendedDivider)addJoin(-s*.6,.7);
 // Cable covers and rear power/network sockets.
 const lids=[];
 for(const x of grommetXs){const rim=new T.Mesh(new T.RingGeometry(.027,.035,40),material(0xb4b8b3));rim.rotation.x=-Math.PI/2;rim.position.set(x,.701,grommetZ);root.add(rim);const lid=new T.Mesh(new T.CylinderGeometry(.027,.027,.005,40,1,false,0,Math.PI*1.65),material(0xb4b8b3));lid.position.set(x,.704,grommetZ);lids.push(lid);root.add(lid);lid.userData.grommet=true;lid.userData.action=()=>{lid.rotation.y+=Math.PI/4}}
 const outlets = new T.Group();
 outlets.userData.kickplate = true;
 root.add(outlets);
 box(outlets, 0, outletY - .012, .018, 1.16, .105, .032, 0xd6d7d1);
 const portTypes=spec.outletTypes??['blank','power','blank','blank'];
 for(const [i,x] of [-.43,-.16,.16,.43].entries()){
 const type=portTypes[i];box(outlets,x,outletY,.038,.151,.065,.009,type==='blank'?0xdedfd9:white);
 if(type==='power')for(const offset of outletOffsets){const socket=new T.Group();socket.position.set(x+offset,outletY,outletZ+.001);socket.rotation.z=Math.PI/2;outlets.add(socket);for(const [dx,dy,w,h] of [[-.008,.006,.004,.012],[.008,.006,.004,.012],[0,-.011,.007,.007]])box(socket,dx,dy,0,w,h,.001,0x42494b);}
 else if(type==='network'||type==='phone')box(outlets,x,outletY,outletZ+.001,.023,.021,.002,0x42494b);
 }
 const cab=new T.Group();cab.position.set(s*.137,0,.445);root.add(cab);box(cab,0,.59,0,.397,.025,.467,gray);box(cab,0,.078,0,.397,.018,.467,gray);for(const x of [-.19,.19]){box(cab,x,.33,0,.017,.51,.467,gray);for(const z of [-.17,.17]){const wheel=new T.Mesh(new T.CylinderGeometry(.029,.029,.023,12),material(0x343b42));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.035,z);cab.add(wheel)}}box(cab,0,.33,-.225,.37,.51,.016,gray);
 let y=.09;for(const h of [.185,.15,.15]){const d=new T.Group();cab.add(d);d.position.y=y;const front=box(d,0,h/2,.233,.365,h-.007,.018,0xcbcdd0);box(d,0,.012,0,.34,.016,.42,0x9c9fa0);for(const x of [-.16,.16])box(d,x,.05,0,.014,.08,.42,0x9c9fa0);box(d,0,.05,-.20,.34,.08,.014,0x9c9fa0);const handle=box(d,0,h*.67,.244,.13,.022,.008,0x747b7b);const action=()=>{d.userData.open=!d.userData.open};front.userData.action=handle.userData.action=action;d.userData.tick=()=>{d.position.z+=( (d.userData.open?.263:0)-d.position.z)*.18};box(d,0,.025,0,.21,.012,.297,0xfff9e9);y+=h;}
 const laptop=new T.Group();root.add(laptop);const lx=-s*.09;box(laptop,lx,.707,.47,.367,.012,.247,0xc5c9cd);box(laptop,lx,.715,.44,.32,.004,.13,0x65717c);const keys=new T.InstancedMesh(geometry,material(0x343c45),60),dummy=new T.Object3D();for(let r=0;r<5;r++)for(let k=0;k<12;k++){dummy.position.set(lx-.145+k*.026,.718,.385+r*.023);dummy.scale.set(.021,.003,.018);dummy.updateMatrix();keys.setMatrixAt(r*12+k,dummy.matrix)}laptop.add(keys);box(laptop,lx,.716,.55,.13,.003,.055,0xaeb5ba);const screen=new T.Group();screen.position.set(lx,.724,.35);screen.rotation.x=(90-(spec.parts?.laptop?.lidAngle??105))*Math.PI/180;screen.userData.laptopHinge=true;laptop.add(screen);box(screen,0,.10,0,.367,.20,.009,0x252a30);box(screen,0,.10,.005,.344,.177,.003,0x536c83);box(screen,0,.17,.008,.344,.025,.002,0x8ca8bc);
 box(laptop,lx+.149,.72,.572,.017,.003,.004,0x99a7ba).userData.chargeLight=true;
 laptop.position.set(lx,0,.47);for(const child of laptop.children){child.position.x-=lx;child.position.z-=.47}
 if(spec.id==='desk-001'){box(root,wing,.711,1.12,.21,.022,.297,0xfff9e9);box(root,.24,.704,.48,.054,.006,.086,0xf5f5ef);box(root,.24,.708,.46,.032,.002,.024,0x4e7795)}
 const chair=makeChair(T,spec.parts?.chair);chair.position.set(0,0,1.02);root.add(chair);for(const [k,g] of Object.entries({cabinet:cab,laptop,chair})){g.userData.movablePart=k;g.userData.spec=spec;const p=spec.parts?.[k];if(p?.hidden){root.remove(g);continue}if(p){g.position.x+=p.x||0;g.position.z+=p.z||0;g.rotation.y+=(p.rotation||0)*Math.PI/180}}for(const [k,p] of Object.entries(spec.parts||{})){if(!accessoryTypes[p?.kind]||p.hidden)continue;const g=createAccessory(k,p,spec);root.add(g)}if(wiring)seatCables(T,root,spec,box,material,lids);return {root,edges,joins,addJoin};}
 function createAccessory(k,p,spec){const g=accessory(T,p.kind,box,material,p);g.position.set(p.x??0,p.surface==="under"?0:.7,p.z??.3);g.rotation.y=(p.rotation||0)*Math.PI/180;g.userData.movablePart=k;g.userData.spec=spec;g.userData.surface=p.surface||"top";return g;}
 return {create,createAccessory};
}

