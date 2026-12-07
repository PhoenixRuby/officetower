export function officeLighting(T, scene, renderer) {
  const hemi=new T.HemisphereLight(0xffffff, 0xc8c8c8, 2.2), ambient=new T.AmbientLight(0xffffff,.45);scene.add(hemi,ambient);
  const light = new T.DirectionalLight(0xfffbf4, 1.65);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -.00015;
  light.shadow.normalBias = .022;
  scene.add(light, light.target);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  function invalidate() {
    renderer.shadowMap.needsUpdate = true;
  }
  function fit({minX,maxX,minZ,maxZ}) {
    const x = (minX+maxX)/2, z = (minZ+maxZ)/2;
    const extent = Math.hypot(maxX-minX,maxZ-minZ)/2 + 3;
    light.target.position.set(x,0,z);
    light.position.set(x-12,16,z+5);
    Object.assign(light.shadow.camera, {left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:extent+32});
    light.shadow.camera.updateProjectionMatrix();
    invalidate();
  }
  let nightMood=false, lightsOff=false, moodBlend=0;
  const fogWeights=new WeakMap();
  function smoothFog(m,original,t){
    if(!original)return;
    let weight=fogWeights.get(m);
    if(!weight){weight={value:1-t};fogWeights.set(m,weight);const previous=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=function(shader,renderer){previous.call(this,shader,renderer);shader.uniforms.officeFogWeight=weight;shader.fragmentShader="uniform float officeFogWeight;\n"+shader.fragmentShader.replace("#include <fog_fragment>",T.ShaderChunk.fog_fragment.replace("mix( gl_FragColor.rgb, fogColor, fogFactor )","mix( gl_FragColor.rgb, fogColor, fogFactor * officeFogWeight )"));};m.customProgramCacheKey=()=>key+"|office-smooth-fog";m.needsUpdate=true;}
    weight.value=1-t;if(!m.fog){m.fog=true;m.needsUpdate=true;}
  }
  const officeFill={value:0}, furnitureFill={value:0}, ceilingFill={value:0};
  const mapSize=256, pixels=new Uint8Array(mapSize*mapSize*4);
  const lampMap=new T.DataTexture(pixels,mapSize,mapSize);
  lampMap.minFilter=lampMap.magFilter=T.LinearFilter;lampMap.needsUpdate=true;
  const lampBounds={value:new T.Vector4(-1,-1,2,2)};
  const lampTexture={value:lampMap};
  function setLamps(lamps,bounds){
    const x0=bounds.minX-2,z0=bounds.minZ-2,w=Math.max(1,bounds.maxX-bounds.minX+4),d=Math.max(1,bounds.maxZ-bounds.minZ+4);
    lampBounds.value.set(x0,z0,w,d);pixels.fill(0);
    const radius=2.4;
    for(const [x,z] of lamps){
      for(let j=Math.max(0,Math.floor((z-radius-z0)/d*mapSize));j<Math.min(mapSize,Math.ceil((z+radius-z0)/d*mapSize));j++){
        for(let i=Math.max(0,Math.floor((x-radius-x0)/w*mapSize));i<Math.min(mapSize,Math.ceil((x+radius-x0)/w*mapSize));i++){
          const r=Math.hypot(x0+(i+.5)*w/mapSize-x,z0+(j+.5)*d/mapSize-z)/radius;
          const k=(j*mapSize+i)*4;pixels[k]=Math.max(pixels[k],Math.round(255*Math.max(0,1-r*r)**2));
        }
      }
    }lampMap.needsUpdate=true;
  }
  function bindFloor(material){Object.assign(material.uniforms,{officeFill,lampBounds,lampTexture});}
  const patched=new WeakSet();
  function localFill(m,scope={officeFill,lampBounds,lampTexture,furnitureFill,ceilingFill}){
    if(patched.has(m)||!m.isMeshStandardMaterial)return;
    patched.add(m);
    const previous=m.onBeforeCompile, key=m.customProgramCacheKey();
    m.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      Object.assign(shader.uniforms,scope);
      shader.vertexShader='varying vec3 officeWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`vec4 officePosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
 officePosition=instanceMatrix*officePosition;
#endif
 officeWorld=(modelMatrix*officePosition).xyz;
#include <project_vertex>`);
      shader.fragmentShader='uniform float officeFill; uniform float furnitureFill; uniform float ceilingFill; uniform vec4 lampBounds; uniform sampler2D lampTexture; varying vec3 officeWorld;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>', `#if defined( RE_IndirectDiffuse )
 vec2 lampUV=(officeWorld.xz-lampBounds.xy)/lampBounds.zw;
 float lampLocal=texture2D(lampTexture,clamp(lampUV,0.0,1.0)).r;
 irradiance += vec3(officeFill*(0.22+0.78*lampLocal));
 ${m.userData.officeCeilingTile ? 'irradiance += vec3(ceilingFill);' : m.userData.officeCurtain || m.userData.officeCeilingFixture ? '' : `float officeUp=max(0.0, dot(geometryNormal, normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz)));
 irradiance += vec3(furnitureFill*(0.55+0.45*lampLocal)*(0.45+0.55*officeUp));`}

#endif
#include <lights_fragment_end>`);
    };
    m.customProgramCacheKey=()=>key+'|office-local-fill|'+(m.userData.officeCeilingTile?'tile':m.userData.officeCurtain||m.userData.officeCeilingFixture?'fixed':'surface');
    m.needsUpdate=true;
  }
  const originalMaterials=new WeakMap();const moodMaterials=new Set();
  function interiorMood(root) {
    root.traverse(object=>{
      if(!object.isMesh)return;
      for(const m of Array.isArray(object.material)?object.material:[object.material]){
        if(!m || m.transparent)continue;
        moodMaterials.add(m);if(m.userData?.officeChairChrome){
          m.color.setScalar(1-moodBlend*(lightsOff?.88:.28));
          continue;
        } // Keep glass reflections.
        if(!originalMaterials.has(m))originalMaterials.set(m,{envMapIntensity:m.envMapIntensity,fog:m.fog});
        const original=originalMaterials.get(m);
        if(!m.userData?.officeExteriorFrame)localFill(m);
        if(m.isMeshStandardMaterial)m.envMapIntensity=(1-moodBlend)*original.envMapIntensity;
        smoothFog(m,original.fog,moodBlend);
      }
    });
  }
  function register(root) {
    interiorMood(root);
    root.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = !object.material.transparent || object.material.opacity >= .9;
      object.receiveShadow = true;
    });
  }
  // Exterior stories use their own lighting state, not the selected story's lamp map.
  function exteriorScope(night,off,lamps,bounds){
    const data=new Uint8Array(mapSize*mapSize*4),texture=new T.DataTexture(data,mapSize,mapSize);
    texture.minFilter=texture.magFilter=T.LinearFilter;
    const x0=bounds.minX-2,z0=bounds.minZ-2,w=Math.max(1,bounds.maxX-bounds.minX+4),d=Math.max(1,bounds.maxZ-bounds.minZ+4);
    for(const [x,z] of lamps)for(let j=Math.max(0,Math.floor((z-2.4-z0)/d*mapSize));j<Math.min(mapSize,Math.ceil((z+2.4-z0)/d*mapSize));j++)for(let i=Math.max(0,Math.floor((x-2.4-x0)/w*mapSize));i<Math.min(mapSize,Math.ceil((x+2.4-x0)/w*mapSize));i++){
      const r=Math.hypot(x0+(i+.5)*w/mapSize-x,z0+(j+.5)*d/mapSize-z)/2.4,k=(j*mapSize+i)*4;data[k]=Math.max(data[k],Math.round(255*Math.max(0,1-r*r)**2));
    }texture.needsUpdate=true;
    const scope={officeFill:{value:off?0:night?.85:.24},furnitureFill:{value:off?0:night?1.35:.22},ceilingFill:{value:night?(off?0:1.15):(off?1.65:2.45)},lampBounds:{value:new T.Vector4(x0,z0,w,d)},lampTexture:{value:texture}};
    const clones=new Map(),originals=new Map();
    function material(m){if(!m?.isMeshStandardMaterial||m.transparent)return m;if(!clones.has(m)){const n=m.clone();n.envMapIntensity=(1-Number(night))*m.envMapIntensity;if(n.userData.officeChairChrome)n.color.setScalar(night?(off?.12:.72):1);else if(!n.userData.officeExteriorFrame)localFill(n,scope);smoothFog(n,m.fog,Number(night));clones.set(m,n);}return clones.get(m);}
    return {blend(t){for(const [m,n] of clones){n.envMapIntensity=(1-t)*m.envMapIntensity;smoothFog(n,m.fog,t);if(n.userData.officeChairChrome)n.color.setScalar(1-t*(off?.88:.28))}scope.officeFill.value=off?0:.24+.61*t;scope.furnitureFill.value=off?0:.22+1.13*t;scope.ceilingFill.value=off?1.65*(1-t):2.45-1.3*t},bindFloor(m){Object.assign(m.uniforms,{officeFill:scope.officeFill,lampBounds:scope.lampBounds,lampTexture:scope.lampTexture})},register(root){root.traverse(o=>{if(o.isMesh){originals.set(o,o.material);o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);o.receiveShadow=true;}})},dispose(){for(const [o,m] of originals)o.material=m;texture.dispose();for(const m of clones.values())m.dispose()}};
  }
  return {blend(t){moodBlend=t;nightMood=t>=.5;for(const m of moodMaterials){if(m.userData?.officeChairChrome){m.color.setScalar(1-t*(lightsOff?.88:.28));continue}const original=originalMaterials.get(m);if(!original)continue;if(m.isMeshStandardMaterial)m.envMapIntensity=(1-t)*original.envMapIntensity;smoothFog(m,original.fog,t)}hemi.intensity=1.45-1.27*t;ambient.intensity=.4-.34*t;officeFill.value=lightsOff?0:.24+.61*t;furnitureFill.value=lightsOff?0:.22+1.13*t;ceilingFill.value=lightsOff?1.65*(1-t):2.45-1.3*t;light.intensity=2.2-1.95*t;light.color.setHex(0xfffbf4).lerp(new T.Color(0xe8efff),t)},exteriorScope,setLamps,bindFloor,fit, register, interiorMood, invalidate, setMood(night,off){moodMaterials.clear();nightMood=night;moodBlend=Number(night);lightsOff=off;hemi.intensity=night?.18:1.45;ambient.intensity=night?.06:.4;officeFill.value=off?0:night?.85:.24;furnitureFill.value=off?0:night?1.35:.22;ceilingFill.value=night?(off?0:1.15):(off?1.65:2.45);light.intensity=night?.25:2.2;light.color.set(night?0xe8efff:0xfffbf4);invalidate()}};
}
