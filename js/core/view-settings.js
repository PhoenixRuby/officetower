export function viewSettings(camera, readScene, applyScene) {
  const $=selector=>document.querySelector(selector);
  const dialog=$('#view-options');
  const fields={
    height: [$('#height-setting'),$('#height-value'),value=>value+' cm','office-height'],
    sensitivity: [$('#sensitivity'),$('#sensitivity-value'),value=>'1:'+Math.round(1000/value),'office-sensitivity'],
    bob: [$('#bob-setting'),$('#bob-value'),value=>value+'%','office-bob'],
    distance: [$('#distance-setting'),$('#distance-value'),value=>value+' m','office-distance']
  };
  const floorButtons=[...dialog.querySelectorAll('[data-floor-style]')];
  let floorStyle;

  function selectFloorStyle(style) {
    floorStyle=style;
    for(const button of floorButtons)
      button.setAttribute('aria-pressed',String(button.dataset.floorStyle===style));
  }

  for(const [input,output,format] of Object.values(fields))
    input.oninput=()=>{output.value=format(input.valueAsNumber)};
  for(const button of floorButtons)
    button.onclick=()=>selectFloorStyle(button.dataset.floorStyle);

  $('#view-settings').onclick=()=>{
    if(document.pointerLockElement)document.exitPointerLock();
    const saved={...camera.getSettings(),...readScene()};
    for(const [key,[input,output,format]] of Object.entries(fields)){
      input.value=saved[key];
      output.value=format(input.valueAsNumber);
    }
    selectFloorStyle(saved.floorStyle);
    dialog.showModal();
  };

  $('#save-options').onclick=()=>{
    const values=Object.fromEntries(Object.entries(fields).map(([key,[input]])=>[key,input.valueAsNumber]));
    camera.setSettings(values);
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
