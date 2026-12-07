// Local HDR bloom: threshold, separable blur and tone-mapped composite.
export function createBloom(T,renderer){
 const target=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});
 const source=target(1,1);source.depthBuffer=true;source.samples=Math.min(4,renderer.capabilities.maxSamples||0);const a=target(1,1),b=target(1,1);
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0,1), quad=new T.Mesh(new T.PlaneGeometry(2,2));scene.add(quad);quad.frustumCulled=false;
 const vertexShader='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const material=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
 const extract=material({tex:{value:source.texture}},'varying vec2 vUv;uniform sampler2D tex;void main(){vec3 c=texture2D(tex,vUv).rgb;float l=max(max(c.r,c.g),c.b);gl_FragColor=vec4(c*smoothstep(.85,1.5,l),1.);}');
 const blur=material({tex:{value:null},stepUV:{value:new T.Vector2()}},'varying vec2 vUv;uniform sampler2D tex;uniform vec2 stepUV;void main(){vec3 c=texture2D(tex,vUv).rgb*.227027;for(int i=1;i<=4;i++){float f=float(i);float w=i==1?.194594:i==2?.121622:i==3?.054054:.016216;c+=(texture2D(tex,vUv+stepUV*f).rgb+texture2D(tex,vUv-stepUV*f).rgb)*w;}gl_FragColor=vec4(c,1.);}');
 const composite=material({tex:{value:source.texture},glow:{value:a.texture},strength:{value:0}},'varying vec2 vUv;uniform sampler2D tex,glow;uniform float strength;void main(){gl_FragColor=vec4(texture2D(tex,vUv).rgb+strength*texture2D(glow,vUv).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
 let w=0,h=0;const size=new T.Vector2();function pass(m,t){quad.material=m;renderer.setRenderTarget(t);renderer.render(scene,camera)}
 return {warmupTarget:()=>source,render(world,view,amount=1){composite.uniforms.strength.value=.4*amount;renderer.getDrawingBufferSize(size);if(w!==size.x||h!==size.y){w=size.x;h=size.y;source.setSize(w,h);a.setSize(Math.max(1,w>>2),Math.max(1,h>>2));b.setSize(a.width,a.height)}renderer.setRenderTarget(source);renderer.render(world,view);if(amount<=0){pass(composite,null);return;}pass(extract,a);blur.uniforms.tex.value=a.texture;blur.uniforms.stepUV.value.set(1.6/a.width,0);pass(blur,b);blur.uniforms.tex.value=b.texture;blur.uniforms.stepUV.value.set(0,1.6/a.height);pass(blur,a);pass(composite,null)}};
}
