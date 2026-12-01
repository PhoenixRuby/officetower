import {accessoryTypes} from '../models/seat-accessories.js';
import {connectPower, devicePowered, isStrip, normalizeWiring, socketCount, socketOn, toggleSocket, wiringDevices} from './seat-wiring.js';

export function wiringControls(host, draft, render, moveSurface, duplicate, selectPart) {
  const panel = document.createElement('details');
  panel.innerHTML = `<summary>電源與訊號接線</summary>
    <div class="wiring-workspace">
      <section class="wiring-power">
        <h3>電源接線</h3>
        <label class="wiring-field">用電設備 <select data-wire-device></select></label>
        <small class="wiring-legend">點選插孔進行對接，綠點表示開關已開啟。</small>
        <div class="wiring-sockets" data-wire-sockets aria-label="延長線插座"></div>
        <output data-wire-status aria-live="polite"></output>
        <div class="layoutbar wiring-actions">
          <button data-wire-connect>接上插頭</button><button data-wire-remove>拔下插頭</button>
        </div>
      </section>
      <div class="wiring-secondary">
        <section>
          <h3>HDMI 訊號</h3>
          <label class="wiring-field">筆電輸出至 <select data-wire-hdmi></select></label>
        </section>
        <section>
          <h3>延長線開關</h3>
          <label class="wiring-field">延長線 <select data-wire-strip></select></label>
          <div class="layoutbar"><span data-wire-switches></span><button data-wire-surface></button></div>
        </section>
      </div>
    </div>`;
  host.replaceChildren(panel);
  const find = name => panel.querySelector(`[data-wire-${name}]`);
  const device = find('device'), sockets = find('sockets'), hdmi = find('hdmi'), strip = find('strip');
  const status = find('status'), switches = find('switches'), surface = find('surface');
  const insert = find('connect'), remove = find('remove'), copy = host.closest('#seat-panel').querySelector('[data-wire-duplicate]');
  const parts = () => draft.parts ?? {};
  let selected, key, message = '', chosen = null, previousDevice, previousLink;
  function options(select, values, preferred = select.value) {
    select.replaceChildren(...values.map(([id, label, disabled]) => {
      const option = new Option(label, id);
      option.disabled = !!disabled;
      return option;
    }));
    if ([...select.options].some(option => option.value === preferred && !option.disabled)) select.value = preferred;
    else select.selectedIndex = [...select.options].findIndex(option => !option.disabled);
  }
  function refresh(nextSelected) {
    const {strips, monitors, laptop} = wiringDevices(parts());
    const state = draft.wiring = normalizeWiring(draft.wiring, parts());
    const nextKey = JSON.stringify([strips, monitors, laptop, state, nextSelected, strip.value, device.value, chosen,
      strips.map(id => parts()[id].surface), message]);
    if (nextKey === key) return;
    key = nextKey;
    const label = id => id === 'laptop' ? '筆電' :
      `${accessoryTypes[parts()[id].kind]} ${[...strips, ...monitors].filter(k => parts()[k].kind === parts()[id].kind).indexOf(id) + 1}`;
    const devices = [...(laptop ? ['laptop'] : []), ...monitors];
    if (nextSelected !== selected) {
      if (devices.includes(nextSelected)) device.value = nextSelected;
      if (strips.includes(nextSelected)) strip.value = nextSelected;
    }
    options(device, devices.map(id => [id, label(id)]), devices.includes(nextSelected) && nextSelected !== selected ? nextSelected : device.value);
    options(strip, strips.map(id => [id, label(id)]), strips.includes(nextSelected) && nextSelected !== selected ? nextSelected : strip.value);
    selected = nextSelected;
    const current = state.power.find(link => link.device === device.value);
    const linked = current ? JSON.stringify([current.strip,current.socket]) : null;
    if(previousDevice!==device.value || previousLink!==linked) chosen=linked;
    previousDevice=device.value;
    previousLink=linked;
    const available = new Set();
    const focusedJack=document.activeElement?.dataset.wireJack;
    sockets.replaceChildren(...strips.map(id=>{
      const row=document.createElement('div');
      row.className='wiring-strip';
      const name=document.createElement('span');
      name.className='wiring-strip-title';
      name.textContent=`${label(id)} · ${parts()[id].surface==='under'?'桌下':'桌上'}`;
      const jacks=document.createElement('div');
      jacks.className='wiring-jacks';
      for(let i=0;i<socketCount;i++){
        const value=JSON.stringify([id,i]);
        const occupied=state.power.find(link=>link.strip===id && link.socket===i);
        const on=socketOn(state,parts(),id,i);
        const jack=document.createElement('button');
        jack.type='button';
        jack.dataset.wireJack=value;
        jack.dataset.live=String(on);
        jack.disabled=!device.value || !!occupied && occupied.device!==device.value;
        if(!jack.disabled)available.add(value);
        jack.setAttribute('aria-pressed',String(chosen===value));
        const stateLabel=occupied ? label(occupied.device) : '空置';
        jack.setAttribute('aria-label',`${label(id)} 第 ${i+1} 孔，${stateLabel}，${on?'開啟':'關閉'}`);
        jack.innerHTML='<span class="wiring-jack-face" aria-hidden="true"></span><span></span><small></small>';
        jack.children[1].textContent=`第 ${i+1} 孔`;
        jack.children[2].textContent=stateLabel;
        jack.onclick=()=>{chosen=value;update()};
        jacks.append(jack);
      }
      row.append(name,jacks);
      return row;
    }));
    if(!available.has(chosen)) chosen=null;
    if(focusedJack) [...sockets.querySelectorAll('[data-wire-jack]')]
      .find(jack=>jack.dataset.wireJack===focusedJack && !jack.disabled)?.focus({preventScroll:true});
    if(!strips.length) sockets.textContent='請先加入延長線。';
    options(hdmi, [['', '未連接 HDMI'], ...monitors.map(id => [id, label(id)])], state.hdmi ?? '');
    hdmi.disabled = !laptop || !monitors.length;
    insert.disabled = !device.value || !chosen || chosen===linked;
    remove.disabled = !current;
    const powered = devicePowered(state, parts(), device.value);
    const powerStatus = device.value === 'laptop' ? powered ? '充電中' : '電池供電' :
      device.value ? !powered ? '螢幕無電源' : state.hdmi === device.value ? '螢幕有電源及 HDMI 訊號' : '螢幕有電源，無 HDMI 訊號' : '';
    status.value = message || (current ? `已接至 ${label(current.strip)} 第 ${current.socket+1} 孔 · ${powerStatus}` :
      device.value ? `插頭未接 · ${powerStatus}` : '');
    switches.replaceChildren();
    if (strip.value) {
      const id = strip.value;
      const master = parts()[id].kind === 'stripMaster';
      for (let i = 0; i < (master ? 1 : socketCount); i++) {
        const button = document.createElement('button');
        button.type = 'button';
        const on = socketOn(state, parts(), id, i);
        button.textContent = `${master ? '總開關' : '插座 ' + (i + 1)} ${on ? '開' : '關'}`;
        button.setAttribute('aria-pressed', String(on));
        button.onclick = () => {
          toggleSocket(draft.wiring, parts(), id, i);
          message = '';
          render();
        };
        switches.append(button);
      }
      surface.textContent = parts()[id].surface === 'under' ? '移到桌上' : '移到桌下';
    }
    surface.hidden = !strip.value;
    copy.disabled = !Object.hasOwn(accessoryTypes, parts()[selected]?.kind);
  }
  function update() {
    message = '';
    key = undefined;
    render();
  }
  device.onchange = () => { selectPart(device.value); update(); };
  strip.onchange = () => { selectPart(strip.value); update(); };
  insert.onclick = () => {
    if(!chosen)return;
    const [id, index] = JSON.parse(chosen);
    message = connectPower(draft.wiring, parts(), device.value, id, index) ? '' : '此插座已被占用，請選擇空孔。';
    render();
  };
  remove.onclick = () => {
    draft.wiring.power = draft.wiring.power.filter(link => link.device !== device.value);
    update();
  };
  hdmi.onchange = () => { draft.wiring.hdmi = hdmi.value || null; update(); };
  surface.onclick = () => {
    if (isStrip(parts()[strip.value]?.kind)) message = moveSurface(strip.value) ? '' : '這一層找不到可放置的位置';
    render();
  };
  copy.onclick = () => {
    host.closest('#seat-panel').querySelector('[data-seat-feedback]').value =
      duplicate(selected) ? '' : '這一層找不到可放置的位置';
    render();
  };
  return {
    refresh,
    toggle(id, index) {
      toggleSocket(draft.wiring, parts(), id, index);
      panel.open = true;
      update();
    }
  };
}
