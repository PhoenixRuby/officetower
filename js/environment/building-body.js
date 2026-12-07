import {footprintPerimeter} from '../layout/building-footprint.js';
import {neighbors,rect} from '../layout/floor-grid.js';
import {cityStreetLevel} from './scenery.js';

export function buildingPerimeter(cells) {
  if(Array.isArray(cells[0]))return footprintPerimeter(cells);
  const occupied=new Set(cells), sides=[];
  for(const cell of occupied){
    const [x,z,X,Z]=rect(cell);
    const edges=[[x,Z,x,z],[X,z,X,Z],[x,z,X,z],[X,Z,x,Z]];
    neighbors(cell).forEach((other,i)=>{if(!occupied.has(other))sides.push(edges[i])});
  }
  return sides;
}

export function buildingFacadeRuns(cells) {
  const lines=new Map();
  for(const [x,z,X,Z] of buildingPerimeter(cells)){
    const parallelX=z===Z, at=parallelX?z:x;
    const a=parallelX?x:z,b=parallelX?X:Z;
    const direction=Math.sign(b-a),key=`${parallelX},${at.toFixed(7)},${direction}`;
    if(!lines.has(key))lines.set(key,{parallelX,at,direction,ranges:[]});
    lines.get(key).ranges.push([Math.min(a,b),Math.max(a,b)]);
  }
  const runs=[];
  for(const {parallelX,at,direction,ranges} of lines.values()){
    const joined=[];
    for(const [lo,hi] of ranges.sort((a,b)=>a[0]-b[0])){
      const last=joined.at(-1);
      if(last&&lo<=last[1]+1e-6)last[1]=Math.max(hi,last[1]);
      else joined.push([lo,hi]);
    }
    for(const [lo,hi] of joined){
      const [a,b]=direction>0?[lo,hi]:[hi,lo];
      runs.push(parallelX?[a,at,b,at]:[at,a,at,b]);
    }
  }
  return runs;
}

export function buildingBody(T,cells,night,story=null,railsOnly=false,customRuns=null,roofTrimHeight=0, floorSeed=0) {
  const top=0,bottom=cityStreetLevel,lobbyTop=-17.08;
  const vertices=[],facades=[],kinds=[],indices=[];
  const runs=customRuns??buildingFacadeRuns(cells);
  const startTurn=([x,z,X,Z],tx,tz)=>{
    const previous=runs.find(([,,a,b])=>Math.hypot(a-x,b-z)<1e-6);
    return previous?Math.sign((previous[2]-previous[0])*tz-(previous[3]-previous[1])*tx):0;
  };
  const endTurn=([x,z,X,Z],tx,tz)=>{
    const next=runs.find(([a,b])=>Math.hypot(a-X,b-Z)<1e-6);
    return next?Math.sign(tx*(next[3]-next[1])-tz*(next[2]-next[0])):0;
  };
  for(const run of runs){
    const [x,z,X,Z]=run;
    const length=Math.hypot(X-x,Z-z), tx=(X-x)/length,tz=(Z-z)/length;
    const leftTurn=startTurn(run,tx,tz),rightTurn=endTurn(run,tx,tz);
    const shade=.78+.22*Math.max(0,tz*.8+tx*.6);
    function face(kind,corners){
      const i=vertices.length/3;
      for(const [along,height,out] of corners){
        const joint=along===0?-leftTurn*out:along===length?rightTurn*out:0;
        const at=along+joint;
        vertices.push(x+tx*at+tz*out,height,z+tz*at-tx*out);
        facades.push(along,kind===10 ? height/(story-.60) : story ? -1.37+height*2.48/story : height,shade);
        kinds.push(kind);
      }
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    function rail(a,b,high,low,back,front,bevel,kind,edgeKind=kind){
      face(kind,[[a,high-bevel,front],[b,high-bevel,front],[b,low+bevel,front],[a,low+bevel,front]]);
      face(edgeKind,[[a,high,back],[b,high,back],[b,high-bevel,front],[a,high-bevel,front]]);
      face(edgeKind,[[a,low+bevel,front],[b,low+bevel,front],[b,low,back],[a,low,back]]);
      for(const edge of [a,b]){
        face(edgeKind,[[edge,high,back],[edge,high-bevel,front],[edge,low+bevel,front],[edge,low,back]]);
      }
    }
    if(story){
      const structure=.60;
      if(!railsOnly)face(10,[[0,story-structure,0],[length,story-structure,0],[length,0,0],[0,0,0]]);
      // Origin is the finished floor: all trim stays below it.
      const high=-.012, pitch=.077;
      rail(0,length,0,-structure,0,.28,.002,4);
      rail(0,length,-.535,-.585,0,.345,.012,4);
      if(roofTrimHeight>0)rail(0,length,roofTrimHeight,-.535,.18,.28,.008,4);
      for(let slat=-Math.floor((roofTrimHeight+.012)/pitch);slat<8;slat++){
        const y=high-slat*pitch;
        rail(0,length,y,y-.043,.29,.39,.006,3,5);
      }
      continue;
    }
    const segments=length>=18?
      [[0,.47,0],[.47,.60,2],[.60,.89,0],[.89,.96,1],[.96,1,0]]:
      length>=8?[[0,.58,0],[.58,.69,2],[.69,1,0]]:[[0,1,0]];
    for(const [left,right,kind] of segments){
      const a=left*length,b=right*length, inset=kind===2?-.68:0;
      face(kind,[[a,top,inset],[b,top,inset],[b,lobbyTop,inset],[a,lobbyTop,inset]]);
      if(inset){
        for(const edge of [a,b])face(2,[[edge,top,0],[edge,top,inset],[edge,lobbyTop,inset],[edge,lobbyTop,0]]);
      }
      for(let level=0;level<7;level++){
        const high=-16.25+level*2.48;
        if(kind===2){
          rail(a,b,high-.16,high-.49,inset,.075,.053,4);
          continue;
        }
        rail(a,b,high-.80,high-1.02,inset,.345,.026,4);
        for(let slat=0;slat<8;slat++){
          const y=high-slat*.104;
          rail(a,b,y,y-.066,.29,.39,.008,3,5);
        }
        const brackets=Math.max(1,Math.ceil((b-a)/1.65));
        for(let i=0;i<=brackets;i++){
          const x=a+(b-a)*i/brackets;
          const left=Math.max(a,x-.018), right=Math.min(b,x+.018);
          face(4,[[left,high,.278],[right,high,.278],[right,high-.81,.278],[left,high-.81,.278]]);
        }
      }
    }
    const glassLine=-Math.min(1.13,length*.17);
    face(6,[[0,lobbyTop,glassLine],[length,lobbyTop,glassLine],[length,bottom,glassLine],[0,bottom,glassLine]]);
    face(8,[[0,lobbyTop,glassLine],[length,lobbyTop,glassLine],[length,lobbyTop,.33],[0,lobbyTop,.33]]);
    const bays=Math.max(1,Math.round(length/4.05));
    const pitch=length/bays;
    for(let i=0;i<=bays;i++){
      const x=i*pitch;
      const half=Math.min(.35,pitch*.115);
      const a=Math.max(0,x-half), b=Math.min(length,x+half);
      const back=glassLine+.12,front=.018;
      face(7,[[a,lobbyTop,front],[b,lobbyTop,front],[b,bottom,front],[a,bottom,front]]);
      for(const edge of [a,b])
        face(7,[[edge,lobbyTop,back],[edge,lobbyTop,front],[edge,bottom,front],[edge,bottom,back]]);
    }
    if(pitch>=2.5){
      const entrance=pitch*.5;
      for(const dx of [-.60,0,.60]){
        const x=entrance+dx;
        face(8,[[x-.018,bottom+2.43,glassLine+.012],[x+.018,bottom+2.43,glassLine+.012],
          [x+.018,bottom+.03,glassLine+.012],[x-.018,bottom+.03,glassLine+.012]]);
      }
      for(const dx of [-.10,.10]){
        const x=entrance+dx;
        face(9,[[x-.012,bottom+1.46,glassLine+.047],[x+.012,bottom+1.46,glassLine+.047],
          [x+.012,bottom+.78,glassLine+.047],[x-.012,bottom+.78,glassLine+.047]]);
      }
      face(8,[[entrance-.61,bottom+2.47,glassLine+.013],[entrance+.61,bottom+2.47,glassLine+.013],
        [entrance+.61,bottom+2.43,glassLine+.013],[entrance-.61,bottom+2.43,glassLine+.013]]);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('facade',new T.Float32BufferAttribute(facades,3));
  geometry.setAttribute('panelKind',new T.Float32BufferAttribute(kinds,1));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{night:{value:Number(night)},floorSeed:{value:floorSeed}},
    vertexShader:`
      attribute vec3 facade;
      attribute float panelKind;
      varying vec3 face;
      varying vec3 viewVector;
      varying float kind;
      void main(){
        face=facade;
        kind=panelKind;
        vec3 world=(modelMatrix*vec4(position,1.)).xyz;
        viewVector=cameraPosition-world;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 face;
      varying vec3 viewVector;
      varying float kind;
      uniform float night;
      uniform float floorSeed;
      void main(){
        float panelType=floor(kind+.5);
        vec2 panel=vec2(face.x/(panelType==1.?.71:.84),(face.y+16.25)/2.48);
        vec2 phase=fract(panel);
        vec2 aa=max(fwidth(panel),vec2(.004));
        float mullion=smoothstep(.037,.037+aa.x,min(phase.x,1.-phase.x));
        float level=smoothstep(.058,.058+aa.y,phase.y)*(1.-smoothstep(.64,.64+aa.y,phase.y));
        float cap=smoothstep(-.18,-.15,face.y);
        vec3 aluminum=mix(vec3(.17,.192,.201),vec3(.064,.087,.12),night);
        vec3 transom=mix(vec3(.095,.125,.143),vec3(.035,.049,.067),night);
        float reflection=smoothstep(-.63,.79,normalize(viewVector).y+.12)-.085*phase.y;
        vec3 reflectedSky=mix(vec3(.225,.395,.555),vec3(.064,.12,.19),night);
        vec3 reflectedStreet=mix(vec3(.042,.111,.185),vec3(.014,.031,.055),night);
        vec3 glass=mix(reflectedStreet,reflectedSky,clamp(.24+.64*reflection,0.,1.));
        if(panelType==1.)glass*=vec3(.88,1.02,1.17);
        if(panelType==2.)glass*=.60;
        vec3 color=mix(transom,glass,mullion*level);
        color=mix(color,mix(transom,aluminum,.60),(1.-mullion)*level);
        float heightFromStreet=face.y-(${cityStreetLevel}.0);
        color=mix(color,mix(vec3(.61,.64,.64),aluminum,night),cap);
        if(panelType==10.){
          float windowIndex=floor(face.x);
          float group=floor((windowIndex+mod(floorSeed,3.))/2.);
          float seed=fract(sin(group*127.1+floorSeed*311.7+face.z*74.7)*43758.5453);
          float drop=floor(seed*6.)/5.;
          float blind=step(1.-drop,face.y)*step(.01,drop);
          float edge=min(fract(face.x),1.-fract(face.x));
          float frame=1.-smoothstep(.018,.028,edge);
          frame=max(frame,1.-smoothstep(.009,.018,min(face.y,1.-face.y)));
          vec3 baseGlass=mix(vec3(.065,.125,.185),vec3(.022,.039,.058),night);
          baseGlass*=.90+.20*reflection;
          baseGlass+=mix(vec3(.025,.045,.065),vec3(.025,.035,.065),night)*reflection;
          vec3 curtain=baseGlass+mix(vec3(.012,.010,.006),vec3(.002,.002,.001),night);
          color=mix(baseGlass,curtain,blind);
          // Unconfigured facade windows remain unlit at night.
          color=mix(color,mix(vec3(.045,.075,.10),vec3(.018,.028,.040),night),frame);
        }else if(panelType==3.||panelType==5.){
          vec3 warm=mix(vec3(.45,.218,.092),vec3(.134,.069,.028),night);
          vec3 lightWood=mix(vec3(.59,.326,.160),vec3(.226,.116,.052),night);
          float slat=floor((mod(-16.25-face.y,2.48)+.009)/.104);
          float g1=face.x*5.2+face.y*260.,g2=face.x*13.-face.y*372.;
          float grain=sin(g1)*.019*(1.-smoothstep(.5,3.14,fwidth(g1)))+sin(g2)*.013*(1.-smoothstep(.5,3.14,fwidth(g2)));
          float joints=1.-smoothstep(.002,.009,abs(fract(face.x/2.2+slat*.12)-.5));
          color=mix(warm,lightWood,.57+.33*sin(slat*5.7+floor(-face.y/2.48)*.91));
          color*=1.+grain-joints*.14;
          if(panelType==5.)color*=.68;
        }else if(panelType==4.)color=mix(vec3(.095,.126,.153),vec3(.041,.055,.071),night);
        else if(panelType==6.){
          float panes=fract(face.x/1.20);
          float framing=smoothstep(.01,.028,min(panes,1.-panes));
          float skyLight=smoothstep(.08,2.65,heightFromStreet);
          vec3 lobbyGlass=mix(vec3(.039,.073,.090),vec3(.124,.213,.255),skyLight);
          lobbyGlass=mix(lobbyGlass,vec3(.103,.086,.055)+skyLight*.04,night);
          color=mix(vec3(.031,.040,.044),lobbyGlass,framing);
        }else if(panelType==7.){
          float grout=1.-smoothstep(.012,.022,abs(fract(heightFromStreet/.79)-.5));
          color=mix(vec3(.34,.355,.35),vec3(.10,.117,.124),night)*(1.-.15*grout);
        }else if(panelType==8.)color=mix(vec3(.052,.068,.076),vec3(.028,.037,.045),night);
        else if(panelType==9.)color=mix(vec3(.54,.56,.55),vec3(.31,.32,.30),night);
        color*=face.z;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.userData.dispose=()=>{geometry.dispose();material.dispose()};
  return mesh;
}
