import {createAvatar} from "../models/avatar.js?v=63.2.80";
import {startupPreference,saveStartupPreference} from './startup-view.js';
export function viewSettings(camera, readScene, applyScene,T) {
  const $=selector=>document.querySelector(selector);
  const dialog=$('#view-options');
  for(const k of ['celestial','stars','meteors']){const el=$('#'+k+'-setting');el.checked=localStorage.getItem('office-sky-'+k)!=='off';el.onchange=()=>localStorage.setItem('office-sky-'+k,el.checked?'on':'off');}
  const scroll=dialog.querySelector('.settings-scroll'), sections=[...scroll.querySelectorAll('[data-settings-section]')], nav=[...dialog.querySelectorAll('[data-settings-nav]')];
  function visible(i){return sections[i]&&nav[i].getClientRects().length>0;}
  function mark(i){nav.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));if(i===j)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});}
  function selectTab(i,instant=false){if(!visible(i))return;mark(i);scroll.scrollTo({top:scroll.scrollTop+sections[i].getBoundingClientRect().top-scroll.getBoundingClientRect().top-24,behavior:instant?'instant':'smooth'});}
  nav.forEach((b,i)=>b.onclick=()=>selectTab(i));
  scroll.addEventListener('scroll',()=>{let active=0;const top=scroll.getBoundingClientRect().top+45;for(let i=0;i<sections.length;i++)if(visible(i)&&sections[i].getBoundingClientRect().top<=top)active=i; if(scroll.scrollTop>0&&scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-2){const last=sections.findLastIndex((_,i)=>visible(i));if(last>=0)active=last;}mark(active);},{passive:true});
  const fields={
    height: [$('#height-setting'),$('#height-value'),value=>value+' cm','office-height'],
    sensitivity: [$('#sensitivity'),$('#sensitivity-value'),value=>'1:'+Math.round(1000/value),'office-sensitivity'],
    bob: [$('#bob-setting'),$('#bob-value'),value=>value+'%','office-bob'],
    doubleMs: [$('#double-ms-setting'),$('#double-ms-value'),value=>{ $('#double-guide-ms').textContent=value+' ms 內'; return value+' ms'; },'office-double-ms'],
    runBob: [$('#run-bob-setting'),$('#run-bob-value'),value=>value+'%','office-run-bob'],
    distance: [$('#distance-setting'),$('#distance-value'),value=>value+' m','office-distance']
  };
  const floorButtons=[...dialog.querySelectorAll('[data-floor-style]')];
  let floorStyle,runMode,avatarStyle,avatarQuality='fine',action='idle',preview,frame=0,angle=.3,elevation=.12,dist=3.1,phase=0,started=0;
  const host=$('#avatar-preview');
  function selectQuality(v){avatarQuality=v==='normal'?v:'fine';dialog.querySelectorAll('[data-avatar-quality]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.avatarQuality===avatarQuality)));preview?.avatar.setQuality(avatarQuality);draw();}
  dialog.querySelectorAll('[data-avatar-quality]').forEach(b=>b.onclick=()=>selectQuality(b.dataset.avatarQuality));
  function draw(){if(!preview||!dialog.open)return;const {renderer,scene,cam,avatar}=preview;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cam.position.set(Math.sin(angle)*dist, .85+Math.sin(elevation)*dist,Math.cos(angle)*dist);cam.lookAt(0,.85,0);avatar.update({x:0,y:0,z:0,yaw:0},{mode:'third',previewAction:action,moving:action==='walk'||action==='run',running:action==='run',gaitPhase:phase,getSettings:()=>({height:fields.height[0].valueAsNumber})},.016);renderer.render(scene,cam);host.title=avatar.error||'';}
  function animate(){frame=0;if(!dialog.open)return;phase+=action==='run'?.27:.17;if(action==='tour')angle+=.012;draw();if(preview)frame=requestAnimationFrame(animate);}
  function selectAction(v){action=v;started=performance.now();dialog.querySelectorAll('[data-avatar-action]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.avatarAction===v)));if(frame)cancelAnimationFrame(frame);frame=0;draw();if(preview)frame=requestAnimationFrame(animate);}
  dialog.querySelectorAll('[data-avatar-action]').forEach(b=>b.onclick=()=>selectAction(b.dataset.avatarAction));
  function initPreview(){if(preview)return;const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(renderer.domElement);const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,20),avatar=createAvatar(T);scene.add(avatar.root,new T.HemisphereLight(0xffffff,0x777777,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(3,5,4);scene.add(light);preview={renderer,scene,cam,avatar};let points=new Map();host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);};host.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;const other=[...points.entries()].find(([id])=>id!==e.pointerId)?.[1];if(other)dist=Math.max(1.5,Math.min(5,dist+(Math.hypot(p[0]-other[0],p[1]-other[1])-Math.hypot(e.clientX-other[0],e.clientY-other[1]))*.01));else{angle-=(e.clientX-p[0])*.012;elevation=Math.max(-.7,Math.min(.9,elevation+(e.clientY-p[1])*.01));}points.set(e.pointerId,[e.clientX,e.clientY]);draw();};host.onpointerup=host.onpointercancel=e=>points.delete(e.pointerId);host.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(1.5,Math.min(5,dist+e.deltaY*.003));draw();},{passive:false});new ResizeObserver(draw).observe(host);}
  dialog.addEventListener('close',()=>{if(frame)cancelAnimationFrame(frame);frame=0;});
  const avatarButtons=[...dialog.querySelectorAll("[data-avatar-style]")];
  function selectAvatar(v){avatarStyle=v=== "female"?v:"male";for(const b of avatarButtons)b.setAttribute("aria-pressed",String(b.dataset.avatarStyle===avatarStyle));preview?.avatar.setStyle(avatarStyle);draw();}
  for(const b of avatarButtons)b.onclick=()=>selectAvatar(b.dataset.avatarStyle);
  const runButtons=[...dialog.querySelectorAll('[data-run-mode]')];
  function selectRunMode(value){runMode=value;for(const b of runButtons)b.setAttribute('aria-pressed',String(b.dataset.runMode===value));$('#double-run-options').hidden=value!=='double';$('#shift-run-guide').hidden=value!=='shift';$('#run-bob-row').hidden=value==='off';}
  for(const b of runButtons)b.onclick=()=>selectRunMode(b.dataset.runMode);
  const startupButtons=[...dialog.querySelectorAll('[data-startup-view]')];
  let startupMode;
  function selectStartupMode(value){
    startupMode=value;
    for(const button of startupButtons)button.setAttribute('aria-pressed',String(button.dataset.startupView===value));
  }
  for(const button of startupButtons)button.onclick=()=>selectStartupMode(button.dataset.startupView);

  function selectFloorStyle(style) {
    floorStyle=style;
    for(const button of floorButtons)
      button.setAttribute('aria-pressed',String(button.dataset.floorStyle===style));
  }

  for(const [input,output,format] of Object.values(fields))
    input.oninput=()=>{output.value=format(input.valueAsNumber);draw()};
  for(const button of floorButtons)
    button.onclick=()=>selectFloorStyle(button.dataset.floorStyle);

  const presetRows=[...dialog.querySelectorAll('[data-camera-preset]')];
  const message=$('#camera-preset-message');
  function refreshPresets(){for(const row of presetRows){const k=row.dataset.cameraPreset;row.querySelector('[data-preset-state]').textContent=camera.hasPreset(k)?'自訂預設':'原始預設';row.querySelector('[data-preset-save]').disabled=camera.presetMode!==k;row.querySelector('[data-preset-clear]').disabled=!camera.hasPreset(k);}}
  for(const row of presetRows){const k=row.dataset.cameraPreset;row.querySelector('[data-preset-save]').onclick=()=>{message.textContent=camera.savePreset(k)?'已儲存目前視角，下次進入時套用。':'無法儲存視角，請確認瀏覽器儲存權限。';refreshPresets()};row.querySelector('[data-preset-clear]').onclick=()=>{message.textContent=camera.clearPreset(k)?'已恢復原始預設。':'無法清除預設視角。';refreshPresets()};}
  $('#view-settings').onclick=()=>{
    selectStartupMode(startupPreference(localStorage));
    message.textContent='僅能儲存目前觀看模式的視角；變更立即儲存。';refreshPresets();
    if(document.pointerLockElement)document.exitPointerLock();
    const saved={...camera.getSettings(),...readScene()};
    for(const [key,[input,output,format]] of Object.entries(fields)){
      input.value=saved[key];
      output.value=format(input.valueAsNumber);
    }
    selectAvatar(saved.avatarStyle);selectFloorStyle(saved.floorStyle);selectRunMode(saved.runMode);
    dialog.showModal();if(T)initPreview();selectAvatar(saved.avatarStyle);selectQuality(saved.avatarQuality);selectAction("idle");sections.forEach(section=>section.hidden=false);scroll.scrollTop=0;mark(0);dialog.dispatchEvent(new Event("settings-open"));
  };

  $('#save-options').onclick=async()=>{
    try{await dialog.saveGeographySettings?.()}catch(e){$('#settings-geo-msg').textContent=e.message;return}
    const values=Object.fromEntries(Object.entries(fields).map(([key,[input]])=>[key,input.valueAsNumber]));
    camera.setSettings({...values,runMode});
    saveStartupPreference(localStorage,startupMode);
    applyScene({distance:values.distance,floorStyle,avatarStyle,avatarQuality});
    try{
      for(const [key,[,,,storageKey]] of Object.entries(fields))localStorage.setItem(storageKey,values[key]);
      localStorage.setItem('office-avatar-quality',avatarQuality);localStorage.setItem('office-avatar-style',avatarStyle);localStorage.setItem('office-floor-style',floorStyle);localStorage.setItem('office-run-mode',runMode);
    }catch{}
    dialog.close();
  };
  $('#close-options').onclick=$('#cancel-options').onclick=()=>dialog.close();
  $('#reset').onclick=()=>camera.reset();
  $('#stats').onclick=()=>{
    const metrics=$('#metrics');
    metrics.hidden=!metrics.hidden;
    $('#stats').setAttribute('aria-pressed',String(!metrics.hidden));
  };
}
