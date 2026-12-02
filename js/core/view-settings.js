import {startupPreference,saveStartupPreference} from './startup-view.js';
export function viewSettings(camera, readScene, applyScene) {
  const $=selector=>document.querySelector(selector);
  const dialog=$('#view-options');
  const scroll=dialog.querySelector('.settings-scroll'), sections=[...scroll.querySelectorAll('[data-settings-section]')], nav=[...dialog.querySelectorAll('[data-settings-nav]')];
  function syncNav(){if(!dialog.open||!scroll.clientHeight)return;let i=0;const top=scroll.getBoundingClientRect().top;sections.forEach((section,j)=>{if(section.getBoundingClientRect().top<=top+24)i=j});if(scroll.scrollHeight>scroll.clientHeight+2&&scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<=2)i=sections.length-1;nav.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));if(i===j)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});}
  scroll.addEventListener('scroll',syncNav,{passive:true});nav.forEach((b,i)=>b.onclick=()=>scroll.scrollTo({top:scroll.scrollTop+sections[i].getBoundingClientRect().top-scroll.getBoundingClientRect().top,behavior:'smooth'}));
  new ResizeObserver(syncNav).observe(scroll);
  const fields={
    height: [$('#height-setting'),$('#height-value'),value=>value+' cm','office-height'],
    sensitivity: [$('#sensitivity'),$('#sensitivity-value'),value=>'1:'+Math.round(1000/value),'office-sensitivity'],
    bob: [$('#bob-setting'),$('#bob-value'),value=>value+'%','office-bob'],
    distance: [$('#distance-setting'),$('#distance-value'),value=>value+' m','office-distance']
  };
  const floorButtons=[...dialog.querySelectorAll('[data-floor-style]')];
  let floorStyle;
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
    input.oninput=()=>{output.value=format(input.valueAsNumber)};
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
    selectFloorStyle(saved.floorStyle);
    dialog.showModal();scroll.scrollTop=0;syncNav();dialog.dispatchEvent(new Event("settings-open"));
  };

  $('#save-options').onclick=async()=>{
    try{await dialog.saveFileSettings?.()}catch(e){$('#settings-file-msg').textContent=e.message;return}
    const values=Object.fromEntries(Object.entries(fields).map(([key,[input]])=>[key,input.valueAsNumber]));
    camera.setSettings(values);
    saveStartupPreference(localStorage,startupMode);
    applyScene({distance:values.distance,floorStyle});
    try{
      for(const [key,[,,,storageKey]] of Object.entries(fields))localStorage.setItem(storageKey,values[key]);
      localStorage.setItem('office-floor-style',floorStyle);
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
