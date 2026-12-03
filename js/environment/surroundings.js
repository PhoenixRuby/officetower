// Metre-scale context; one instance batch per material/shape, no per-window lights.
export function createSurroundings(scene,T,renderer){
 const root=new T.Group();root.name='Surrounding context';scene.add(root);
 const mats=[];let seed=621;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mat=(day,night,glow=false)=>{const m=glow?new T.MeshBasicMaterial({color:day}):new T.MeshStandardMaterial({color:day,roughness:.94});mats.push({m,day,night});return m};
 const ground=mat(0x82957b,0x182b32), asphalt=mat(0x535e68,0x172738), pavement=mat(0xb1b6b5,0x354454), stripe=mat(0xd8d5bf,0x777e82), walls=mat(0x899cac,0x263b54), roof=mat(0xadb8bf,0x354960), glass=mat(0x627c91,0x14283f), leaves=mat(0x557b3c,0x203d2b), trunks=mat(0x77634b,0x40352c), pole=mat(0x737f88,0x435366), glow=mat(0xced4d6,0xffc477,true);
 const plaza=mat(0x777f85,0x303943), block=mat(0x9a9c98,0x34404a);
 const plazaMesh=new T.Mesh(new T.BoxGeometry(1,.12,1),plaza);plazaMesh.position.y=-.005;plazaMesh.receiveShadow=true;root.add(plazaMesh);
 const textures=[];
 function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
 function sky(n){const t=canvasTexture(2048,1024,(ctx,w,h)=>{const g=ctx.createLinearGradient(0,0,0,h);for(const [p,c] of (n?[[0,'#081a3b'],[.30,'#234b82'],[.43,'#bd779b'],[.47,'#edaa99'],[.5,'#1a1d3a'],[1,'#1a1d3a']]:[[0,'#317cc0'],[.32,'#85b9e6'],[.5,'#dbeeff'],[1,'#dbeeff']]))g.addColorStop(p,c);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)});t.mapping=T.EquirectangularReflectionMapping;return t;}
 const skies=[sky(false),sky(true)], originalBackground=scene.background, originalEnvironment=scene.environment;
 const mixed=canvasTexture(1024,512,()=>{});mixed.mapping=T.EquirectangularReflectionMapping;let blendValue=0;
 const pmrem=new T.PMREMGenerator(renderer);const envs=skies.map(t=>pmrem.fromEquirectangular(t));pmrem.dispose();
 const noise=canvasTexture(128,128,(ctx,w,h)=>{const im=ctx.createImageData(w,h);for(let i=0;i<im.data.length;i+=4){const v=210+Math.floor(rand()*45);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}ctx.putImageData(im,0,0)});noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(32,32);ground.map=asphalt.map=noise;
 walls.metalness=.7;walls.roughness=.2;glass.metalness=.7;glass.roughness=.2;
 const windows=canvasTexture(256,512,(ctx,w,h)=>{ctx.fillStyle='#101b2d';ctx.fillRect(0,0,w,h);for(let y=5;y<h;y+=10)for(let x=5;x<w;x+=10){const lit=rand()<.27;if(lit){const tone=rand();if((x-5)%20===0&&(y-5)%20===0&&tone<.74){ctx.fillStyle=tone<.37?'#ffd394':'#fff1ce';ctx.fillRect(x,y,8,6)}}}});
 const batches=new Map(),box=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1);
 function add(m,x,y,z,w,h,d,g=box){let a=batches.get(m);if(!a)batches.set(m,a={g,items:[]});a.items.push([x,y,z,w,h,d]);}
 add(ground,0,-.3,0,900,.5,900);
 // A finite street grid, with a clear central block for the editable building.
 for(const k of [-132,-66,66,132]){add(pavement,k,-.035,0,14,.12,420);add(pavement,0,-.035,k,420,.12,14);add(asphalt,k,.04,0,10,.08,420);add(asphalt,0,.04,k,420,.08,10);for(let j=-195;j<200;j+=9){if([-132,-66,66,132].some(v=>Math.abs(j-v)<8))continue;add(stripe,k,.09,j,.12,.015,3);add(stripe,j,.09,k,3,.015,.12)}}
 // Two staggered skyline rings; outer ring hides the ground edge.
 for(let i=0;i<50;i++){const ring=i<20?0:1,j=ring?i-20:i,count=ring?30:20,a=(j+.5*ring)*Math.PI*2/count,r=ring?390:260;const x=Math.cos(a)*r,z=Math.sin(a)*r,w=12+rand()*9,d=12+rand()*9,h=(3+Math.floor(rand()*23))*3.2;add(walls,x,h/2,z,w,h,d);add(roof,x,h+.15,z,w+.2,.3,d+.2);}
 for(const k of [-66,66])for(let j=-180;j<=180;j+=12){if([-132,-66,66,132].some(v=>Math.abs(j-v)<10))continue;for(const s of [-1,1]){for(const [x,z] of [[k+s*9,j],[j,k+s*9]]){add(trunks,x,1.2,z,.35,2.4,.35);add(leaves,x,3.1,z,2.1,2.3,2.1,sphere);if(j%24===0){add(pole,x+2,2.6,z,.12,5.2,.12);add(glow,x+2,5.2,z,.65,.18,.65)}}}}
 // Infill blocks between roads, leaving the central building parcel clear.
 for(const x of [-99,-33,33,99])for(const z of [-99,-33,33,99]){
 if(Math.abs(x)===33&&Math.abs(z)===33)continue;
 add(block,x,-.025,z,49,.1,49);
 for(const dx of [-12,12])for(const dz of [-12,12]){const w=10+rand()*7,d=10+rand()*7,h=(3+Math.floor(rand()*10))*3.2;add(walls,x+dx,h/2,z+dz,w,h,d);add(roof,x+dx,h+.15,z+dz,w+.2,.3,d+.2);}
 }
 for(const k of [-132,132])for(let j=-180;j<=180;j+=24){if([-132,-66,66,132].some(v=>Math.abs(j-v)<10))continue;for(const [x,z] of [[k+7,j],[j,k+7]]){add(pole,x,2.6,z,.12,5.2,.12);add(glow,x,5.2,z,.65,.18,.65);}}
 const driveway=new T.Mesh(new T.BoxGeometry(1,.08,1),asphalt);driveway.receiveShadow=true;root.add(driveway);
 const dummy=new T.Object3D();for(const [m,{g,items}] of batches){const mesh=new T.InstancedMesh(g,m,items.length);items.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=[walls,roof,trunks,leaves].includes(m);root.add(mesh)}
 let night=false;const fog=new T.FogExp2(0xdbeeff,.0025);
 walls.emissiveMap=windows;walls.emissive.setHex(0xffffff);walls.emissiveIntensity=0;
 function setNight(v){night=!!v;blend(Number(night),Number(night));}
 function blend(t,l=t){blendValue=t;for(const {m,day,night:n} of mats)m.color.setHex(day).lerp(new T.Color(n),t);glow.color.setHex(0xced4d6).lerp(new T.Color(3.2,1.8,.65),l);walls.emissiveIntensity=.32*l;fog.color.setHex(0xdbeeff).lerp(new T.Color(0x1a1d3a),t);fog.density=.002+.0015*t;}
 return {root,setNight,blend,setGroundLevel(y,x=0,z=0,w=24,d=24){root.position.set(x,y,z);plazaMesh.scale.set(w+8,1,d+8);driveway.scale.set(5,1,Math.max(1,61-d/2));driveway.position.set(0,.015,(61+d/2)/2)},setVisible(v){root.visible=v;scene.fog=v?fog:null;scene.background=originalBackground;scene.environment=v?envs[0].texture:originalEnvironment},dispose(){scene.remove(root);plazaMesh.geometry.dispose();driveway.geometry.dispose();if(scene.fog===fog)scene.fog=null;for(const m of mats)m.m.dispose();box.dispose();sphere.dispose();textures.forEach(t=>t.dispose());envs.forEach(t=>t.dispose());scene.background=originalBackground;scene.environment=originalEnvironment;}};
}
