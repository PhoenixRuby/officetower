import {config as c} from '../config.js';
import {surfaceGrid,surfaceOrigin,surfaceSize,woodFallback} from '../layout/floor-surface.js';
import {doorTileColors,doorTileLimit,doorTileSize} from '../layout/door-tiles.js';
export function carpet(T){
const paint=new T.DataTexture(new Uint8Array(surfaceGrid*surfaceGrid*4),surfaceGrid,surfaceGrid);
paint.needsUpdate=true;
const groundData=new T.DataTexture(new Float32Array(4*6*2048),6,2048,T.RGBAFormat,T.FloatType);groundData.needsUpdate=true;
const material=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:T.FrontSide,lights:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),groundData:{value:groundData},groundCount:{value:0},groundMode:{value:0},officeBrightness:{value:1},colorA:{value:new T.Color("#505153")},colorB:{value:new T.Color("#626365")},tileColorA:{value:new T.Color(doorTileColors.tileA)},tileColorB:{value:new T.Color(doorTileColors.tileB)},tileOrigin:{value:new T.Vector2()},tileSize:{value:doorTileSize},surfacePaint:{value:paint},woodColor:{value:new T.Color(woodFallback)},tileRectCount:{value:0},tileRects:{value:Array.from({length:doorTileLimit},()=>new T.Vector4())},count:{value:0},regions:{value:Array.from({length:100},()=>new T.Vector4())},shaftCount:{value:0},shafts:{value:Array.from({length:20},()=>new T.Vector4())},hard:{value:0},edgeFade:{value:4},cornerCount:{value:0},corners:{value:Array.from({length:100},()=>new T.Vector4())},edgeCount:{value:0},edges:{value:Array.from({length:100},()=>new T.Vector4())},clip:{value:0},clipBounds:{value:new T.Vector4()},extent:{value:new T.Vector4(-7.5,-4,6,5.5)},tile:{value:c.carpetTile},origin:{value:new T.Vector2(c.carpetOrigin.x,c.carpetOrigin.z)}},vertexShader:`
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 world;
void main(){
  vec3 transformed=position;
  vec3 transformedNormal=normalMatrix*normal;
  world=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
}`,fragmentShader:`
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform float officeBrightness,officeFill;uniform vec4 lampBounds;uniform sampler2D lampTexture;varying vec3 world;uniform vec2 origin;uniform float tile;uniform vec4 extent,clipBounds;uniform float clip;uniform int count,edgeCount,cornerCount;uniform vec4 corners[100];uniform float hard,edgeFade;uniform vec4 edges[100];uniform vec4 regions[100];uniform vec3 colorA,colorB,tileColorA,tileColorB,woodColor;
uniform sampler2D surfacePaint,groundData;uniform int groundCount,groundMode;
uniform float tileSize;uniform vec2 tileOrigin;
uniform int tileRectCount,shaftCount;
uniform vec4 shafts[20];
uniform vec4 tileRects[${doorTileLimit}];
void main(){
  float floorLight=officeBrightness+officeFill*.32*texture2D(lampTexture,clamp((world.xz-lampBounds.xy)/lampBounds.zw,0.,1.)).r;
  for(int i=0;i<20;i++){
    if(i>=shaftCount)break;
    vec4 hole=shafts[i];
    if(all(greaterThan(world.xz,hole.xy))&&all(lessThan(world.xz,hole.zw)))discard;
  }
  if(groundMode==1){
    bool found=false;
    for(int j=0;j<2048;j++){if(j>=groundCount)break;float y=(float(j)+.5)/2048.;vec4 r=texture2D(groundData,vec2(1./12.,y));if(all(greaterThanEqual(world.xz,r.xy))&&all(lessThan(world.xz,r.zw))){found=true;vec4 p=texture2D(groundData,vec2(3./12.,y));vec4 spec=texture2D(groundData,vec2(5./12.,y));float m=spec.x;if(m<.5)break;vec2 q=(world.xz-p.xy)/p.zw,f=fract(q),cell=floor(q);float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float joint=smoothstep(.006,.006+max(.005,fwidth(edge)),edge);vec3 col=m<1.5?mix(colorA,colorB,mod(cell.x+cell.y,2.)):m<2.5?tileColorA:m<3.5?tileColorB:woodColor;col=m<1.5?col*(.82+.18*joint):m<3.5?mix(vec3(.115),col,joint):col*(1.+.025*sin(world.z*190.));if(m>4.5){vec3 a=texture2D(groundData,vec2(7./12.,y)).rgb,b=texture2D(groundData,vec2(9./12.,y)).rgb,jc=texture2D(groundData,vec2(11./12.,y)).rgb;float pick=spec.y<.5?0.:spec.y<1.5?mod(cell.x+cell.y,2.):spec.y<2.5?mod(cell.x,2.):1.-step(2.,mod(cell.x*7.+cell.y*13.+cell.x*cell.y,5.));float dist=min(min(f.x,1.-f.x)*p.z,min(f.y,1.-f.y)*p.w);col=mix(jc,mix(a,b,pick),spec.z<=0.?1.:smoothstep(spec.z*.5,spec.z*.5+max(.0001,fwidth(dist)),dist));}gl_FragColor=vec4(col*floorLight*mix(.63,1.,getShadowMask()),1.);
    #include <colorspace_fragment>
    return;}}
    if(!found)discard;
  }
  bool tiled=false;
  for(int i=0;i<${doorTileLimit};i++){
    if(i>=tileRectCount)break;
    vec4 r=tileRects[i];
    if(all(greaterThanEqual(world.xz,r.xy))&&all(lessThanEqual(world.xz,r.zw)))tiled=true;
  }
  vec2 fine=(world.xz-vec2(${surfaceOrigin}.0))/${surfaceSize};
  vec2 cellIndex=floor(fine), within=fract(fine)-.5;
  float paintCode=0.;
  if(all(greaterThanEqual(cellIndex,vec2(0.)))&&all(lessThan(cellIndex,vec2(${surfaceGrid}.0)))){
    vec4 code=texture2D(surfacePaint,(cellIndex+.5)/${surfaceGrid}.0)*255.;
    bool sideways=abs(within.x)>abs(within.y);
    float pair=sideways?(within.x>0.?code.g:code.a):(within.y>0.?code.b:code.r);
    bool second=sideways?(within.x>0.?within.y>0.:within.y<0.):(within.y>0.?within.x<0.:within.x>0.);
    pair=floor(pair+.5);
    paintCode=second?floor(pair/4.):mod(pair,4.);
  }
  if(hard>.5&&!tiled&&paintCode>.5){
    bool inRegion=false;
    for(int j=0;j<100;j++){if(j>=count)break;vec4 r=regions[j];if(all(greaterThanEqual(world.xz,r.xy))&&all(lessThanEqual(world.xz,r.zw)))inRegion=true;}
    if(count>0&&!inRegion)discard;
    for(int j=0;j<100;j++){if(j>=edgeCount)break;vec4 e=edges[j];vec2 p=world.xz-e.xy;float along=e.z==0.?p.x:p.y;float across=e.z==0.?p.y:p.x;if(across*sign(e.w)>.0001&&abs(along)<=abs(e.w)+.065)discard;}
    for(int j=0;j<100;j++){if(j>=cornerCount)break;vec4 k=corners[j];vec2 q=(world.xz-k.xy)*k.zw;if(q.x>=-.065&&q.y>=-.065&&max(q.x,q.y)<=4.13)discard;}
  }
  if(tiled||paintCode>.5){
    vec2 tilePoint=paintCode>.5?(world.xz-tileOrigin)/${surfaceSize}:(world.xz-vec2(-7.5,-4.)-tileOrigin)/tileSize;
    vec2 tileCell=floor(tilePoint),f=fract(tilePoint);
    vec2 margin=min(f,1.-f);
    float edge=min(margin.x,margin.y);
    float joint=smoothstep(.007,.007+max(.005,fwidth(edge)),edge);
    vec3 tileColor=paintCode>2.5?woodColor:paintCode>1.5?tileColorB:tileColorA;
    float variation=fract(sin(dot(tileCell,vec2(12.9898,78.233)))*43758.5453);
    float grain=sin(world.z*190.+sin(world.x*13.)*1.2)*.021+sin(world.z*66.+sin(world.x*7.))*.026;
    vec3 surface=paintCode>2.5?tileColor*(1.+grain):mix(vec3(.115),tileColor*(.98+.04*variation),joint);
    gl_FragColor=vec4(surface*floorLight*mix(.63,1.,getShadowMask()),1.);
    #include <colorspace_fragment>
    return;
  }
if(hard>.5&&clip>.5&&(world.x<clipBounds.x||world.z<clipBounds.y||world.x>clipBounds.z||world.z>clipBounds.w))discard;bool ok=false;float dist=10000.;vec2 nearest=world.xz;for(int j=0;j<100;j++){if(j>=count)break;vec4 r=regions[j];vec2 q=clamp(world.xz,r.xy,r.zw);float d=length(world.xz-q);if(d<dist){dist=d;nearest=q;}if(world.x>=r.x&&world.z>=r.y&&world.x<=r.z&&world.z<=r.w)ok=true;}if(hard>.5&&count>0&&!ok)discard;if(!ok&&dist>=edgeFade)discard;for(int j=0;j<100;j++){if(j>=edgeCount)break;vec4 e=edges[j];vec2 p=world.xz-e.xy;float along=e.z==0.?p.x:p.y;float across=e.z==0.?p.y:p.x;float side=sign(e.w);if(across*side>0.0001&&abs(along)<=abs(e.w)+0.065)discard;}for(int j=0;j<100;j++){if(j>=cornerCount)break;vec4 k=corners[j];vec2 q=(world.xz-k.xy)*k.zw;if(q.x>=-0.065&&q.y>=-0.065&&max(q.x,q.y)<=4.13)discard;}vec2 p=(world.xz-origin)/tile;vec2 cell=floor(p), f=fract(p);float i=mod(cell.x+2.*cell.y,4.);float base=i<.5?80.:i<1.5?90.:i<2.5?86.:98.;float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float seam=1.-smoothstep(0.,max(.012,fwidth(edge)),edge);float grain=fract(sin(dot(floor(world.xz*180.),vec2(12.9898,78.233)))*43758.5453)-.5;float detail=1.-smoothstep(3.,9.,distance(cameraPosition.xz,world.xz));float v=(base-18.*seam+grain*7.*detail)/255.;vec2 outside=max(max(extent.xy-world.xz,world.xz-extent.zw),vec2(0.));float a=hard>.5?1.:1.-smoothstep(0.,edgeFade,dist);if(a<.002)discard;vec3 baseColor=mix(colorA,colorB,mod(cell.x+cell.y,2.))*(1.-.18*seam)+grain*.02*detail;gl_FragColor=vec4(baseColor*floorLight*mix(.63,1.,getShadowMask()),a);
#include <colorspace_fragment>
}`});const mesh=new T.Mesh(new T.PlaneGeometry(100,100),material);mesh.rotation.x=-Math.PI/2;mesh.position.y=.012;mesh.receiveShadow=true;mesh.renderOrder=-10;return mesh;}
