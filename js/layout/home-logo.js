import {prepare as prepareChair} from '../models/chair/index.js';
import {prepare as prepareCabinet} from '../models/cabinet/index.js';
import {prepare as prepareSorter} from '../models/fileSorter/index.js';
export const prepareLogo=T=>Promise.all([prepareChair(T),prepareCabinet(T),prepareSorter(T)]);
import {deskFactory} from '../models/office-desk.js';

// Independent, on-demand preview; never modifies a saved project.
export function homeLogo(T, host, initialDrag) {
  const fallback=host.querySelector('img');
  let renderer, scene, model, observer, frame=0, pointer=null, disposed=false;
  const defaultYaw=.65, defaultPitch=.62;
  let yaw=defaultYaw, pitch=defaultPitch, vx=0, vy=0, last=0, idleTimer=0;
  const modal=document.querySelector('#project-dialog');
  let modalObserver;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
  const clamp=v=>Math.max(.12,Math.min(1.35,v));
  function draw(){
    if(disposed||!renderer)return;
    camera.position.set(5*Math.sin(yaw)*Math.cos(pitch),5*Math.sin(pitch),5*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(0,0,0);renderer.render(scene,camera);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;vx=vy=0;}
  function coast(t){frame=0;if(disposed||pointer!==null)return;const dt=Math.min(32,t-last);last=t; yaw+=vx*dt;pitch=clamp(pitch+vy*dt);const decay=Math.exp(-dt/115);vx*=decay;vy*=decay;draw();if(Math.abs(vx)+Math.abs(vy)>.00015)frame=requestAnimationFrame(coast);}
  function cancelIdle(){clearTimeout(idleTimer);idleTimer=0;}
  function reset(){cancelIdle();stop();yaw=defaultYaw;pitch=defaultPitch;draw();}
  function scheduleIdle(){
    cancelIdle();
    if(disposed||pointer!==null||modal?.open)return;
    idleTimer=setTimeout(()=>{
      idleTimer=0;
      if(disposed||pointer!==null||modal?.open)return;
      stop();
      const delta=Math.atan2(Math.sin(defaultYaw-yaw),Math.cos(defaultYaw-yaw));
      if(reduced||Math.abs(delta)+Math.abs(defaultPitch-pitch)<1e-6){reset();return;}
      const fromYaw=yaw,fromPitch=pitch,start=performance.now();
      function restore(t){
        frame=0;if(disposed||pointer!==null||modal?.open)return;
        const u=Math.min(1,Math.max(0,(t-start)/1200)),ease=u*u*(3-2*u);
        yaw=fromYaw+delta*ease;pitch=fromPitch+(defaultPitch-fromPitch)*ease;
        if(u===1){reset();return;}draw();frame=requestAnimationFrame(restore);
      }
      frame=requestAnimationFrame(restore);
    },30000);
  }
  function dispose(){if(disposed)return;disposed=true;cancelIdle();stop();observer?.disconnect();modalObserver?.disconnect();if(renderer){const geometries=new Set(),materials=new Set();model?.traverse(o=>{if(o.geometry&&!o.geometry.userData.sharedChair)geometries.add(o.geometry);if(o.isInstancedMesh)o.dispose()});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}fallback.hidden=false;}
  try {
    renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);
    scene=new T.Scene();scene.add(new T.HemisphereLight(0xffffff,0x8b9297,2.1));const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,6,4);scene.add(light);
    model=deskFactory(T).create({id:'home-preview',type:'officeDesk',variant:'left',x:0,z:0,rotation:0,parts:{monitor:{kind:'monitor24',x:.23,z:.17},strip:{kind:'stripMaster',x:-.28,z:.13}}},{wiring:false}).root;
    const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),radius=bounds.getBoundingSphere(new T.Sphere()).radius;model.position.sub(center);scene.add(model);
    const canvas=renderer.domElement;canvas.setAttribute('aria-label','可旋轉的辦公桌椅');canvas.tabIndex=0;host.append(canvas);
    function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const half=radius*1.06,aspect=w/h;camera.left=-half*Math.max(1,aspect);camera.right=-camera.left;camera.top=half*Math.max(1,1/aspect);camera.bottom=-camera.top;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();}
    resize();fallback.hidden=true;if(initialDrag){yaw-=initialDrag.dx*.018;pitch=clamp(pitch+initialDrag.dy*.014);draw();}
    canvas.addEventListener('pointerdown',e=>{if(e.button!==0||pointer!==null)return;cancelIdle();stop();pointer=e.pointerId;last=e.timeStamp;canvas.setPointerCapture(pointer);canvas.classList.add('dragging');});
    let px=0,py=0;canvas.addEventListener('pointerdown',e=>{if(pointer===e.pointerId){px=e.clientX;py=e.clientY;}});
    if(initialDrag?.down){pointer=initialDrag.id;px=initialDrag.x+initialDrag.dx;py=initialDrag.y+initialDrag.dy;last=performance.now();try{canvas.setPointerCapture(pointer);canvas.classList.add("dragging")}catch{pointer=null}}
    canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;const dx=e.clientX-px,dy=e.clientY-py,dt=Math.max(8,e.timeStamp-last);px=e.clientX;py=e.clientY;last=e.timeStamp;yaw-=dx*.018;pitch=clamp(pitch+dy*.014);vx=-dx*.018/dt;vy=dy*.014/dt;draw();});
    function release(e){if(pointer!==e.pointerId)return;pointer=null;canvas.classList.remove('dragging');if(e.type==='pointerup'&&!reduced&&e.timeStamp-last<100){last=performance.now();frame=requestAnimationFrame(coast);}else stop();scheduleIdle();}
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
    canvas.addEventListener('dblclick',reset);canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();cancelIdle();stop();if(e.key==='Home')reset();else{yaw+=(e.key==='ArrowLeft'?.12:e.key==='ArrowRight'?-.12:0);pitch=clamp(pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0));draw();scheduleIdle();}});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dispose();});
    observer=new ResizeObserver(resize);observer.observe(host);
    if(modal){modalObserver=new MutationObserver(()=>{if(modal.open)dispose.pause();else scheduleIdle();});modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});}
  }catch(e){dispose();console.warn('Home logo preview unavailable',e);}
  dispose.pause=()=>{const captured=pointer;pointer=null;cancelIdle();stop();if(captured!==null&&renderer?.domElement.hasPointerCapture(captured))renderer.domElement.releasePointerCapture(captured);renderer?.domElement.classList.remove("dragging");};
  if(!disposed)scheduleIdle();
  return disposed?null:dispose;
}
