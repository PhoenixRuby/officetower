import {surfaceAt} from "../layout/floor-surface.js";
import {inside} from "../layout/floor-grid.js";
import {monitorInput} from "./input.js";
import {config as c} from '../config.js';
export function cameraController(T,camera,canvas){
 const rawDiagnostics=monitorInput(canvas);
 let height=170, obstacles=[];try{height=Number(localStorage.getItem("office-height")??170)}catch{}; const eyeHeight=()=> (height-12)/100; let paused=false, bob=0, phase=0, sensitivity=13.3333333333, bobAmount=20, runBob=40, running=false, runMode="double", doubleMs=300, lastTap=null, sprintKey=null; try { sensitivity=Number(localStorage.getItem("office-sensitivity")??13.3333333333); bobAmount=Number(localStorage.getItem("office-bob")??20); runBob=Number(localStorage.getItem("office-run-bob")??Math.min(100,bobAmount*2)) ; runMode=localStorage.getItem("office-run-mode")||"double"; doubleMs=Number(localStorage.getItem("office-double-ms")??300) } catch {}
 let jumpY=0,velocity=0,mode='overview',yaw=.85,pitch=.65,radius=13,follow=2.5,orbitYaw=0,orbitPitch=.16,actualFollow=null;
 let cityFraming=false, exteriorFraming=false, panY=0, flight=null;
 const overviewY=(r,pan,ext)=>ext?c.ceiling*.55+pan:(cityFraming?-7.5*T.MathUtils.smoothstep(r,13,32):0)+pan;
 const center=new T.Vector3(-.6,0,.4),eye=new T.Vector3(-6.4,eyeHeight(),-.1),keys=new Map();
 let floorKey=null,spawnCandidates=[],positions=new Map();
 const remember=()=>{if(floorKey!==null&&walking()&&!hit(eye.x,eye.z))positions.set(floorKey,{x:eye.x,z:eye.z,yaw,pitch});};
 const walking=()=>mode!=='overview',blocked=()=>!!document.querySelector('dialog[open]');
 const direction=()=>new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 function update(){const d=direction();if(!walking()){center.y=flight?flight.y:overviewY(radius,panY,exteriorFraming);camera.position.copy(center).addScaledVector(d,radius);camera.lookAt(center);camera.filmOffset=flight?flight.film:(exteriorFraming?camera.getFilmWidth()*.10:0)}else{camera.filmOffset=0;const target=eye.clone().add(new T.Vector3(0,jumpY+(mode==='walk'?bob:0),0));camera.position.copy(target);if(mode==='third'){const focus=target.clone().add(new T.Vector3(0,-eyeHeight()*.43,0));const ray=new T.Vector3(-Math.sin(yaw+orbitYaw)*Math.cos(orbitPitch),Math.sin(orbitPitch),-Math.cos(yaw+orbitYaw)*Math.cos(orbitPitch));let limit=follow;if(ray.y>0)limit=Math.min(limit,(c.ceiling-.15-focus.y)/ray.y);if(ray.y<0)limit=Math.min(limit,(.15-focus.y)/ray.y);limit=Math.max(.08,limit);const q=new T.Vector3();for(let d=.05;d<=limit;d+=.05){q.copy(focus).addScaledVector(ray,d);if(cameraHit(q.x,q.z,.08)){limit=Math.max(.08,d-.10);break}}if(actualFollow===null||actualFollow>limit)actualFollow=limit;camera.position.copy(focus).addScaledVector(ray,actualFollow);camera.lookAt(focus)}else camera.lookAt(target.clone().add(d))}camera.near=walking()?.05:.5;camera.far=walking()?40:600;camera.updateProjectionMatrix()}
 const presetKey=()=>exteriorFraming?'exterior':'overview';
 const presetStorage=k=>'office-camera-preset-v1-'+k;
 const presets={};
 for(const k of ['overview','exterior'])try{const v=JSON.parse(localStorage.getItem(presetStorage(k)));if(v&&['yaw','pitch','radius','x','z','panY'].every(n=>Number.isFinite(v[n]))&&v.radius>=2&&v.radius<=40&&Math.abs(v.pitch)<=1.48)presets[k]=v}catch{}
 function capturePreset(){return {yaw,pitch,radius,x:center.x,z:center.z,panY}}
 function applyPreset(v){({yaw,pitch,radius,panY}=v);center.x=v.x;center.z=v.z;update()}
 function savePreset(k){if(walking()||k!==presetKey())return false;const v=capturePreset();try{localStorage.setItem(presetStorage(k),JSON.stringify(v))}catch{return false}presets[k]=v;return true}
 function clearPreset(k){try{localStorage.removeItem(presetStorage(k))}catch{return false}delete presets[k];if(!walking()&&k===presetKey())reset();return true}
 function reset(){if(flight)return;actualFollow=null;orbitYaw=0;orbitPitch=.16;jumpY=velocity=bob=phase=0;clearInput();if(!walking()&&presets[presetKey()]){applyPreset(presets[presetKey()]);return}if(!walking()){panY=0;yaw=.85;pitch=.65;radius=cityFraming?32:13;center.set((c.bounds.minX+c.bounds.maxX)/2,0,(c.bounds.minZ+c.bounds.maxZ)/2);if(exteriorFraming){yaw=.60;pitch=-.035;radius=Math.max(5,Math.hypot(c.bounds.maxX-c.bounds.minX,c.bounds.maxZ-c.bounds.minZ)*.85)}else if(!cityFraming)radius=Math.max(5,Math.hypot(c.bounds.maxX-c.bounds.minX,c.bounds.maxZ-c.bounds.minZ)*.85)}else{yaw=Math.PI/2;pitch=0;const candidates=[positions.get(floorKey),...spawnCandidates].filter(Boolean);let chosen=candidates.find(p=>!hit(p.x,p.z,.32));if(!chosen){let best=Infinity;const cx=(c.bounds.minX+c.bounds.maxX)/2,cz=(c.bounds.minZ+c.bounds.maxZ)/2;for(let x=c.bounds.minX+.35;x<c.bounds.maxX-.35;x+=.25)for(let z=c.bounds.minZ+.35;z<c.bounds.maxZ-.35;z+=.25){const d=Math.hypot(x-cx,z-cz);if(d<best&&!hit(x,z,.4)){best=d;chosen={x,z,yaw:Math.atan2(cx-x,cz-z)}}}}if(chosen){eye.set(chosen.x,eyeHeight(),chosen.z);yaw=chosen.yaw??yaw;pitch=chosen.pitch??0;}}update()}
 function setMode(v){flight=null;document.querySelector("#ime-hint").hidden=v==="overview";const was=walking();remember();actualFollow=null;mode=v;paused=false;clearInput();canvas.focus({preventScroll:true});sync();if(!was||!walking())reset();else update();if(!walking()&&document.pointerLockElement===canvas)document.exitPointerLock();}
 function rotate(dx,dy){if(flight||paused)return;if(mode==='third'){orbitYaw-=dx*.005;orbitPitch=T.MathUtils.clamp(orbitPitch+dy*.005,-.65,1.1);update();return;}const gain=walking()?.004*sensitivity/100:.004;yaw-=dx*gain;pitch=T.MathUtils.clamp(pitch+(walking()?-dy:dy)*gain,walking()?-1.25:-1.48,walking()?1.25:1.48);update()}
 function cameraHit(x,z,r){return cameraObstacles.some(a=>{const dx=x-Math.max(a[0],Math.min(x,a[2])),dz=z-Math.max(a[1],Math.min(z,a[3]));return dx*dx+dz*dz<r*r})} let cameraObstacles=[]; function hit(x,z,r=.24){if(c.bounds.cells&&!inside(c.bounds.cells,x,z)&&!surfaceAt(c.bounds.floorSurface,x,z)&&!c.bounds.doorTiles?.some(([x0,z0,x1,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1))return true;return obstacles.some(a=>{const dx=x-Math.max(a[0],Math.min(x,a[2])),dz=z-Math.max(a[1],Math.min(z,a[3]));return dx*dx+dz*dz<r*r})} function move(forward,side=0){if(flight||paused)return;if(mode==='third'&&side){const turn=-side; yaw+=turn;orbitYaw-=turn;side=0;}const f=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),r=new T.Vector3(-f.z,0,f.x);if(walking()){const dx=f.x*forward+r.x*side,dz=f.z*forward+r.z*side,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05));for(let i=0;i<n;i++){if(!hit(eye.x+dx/n,eye.z))eye.x+=dx/n;if(!hit(eye.x,eye.z+dz/n))eye.z+=dz/n;}if(!c.bounds.cells){eye.x=T.MathUtils.clamp(eye.x,c.bounds.minX,c.bounds.maxX);eye.z=T.MathUtils.clamp(eye.z,c.bounds.minZ,c.bounds.maxZ)}}else center.addScaledVector(f,-forward).addScaledVector(r,-side);update()}
 function pan(dx,dy){if(flight||walking()||paused)return;const scale=2*radius*Math.tan(camera.fov*Math.PI/360)/Math.max(1,canvas.clientHeight||600);const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));center.addScaledVector(right,-dx*scale);panY+=dy*scale;update()}
 function zoom(delta){if(flight)return;if(mode==='walk')move(-delta*.003);else if(mode==='third'){follow=T.MathUtils.clamp(follow+delta*.003,.7,4);actualFollow=null;update()}else{radius=T.MathUtils.clamp(radius*Math.exp(delta*.001),2,40);update()}}
 let lastKey='—', lastMove='—', events=0, rejected='—'; const physical=e=>e.code&&e.code!=='Unidentified'?e.code:String(e.key||'').toLowerCase();
 const key=e=>({KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',Space:' ',ShiftLeft:'shift',ShiftRight:'shift',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[e.code]||String(e.key||'').toLowerCase());
 function sync(){document.querySelector('#standby').hidden=!paused;document.body.classList.toggle('standby',paused);document.body.classList.toggle('first-immersive',mode==='walk'&&!paused)}
 function pause(){if(!walking())return;paused=true;clearInput();jumpY=velocity=bob=0;sync();update()}
 function resume(){paused=false;clearInput();sync();lock()}
 function syncShift(e){if(runMode!=="shift")return;if(e.shiftKey===false){for(const [id,k] of keys)if(k==='shift')keys.delete(id);running=false;}else if(e.shiftKey===true&&!([...keys.values()].includes('shift')))keys.set('modifier-shift','shift');}
 function clearInput(){keys.clear();running=false;lastTap=null;sprintKey=null;}
 function onKeyDown(e){{syncShift(e);events++;lastKey=(e.code||e.key)+' / '+e.key;if(e.key==='Escape'&&walking()&&!blocked()){if(e.repeat)return;e.preventDefault();if(paused){resume()}else{pause();if(document.pointerLockElement===canvas)document.exitPointerLock()}return}rejected=paused?'standby':blocked()?'dialog':e.ctrlKey||e.altKey||e.metaKey?'modifier':e.target?.closest?.('input,textarea,select,[contenteditable=true]')?'input':'—';if(rejected!=='—')return;const k=key(e);if(walking()&&/^Key[WASD]$/.test(e.code)&&!e.isComposing)document.querySelector("#ime-hint").hidden=true;if(k==='shift'){if(runMode==='shift')keys.set(physical(e),k);return}if(['w','a','s','d',' '].includes(k)){e.preventDefault();const id=physical(e);if(!e.repeat&&!keys.has(id)&&walking()&&runMode==='double'&&k==='w'){const now=performance.now();if(lastTap&&lastTap.id===id&&lastTap.released&&now-lastTap.time<=doubleMs){sprintKey=id;lastTap=null;}else lastTap={id,time:now,released:false};}keys.set(id,k);if(k===' '&&walking()&&!e.repeat&&jumpY===0)velocity=3.2}}}
 window.addEventListener('keydown',onKeyDown,true);window.addEventListener('keyup',e=>{const id=physical(e);keys.delete(id);if(lastTap?.id===id)lastTap.released=true;if(sprintKey===id){sprintKey=null;running=false;}if(key(e)==='shift')keys.delete('modifier-shift');syncShift(e);},true);window.addEventListener('blur',()=>{clearInput();rejected="window blur"});document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});canvas.addEventListener('blur',clearInput);document.addEventListener('compositionstart',clearInput);document.addEventListener('compositionend',clearInput);
 function tick(dt){if(flight)return;if(mode==="third"&&actualFollow!==null){actualFollow+=(follow-actualFollow)*Math.min(1,dt*5);if(follow-actualFollow<.002)actualFollow=follow;update();}if(paused||blocked()){lastMove=paused?'standby':'dialog';clearInput();return}const held=new Set(keys.values());const f=Number(held.has('w'))-Number(held.has('s')),r=Number(held.has('d'))-Number(held.has('a'));const sprint=walking()&&(runMode==='shift'?held.has('shift'):runMode==='double'&&f>0&&sprintKey!==null&&keys.has(sprintKey));if(mode==='third'&&r){const turn=-r*2.2*dt;yaw+=turn;orbitYaw-=turn;}const lateral=mode==='third'?0:r;if(f||lateral){const n=Math.hypot(f,lateral),x=eye.x,z=eye.z;const speed=2.2*(sprint?1.8:1);move(f/n*speed*dt,lateral/n*speed*dt);lastMove=walking()?(Math.hypot(eye.x-x,eye.z-z)>1e-7?'moving':'blocked'):'overview'}else lastMove='idle';const moving=lastMove==='moving'&&!jumpY;running=moving&&sprint; if(moving)phase+=dt*(running?17:11); const desired=moving?Math.sin(phase)*.075*(running?runBob:bobAmount)/100:0;bob+=(desired-bob)*Math.min(1,dt*12);update();if(velocity||jumpY){jumpY=Math.max(0,jumpY+velocity*dt);velocity-=9.8*dt;if(!jumpY&&velocity<0)velocity=0;update()}}
 function lock(){canvas.focus({preventScroll:true});if(walking()&&!paused&&!blocked()&&document.pointerLockElement!==canvas){try{const p=canvas.requestPointerLock?.();p?.catch(()=>{})}catch{}}}
 document.addEventListener('mousemove',e=>{if(walking()&&!blocked()&&document.pointerLockElement===canvas){syncShift(e);rotate(e.movementX,e.movementY)}});
 let hadPointerLock=document.pointerLockElement===canvas;
 document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===canvas;const lost=hadPointerLock&&!locked;hadPointerLock=locked;clearInput();pointers.clear();document.body.classList.toggle('locked',locked);if(lost&&walking()&&!paused)pause();});
 const pointers=new Map();function drag(el){el.addEventListener('pointerdown',e=>{if(el===canvas&&walking()&&e.pointerType==='mouse'&&canvas.requestPointerLock){lock();return}el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY,e.button])});el.addEventListener('pointermove',e=>{const old=pointers.get(e.pointerId);if(!old)return;const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];if(other){if(!walking())pan((e.clientX-old[0])/2,(e.clientY-old[1])/2);zoom((Math.hypot(old[0]-other[0],old[1]-other[1])-Math.hypot(e.clientX-other[0],e.clientY-other[1]))*4)}else if(!walking()&&old[2]===2)pan(e.clientX-old[0],e.clientY-old[1]);else rotate(e.clientX-old[0],e.clientY-old[1]);pointers.set(e.pointerId,[e.clientX,e.clientY,old[2]])});for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>pointers.delete(e.pointerId))}canvas.addEventListener("contextmenu",e=>e.preventDefault());drag(canvas);drag(document.querySelector('#ball'));document.querySelector('#ball').addEventListener('dblclick',()=>reset());canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY)},{passive:false});reset();return {rememberFloor:remember,setFloorSpawn(key,candidates){floorKey=key;spawnCandidates=candidates;},savePreset,clearPreset,hasPreset:k=>!!presets[k],get presetMode(){return walking()?null:presetKey()},setObstacles(v,w=v){obstacles=v;cameraObstacles=w;actualFollow=null},
getSettings(){return {height,sensitivity,bob:bobAmount,runBob,runMode,doubleMs}},
setSettings(settings){
  ({height,sensitivity,bob:bobAmount}=settings);
  if(Number.isFinite(settings.runBob))runBob=settings.runBob;
  if(["double","shift","off"].includes(settings.runMode))runMode=settings.runMode;
  if(Number.isFinite(settings.doubleMs))doubleMs=Math.max(150,Math.min(500,settings.doubleMs));
  clearInput();
  eye.y=eyeHeight();
  update();
},
relocate(x,z){
  if(!walking())return;
  for(let r=0;r<2.5;r+=.25)for(let i=0;i<8;i++){
    const a=i*Math.PI/4,X=x+r*Math.sin(a),Z=z+r*Math.cos(a);
    if(hit(X,Z))continue;
    eye.set(X,eyeHeight(),Z);jumpY=velocity=bob=0;clearInput();update();return;
  }
  reset();
},
beginOverviewFlight(active, offset=0){
 const from={...capturePreset(),y:center.y+offset,film:camera.filmOffset};
 exteriorFraming=active;clearInput();
 const span=Math.max(5,Math.hypot(c.bounds.maxX-c.bounds.minX,c.bounds.maxZ-c.bounds.minZ)*.85);
 const to=presets[presetKey()]||{yaw:active?.60:.85,pitch:active?-.035:.65,radius:active?span:cityFraming?32:span,x:(c.bounds.minX+c.bounds.maxX)/2,z:(c.bounds.minZ+c.bounds.maxZ)/2,panY:0};
 flight={from,to,y:from.y,film:from.film};
},
stepOverviewFlight(t,offset=0){if(!flight)return;const {from,to}=flight;const mix=(a,b)=>a+(b-a)*t;const turn=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));yaw=from.yaw+turn*t;pitch=mix(from.pitch,to.pitch);radius=mix(from.radius,to.radius);center.x=mix(from.x,to.x);center.z=mix(from.z,to.z);panY=mix(from.panY,to.panY);flight.y=mix(from.y,overviewY(to.radius,to.panY,exteriorFraming)+offset)-offset;flight.film=mix(from.film,exteriorFraming?camera.getFilmWidth()*.10:0);if(t>=1)flight=null;update();},
setExteriorView(active){if(exteriorFraming===active)return;exteriorFraming=active;if(!walking())reset()},
setOverviewBuilding(active){
  if(active===cityFraming)return;
  cityFraming=active;
  if(!walking()&&!exteriorFraming){if(presets[presetKey()])applyPreset(presets[presetKey()]);else{radius=active?32:13;update()}}
},
get lookingBelowOffice(){return mode==='overview'&&pitch<0},
setMode,reset,move,tick,lock,resume,get diagnostics(){return `${lastKey} | events: ${events} | reject: ${rejected} | focus: ${document.activeElement?.id||document.activeElement?.tagName} | held: ${[...keys.values()].join(',')||'—'} | ${lastMove} | paused: ${paused} | dialog: ${blocked()} | lock: ${document.pointerLockElement===canvas}\n${rawDiagnostics()}`},get running(){return running},get moving(){return lastMove==='moving'},get gaitPhase(){return phase},get paused(){return paused},orbit(dt){if(!walking()){yaw+=dt*.2;update()}},get mode(){return mode},get player(){return {x:eye.x,y:jumpY,z:eye.z,yaw}}};
}
