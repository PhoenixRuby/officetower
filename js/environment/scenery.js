import {celestial,sceneDate,geography} from './astronomy.js';
export const sceneryOptions = ['city','mountains'];
export const normalizeScenery = value => sceneryOptions.includes(value) ? value : 'city';
export const cityStreetLevel = -20;

export function windowExposure(windows,x,z){
  let nearest=Infinity;
  for(const window of windows){
    const along=window.axis==='x'?x-window.x:z-window.z;
    const across=window.axis==='x'?z-window.z:x-window.x;
    nearest=Math.min(nearest,Math.hypot(Math.max(0,Math.abs(along)-window.length/2),across));
  }
  const t=Math.min(1,Math.max(0,(3.5-nearest)/2.2));
  return t*t*(3-2*t);
}

export function sceneryBackground(T) {
  let windows=[], overview=true, viewer=null;
  const rows=new Uint8Array(128*4);const skyMask=new T.DataTexture(rows,1,128,T.RGBAFormat);skyMask.minFilter=skyMask.magFilter=T.LinearFilter;skyMask.needsUpdate=true;
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,fog:false,
    uniforms:{
      sunDir:{value:new T.Vector3()},moonDir:{value:new T.Vector3()},meteorDir:{value:new T.Vector3()},meteorEnd:{value:new T.Vector3()},effects:{value:new T.Vector3(1,1,1)},meteorAlpha:{value:0},inverseProjection:{value:new T.Matrix4()},
      cameraWorld:{value:new T.Matrix4()},
      context:{value:0},preset:{value:0},night:{value:0},windowLight:{value:0},skyMask:{value:skyMask},strength:{value:.6},cityVisibility:{value:0},
      districtOrigin:{value:new T.Vector2()},blockWidth:{value:52},altitude:{value:0}
    },
    vertexShader:`
      varying vec2 screen;
      void main(){
        screen=position.xy;
        gl_Position=vec4(screen,1.,1.);
      }
    `,
    fragmentShader:`
      varying vec2 screen;
      uniform mat4 inverseProjection,cameraWorld; uniform vec3 sunDir,moonDir,meteorDir,meteorEnd,effects; uniform float meteorAlpha;
      uniform int preset;
      uniform float context;
      uniform sampler2D skyMask;
      uniform float windowLight;
      uniform float night,strength,cityVisibility,blockWidth,altitude;
      uniform vec2 districtOrigin;
      const float streetLevel=${cityStreetLevel}.0;
      float rand(float x){return fract(sin(x*127.1)*43758.5453);}
      // Stable two-dimensional hash, independent of camera and large sine arguments.
      float starHash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float ridge(float x,float count){
        float idx=floor(x*count), f=fract(x*count);
        return mix(rand(mod(idx,count)),rand(mod(idx+1.,count)),smoothstep(0.,1.,f));
      }
      vec2 streetCoord(vec2 p){return mod(p,blockWidth)-blockWidth*.5;}
      vec3 streetGround(vec2 p){
        vec2 block=abs(streetCoord(p));
        float across=min(block.x,block.y),along=max(block.x,block.y);
        float asphalt=1.-smoothstep(5.55,5.75,across);
        float sidewalk=1.-smoothstep(8.20,8.43,across);
        float planting=(1.-smoothstep(9.6,9.85,across))*smoothstep(8.0,8.35,across);
        vec2 parcel=floor(p/blockWidth+.5);
        float plaza=rand(parcel.x*7.+parcel.y*17.);
        vec3 land=mix(vec3(.49,.51,.47),vec3(.27,.43,.20),step(.82,plaza));
        if(max(abs(parcel.x),abs(parcel.y))<.5){
          float court=1.-smoothstep(15.8,16.1,length(p*vec2(.88,1.03)));
          land=mix(land,vec3(.55,.54,.50),court);
        }
        land=mix(land,vec3(.56,.56,.52),sidewalk);
        land=mix(land,vec3(.24,.39,.17),planting);
        land=mix(land,vec3(.125,.147,.164),asphalt);
        float cleanLane=smoothstep(7.5,8.3,along);
        float lane=1.-smoothstep(.09,.17,abs(across-2.78));
        float dashes=step(.54,fract(along/5.6));
        float center=1.-smoothstep(.045,.105,abs(across-.18));
        land=mix(land,vec3(.65,.66,.61),lane*dashes*cleanLane*.76);
        land=mix(land,vec3(.76,.57,.24),center*cleanLane*.85);
        float crossing=(1.-smoothstep(.70,.84,abs(along-5.95)))
          *step(.48,fract(across*1.23))*(1.-smoothstep(4.9,5.18,across));
        land=mix(land,vec3(.87,.87,.80),crossing*.87);
        return land;
      }
      vec2 treeSpot(vec2 p){
        vec2 local=streetCoord(p);
        vec2 crossing=(floor(p/blockWidth)+.5)*blockWidth;
        bool alongZ=abs(local.x)<abs(local.y);
        float across=alongZ?local.x:local.y;
        float along=alongZ?local.y:local.x;
        float index=clamp(floor((abs(along)-11.6)/11.2+.5),0.,floor((blockWidth*.5-11.6)/11.2));
        float position=(along<0.?-1.:1.)*(11.6+index*11.2);
        float roadside=(across<0.?-1.:1.)*8.75;
        vec2 result=crossing+(alongZ?vec2(roadside,position):vec2(position,roadside));
        float id=dot(result,vec2(.97,1.29));
        return result+vec2(rand(id+3.)-.5,rand(id+11.)-.5)*.65;
      }
      float treeSilhouette(vec3 eye,vec3 ray,vec3 center,vec3 size){
        vec3 start=(eye-center)/size, travel=ray/size;
        float b=dot(start,travel), a=dot(travel,travel);
        float h=b*b-a*(dot(start,start)-1.);
        return h>0.?(-b-sqrt(h))/a:-1.;
      }
      void drawTree(vec3 eye,vec3 ray,vec2 spot,inout float nearT,inout vec3 color){
        float id=dot(spot,vec2(.97,1.29));
        float growth=.86+.31*rand(id);
        vec2 offset=eye.xz-spot;
        float a=dot(ray.xz,ray.xz), b=dot(offset,ray.xz), radius=.22*growth;
        float discriminant=b*b-a*(dot(offset,offset)-radius*radius);
        if(discriminant>0.&&a>.00001){
          float cut=(-b-sqrt(discriminant))/a;
          float y=eye.y+cut*ray.y-streetLevel;
          if(cut>0.&&cut<nearT&&y>=0.&&y<=4.4*growth){
            nearT=cut;
            vec2 ring=normalize(eye.xz+ray.xz*cut-spot);
            color=vec3(.23,.15,.095)*(.81+.18*ring.x);
          }
        }
        float crownT=(streetLevel+4.9*growth-eye.y)/ray.y;
        if(crownT<=0.||distance((eye+ray*crownT).xz,spot)>5.3)return;
        float angle=rand(id+8.)*6.2831853;
        for(int i=0;i<7;i++){
          float branch=float(i), w=angle+branch*1.256637;
          float sides=step(.5,branch)*step(branch,5.5);
          float reach=sides*(1.12+.60*rand(id+branch+14.))*growth;
          vec2 shift=vec2(cos(w),sin(w))*reach;
          float height=(4.78-sides*(.25+.82*rand(id+branch+21.))+step(5.5,branch)*1.18)*growth;
          vec3 center=vec3(spot.x+shift.x,streetLevel+height,spot.y+shift.y);
          float spread=(1.88-sides*.53-step(5.5,branch)*.56)*growth;
          vec3 size=vec3(spread,spread*(.72+.30*rand(id+branch)),spread*.88);
          float cut=treeSilhouette(eye,ray,center,size);
          if(cut<=0.||cut>=nearT)continue;
          nearT=cut;
          vec3 p=eye+ray*cut;
          vec3 normal=normalize((p-center)/(size*size));
          vec3 overall=normalize((p-vec3(spot.x,streetLevel+4.4*growth,spot.y))/vec3(2.7,2.15,2.7));
          float sun=max(0.,dot(normalize(mix(overall,normal,.44)),normalize(vec3(-.55,.80,.4))));
          float leaf=rand(dot(floor(p*5.),vec3(.127,.313,.479))+id);
          vec3 shade=mix(vec3(.062,.133,.048),vec3(.134,.238,.065),rand(id+7.));
          vec3 green=mix(vec3(.205,.357,.081),vec3(.27,.411,.123),rand(id+4.));
          color=mix(shade,green,.16+sun*.73)*(.84+leaf*.28);
        }
      }
      vec3 city(vec3 color,vec3 ray){
        if(cityVisibility<.001||ray.y>=-.003)return color;
        vec3 eye=cameraWorld[3].xyz;
        eye.xz-=districtOrigin;eye.y+=altitude;
        if(eye.y<=streetLevel)return color;
        float distanceToGround=(streetLevel-eye.y)/ray.y;
        float nearT=distanceToGround;
        vec2 groundPoint=(eye+ray*nearT).xz;
        vec3 land=streetGround(groundPoint);
        vec2 shadowPoint=groundPoint+vec2(1.32,-.96);
        vec2 shadowTree=treeSpot(shadowPoint);
        vec2 shadowDelta=shadowPoint-shadowTree;
        float shadow=(1.-smoothstep(1.40,2.85,length(shadowDelta*vec2(.90,1.12))));
        vec3 buildingColor=land*(1.-shadow*.27);
        float crownT=(streetLevel+4.9-eye.y)/ray.y;
        vec2 crownSpot=treeSpot((eye+ray*crownT).xz), groundSpot=treeSpot(groundPoint);
        drawTree(eye,ray,crownSpot,nearT,buildingColor);
        if(distance(crownSpot,groundSpot)>1.)drawTree(eye,ray,groundSpot,nearT,buildingColor);
        vec3 inverseRay=vec3(
          1./(abs(ray.x)<.00001?.00001:ray.x),
          1./ray.y,
          1./(abs(ray.z)<.00001?.00001:ray.z)
        );
        for(int i=0;i<15;i++){
          float id=float(i), row=step(8.,id), sector=id-row*8.;
          float angle=sector*.785398+row*.39;
          vec2 block=floor(vec2(cos(angle),sin(angle))*(1.+row)+.5);
          vec2 center=block*blockWidth+vec2(rand(id+2.)-.5,rand(id+13.)-.5)*12.;
          vec2 span=vec2(4.5+rand(id+3.)*3.2,4.0+rand(id+7.)*3.6);
          float roof=-14.+rand(id+11.)*8.;
          vec3 lower=vec3(center.x-span.x,streetLevel,center.y-span.y);
          vec3 upper=vec3(center.x+span.x,roof,center.y+span.y);
          vec3 a=(lower-eye)*inverseRay, b=(upper-eye)*inverseRay;
          vec3 entry=min(a,b), exit=max(a,b);
          float t=max(max(entry.x,entry.y),entry.z);
          if(t>0.&&t<=min(min(exit.x,exit.y),exit.z)&&t<nearT){
            nearT=t;
            vec3 hit=eye+ray*t;
            float roofFace=step(max(entry.x,entry.z),entry.y);
            float rows=step(.44,fract((hit.y-streetLevel)*.69));
            float cols=step(.31,fract((hit.x+hit.z)*.59));
            vec3 wall=mix(vec3(.53,.57,.55),vec3(.36,.42,.43),rand(id+41.));
            wall=mix(wall,vec3(.24,.34,.37),rows*cols*.45);
            vec2 rooftop=abs((hit.xz-center)/span);
            float rim=smoothstep(.83,.88,max(rooftop.x,rooftop.y));
            float nightRow=(hit.y-streetLevel)*.345;
            float nightCol=(hit.x+hit.z)*.295;
            float nightWindows=step(.44,fract(nightRow))*step(.31,fract(nightCol));
            wall=mix(wall,vec3(1.,.68,.30),windowLight*nightWindows*step(.80,rand(floor(nightRow)*13.+floor(nightCol)+id))*.85);buildingColor=mix(wall,mix(vec3(.71,.71,.65),vec3(.59,.61,.59),rim),roofFace);
          }
        }
        buildingColor=mix(buildingColor,buildingColor*vec3(.25,.37,.54),night);
        float clear=smoothstep(.008,.13,-ray.y);
        return mix(color,buildingColor,clear*cityVisibility);
      }
      vec3 mountain(vec3 color,float x,float y){
        for(int i=0;i<3;i++){
          float layer=float(i), u=fract(x+layer*.14);
          float high=-.045+.24*ridge(u,9.+layer*4.)+.065*ridge(u,37.)+.025*ridge(u,81.)-layer*.05;
          float mask=(1.-smoothstep(high-.003,high+.003,y))*smoothstep(-.36,-.12,y);
          vec3 paint=mix(vec3(.46,.62,.67)-vec3(.048,.039,.015)*layer,vec3(.07,.105,.16),night);
          color=mix(color,paint,mask*(.44+layer*.11)*strength);
        }
        return color;
      }
      void main(){
        vec4 ray=inverseProjection*vec4(screen,1.,1.);
        vec3 direction=normalize(mat3(cameraWorld)*ray.xyz);
        float x=fract(atan(direction.z,direction.x)/6.2831853+.5), y=direction.y;
        float skyNight=texture2D(skyMask,vec2(.5,clamp(screen.y*.5+.5,0.,1.))).r;
        vec3 sky=mix(vec3(.095,.35,.72),vec3(.006,.023,.075),skyNight);
        vec3 haze=mix(vec3(.86,.91,.92),vec3(.014,.024,.055),skyNight);
        vec3 ground=mix(vec3(.82,.85,.85),vec3(.075,.097,.145),skyNight);
        float dayGradient=max(smoothstep(-.015,.48,y),smoothstep(.02,.92,screen.y)*.92);
        vec3 color=mix(haze,sky,mix(dayGradient,smoothstep(-.015,.68,y),skyNight));
        color=mix(color,ground,smoothstep(.02,.57,-y)*mix(1.-smoothstep(-.1,.85,screen.y),1.,skyNight));
        if(y>0.){
          float sd=length(direction-sunDir),md=length(direction-moonDir);
          float sun=effects.x*step(0.,sunDir.y)*(1.-skyNight);
          color+=sun*(vec3(1.,.78,.43)*exp(-sd*sd*500.)*.22+vec3(1.,.92,.72)*(1.-smoothstep(.009,.012,sd)));
          vec3 tangent=direction-moonDir*dot(direction,moonDir);
          vec3 normal=normalize(moonDir*sqrt(max(0.,1.-dot(tangent,tangent)/.000196))+tangent/.014);
          float phase=smoothstep(-.05,.05,dot(normal,-sunDir));
          color+=effects.x*step(0.,moonDir.y)*(1.-smoothstep(.013,.014,md))*phase*mix(.25,.85,skyNight)*vec3(.8,.9,1.);
          // Equal-area hemisphere: azimuth and sin(elevation). Jitter each cell.
          vec2 cell=vec2(x*320.,y*64.);
          vec2 id=floor(cell), uv=fract(cell);
          float seed=starHash(id);
          vec2 center=.2+.6*vec2(starHash(id+vec2(17.,31.)),starHash(id+vec2(53.,11.)));
          float radius=mix(.035,.085,starHash(id+vec2(9.,71.)));
          float star=step(.91,seed)*(1.-smoothstep(radius*.35,radius,length(uv-center)));
          float brightness=mix(.16,.72,pow(starHash(id+vec2(81.,19.)),3.));
          color+=effects.y*skyNight*star*brightness*smoothstep(.035,.35,y);
          vec3 seg=meteorEnd-meteorDir;float q=clamp(dot(direction-meteorDir,seg)/max(dot(seg,seg),.000001),0.,1.);
          float streak=1.-smoothstep(.0006,.0025,length(direction-meteorDir-seg*q));color+=effects.z*skyNight*meteorAlpha*streak*q*vec3(.8,.9,1.);
        }
        if(preset==0){if(context<.5)color=city(color,direction);else {float band=exp(-pow((y-.025)*15.,2.));color=mix(color,vec3(.32,.12,.15),skyNight*band*.42);}}
        else color=mountain(color,x,y);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);
  mesh.frustumCulled=false;
  mesh.renderOrder=-10000;
  mesh.raycast=()=>{};
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    material.uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
    material.uniforms.cameraWorld.value.copy(camera.matrixWorld);
    const e=camera.matrixWorld.elements;
    const exposure=Math.max(windowExposure(windows,e[12],e[14]),viewer?windowExposure(windows,viewer.x,viewer.z):0);
    material.uniforms.cityVisibility.value=material.uniforms.preset.value!==0 ? 0 :
      overview?1:exposure;
    material.uniformsNeedUpdate=true;
  };
  let geo=geography(), lastMinute=-1,lastMode='', next=30,elapsed=0,burst=0,meteor=null;
  return {
    mesh,
    setGeography(g){geo=geography(g);lastMinute=-1;},
    tickSky(dt,mode){const u=material.uniforms,now=new Date(),minute=Math.floor(now.getTime()/60000);let changed=false;
      if(minute!==lastMinute||mode!==lastMode){lastMinute=minute;lastMode=mode;const c=celestial(sceneDate(now,geo,mode),geo);u.sunDir.value.fromArray(c.sun);u.moonDir.value.fromArray(c.moon);changed=true;}
      const flags=['celestial','stars','meteors'].map(k=>localStorage.getItem('office-sky-'+k)!=='off'?1:0);if(flags.some((v,i)=>v!==u.effects.value.getComponent(i))){u.effects.value.fromArray(flags);changed=true;}
      if(u.night.value<.5||!flags[2]){if(u.meteorAlpha.value){u.meteorAlpha.value=0;changed=true;}meteor=null;return changed;}
      elapsed+=dt;if(elapsed>=next&&!meteor){if(Math.random()<.06)burst=20+Math.random()*20;const a=Math.random()*Math.PI*2;meteor={a,y:.25+Math.random()*.55,t:0};next=elapsed+(burst>0?1+Math.random()*2:30+Math.random()*90);}
      burst=Math.max(0,burst-dt);if(meteor){meteor.t+=dt;const {a,y,t}=meteor;const v=(k)=>new T.Vector3(Math.cos(a+k),y-k*.45,Math.sin(a+k)).normalize();u.meteorDir.value.copy(v(t*.35-.13));u.meteorEnd.value.copy(v(t*.35));u.meteorAlpha.value=Math.sin(Math.PI*Math.min(1,t/1.2));changed=true;if(t>=1.2)meteor=null;}return changed;
    },
    configure(preset,sky,edges=[],bounds,altitude=0){
      material.uniforms.altitude.value=altitude;
      material.uniforms.preset.value=sceneryOptions.indexOf(normalizeScenery(preset));
      material.uniforms.night.value=Number(sky==='night');
      windows=edges.filter(edge=>edge.type==='window');
      if(bounds){
        material.uniforms.districtOrigin.value.set((bounds.minX+bounds.maxX)/2,(bounds.minZ+bounds.maxZ)/2);
        material.uniforms.blockWidth.value=Math.max(52,Math.max(bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ)+31);
      }
    },
    blend(t,l=t,values){material.uniforms.night.value=t;material.uniforms.windowLight.value=l;for(let i=0;i<128;i++){rows[i*4]=Math.round(255*(values?.[i]??t));rows[i*4+3]=255;}skyMask.needsUpdate=true;},
    setContext(active){material.uniforms.context.value=Number(active)},
    setOverview(active){overview=active;material.uniforms.strength.value=active?.48:.88},
    setViewer(position){viewer=position}
  };
}
