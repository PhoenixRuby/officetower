import {applyChairSettings,chairSettings} from '../models/chair.js';
import {accessoryTypes} from "../models/seat-accessories.js";
import {wiringControls} from "./seat-wiring-controls.js";
import {isStrip, isMonitor} from "./seat-wiring.js";
import {partMover} from '../core/part-collision.js';
import {monitorSettings} from '../models/seat-monitor.js';
export function seatDetail(T,factory,spec,onApply){const dlg=document.querySelector('#seat-panel'),host=dlg.querySelector('.seat-view');const draft=structuredClone(spec),model=factory.create({...draft,x:0,z:0,rotation:0}),root=model.root;const scene=new T.Scene();scene.background=new T.Color(document.body.classList.contains('night-theme')?0x111e2a:0xeee9df);scene.add(root,new T.HemisphereLight(0xffffff,0x777777,2));const light=new T.DirectionalLight(0xffffff,1.5);light.position.set(3,5,2);scene.add(light);const renderer=new T.WebGLRenderer({antialias:true});host.replaceChildren(renderer.domElement);const cv=renderer.domElement,camera=new T.PerspectiveCamera(45,1,.03,30),ray=new T.Raycaster(),mouse=new T.Vector2();let yaw=.7,pitch=.65,radius=3.4,drag=null,selected=null;const center=new T.Vector3(0,.55,.65);const move=partMover(T,[root]);const parts=root.children.filter(o=>o.userData.movablePart);const fixed=root.children.filter(o=>!o.userData.movablePart);const outline=new T.BoxHelper(root,0x3298ff);outline.visible=false;scene.add(outline);let hover=null, currentLayer="all";const rotateButtons=[...dlg.querySelectorAll("[data-seat-rotate]")];const angleInput=dlg.querySelector("[data-seat-angle]"),angleValue=dlg.querySelector("[data-seat-angle-value]"),lidTools=dlg.querySelector("[data-lid-tools]"),lidInput=dlg.querySelector("[data-lid-angle]"),lidValue=dlg.querySelector("[data-lid-value]");const ring=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:0x3298ff,side:T.DoubleSide,depthTest:false,transparent:true,opacity:.8}));ring.rotation.x=-Math.PI/2;ring.renderOrder=100;scene.add(ring);function hinge(){return selected?.children.find(o=>o.userData.laptopHinge)}function setLid(v){const h=hinge();if(!h)return;v=Math.max(0,Math.min(150,v));h.rotation.x=(90-v)*Math.PI/180;((draft.parts??={}).laptop??={}).lidAngle=v;render()}lidInput.oninput=()=>setLid(Number(lidInput.value));dlg.querySelectorAll("[data-lid]").forEach(b=>b.onclick=()=>setLid(Number(b.dataset.lid)));angleInput.oninput=()=>{if(selected){const a=Number(angleInput.value)*Math.PI/180;rotate(Math.atan2(Math.sin(a-selected.rotation.y),Math.cos(a-selected.rotation.y)))}};function render(){model.edges.extension.g.visible=draft.extendedDivider===true&&currentLayer!=="under";model.joins.visible=model.edges.extension.g.visible;
  controls.refresh(selected?.userData.movablePart);
  refreshMonitor();
  refreshChair();
  root.userData.refreshWiring(draft.parts, draft.wiring, currentLayer);
  dlg.querySelectorAll("[data-seat-layer]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.seatLayer===currentLayer)));
  dlg.querySelector("[data-seat-remove]").disabled=!selected;
  const active=selected||hover;outline.visible=!!active&&active.visible;if(outline.visible){outline.setFromObject(active);outline.material.color.set(selected?0x3298ff:0x91c9ff)}rotateButtons.forEach(b=>b.disabled=!selected);angleInput.disabled=!selected;const deg=selected?((Math.round(selected.rotation.y*180/Math.PI)%360)+360)%360:0;angleInput.value=deg;angleValue.value=deg+"°";lidTools.hidden=!hinge();if(hinge()){const a=Math.round(90-hinge().rotation.x*180/Math.PI);lidInput.value=a;lidValue.value=a+"°"}ring.visible=!!selected&&selected.visible;if(ring.visible){const b=new T.Box3().setFromObject(selected),size=b.getSize(new T.Vector3());ring.position.set(selected.position.x,b.min.y+.025,selected.position.z);if(selected.userData.movablePart==="laptop"||selected.userData.surface==="top")ring.position.y=b.max.y+.025;ring.scale.setScalar(Math.max(size.x,size.z)*.75+.08)}camera.position.copy(center).add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(radius));camera.lookAt(center);renderer.render(scene,camera)}function cast(e){const r=cv.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mouse,camera)}function point(e,y){cast(e);return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3())}function partVisible(o) {
  return currentLayer === 'all' || (currentLayer === 'top') ===
    (o.userData.movablePart === 'laptop' || o.userData.surface === 'top');
}
function layer(v) {
  currentLayer = v;
  selected = hover = null;
  for (const o of fixed) o.visible = v !== 'under' || !!o.userData.kickplate || !!o.userData.skipCollision;
  for (const o of parts) o.visible = partVisible(o);
  render();
}

function findPlacement(o, surface, allowQuarterTurn = false, keepPosition = false) {
  const original = o.position.clone();
  const angle = o.rotation.y;
  const obstacles = [];
  root.updateMatrixWorld(true);
  for (const other of root.children) {
    if (other === o || other.userData.skipCollision) continue;
    other.traverse(mesh => { if (mesh.isMesh) obstacles.push(new T.Box3().setFromObject(mesh)); });
  }
  const positions = [[original.x, original.z]];
  if(!keepPosition) {
    for (const z of [.14, .18, .27, .37, .51, .59, .81, .98, 1.17, 1.36])
      for (const x of [0, -.22, .22, -.38, .38, -.415, .415, -.48, .48]) positions.push([x, z]);
  }
  const inWing = x => draft.variant === 'right' ? x >= .23 && x <= .6 : x <= -.23 && x >= -.6;
  const y = surface === 'under' ? 0 : .7;
  for (const rotation of allowQuarterTurn ? [angle, angle + Math.PI/2, angle - Math.PI/2] : [angle]) {
    o.rotation.y = rotation;
    for (const [x, z] of positions) {
      o.position.set(x, y, z);
      o.updateWorldMatrix(true, true);
      const boxes = [];
      o.traverse(mesh=>{if(mesh.isMesh) boxes.push(new T.Box3().setFromObject(mesh))});
      const footprint = new T.Box3();
      for (const box of boxes) if (box.min.y <= y + .005) footprint.union(box);
      const {min, max} = footprint;
      const supported = min.x >= -.6 && max.x <= .6 && min.z >= .015 && max.z <= 1.55 &&
        (max.z <= .7 || inWing(min.x) && inWing(max.x));
      if (supported && !boxes.some(a => obstacles.some(b => ['x','y','z'].every(axis =>
        Math.min(b.max[axis], a.max[axis]) - Math.max(b.min[axis], a.min[axis]) > .004)))) return true;
    }
  }
  o.position.copy(original);
  o.rotation.y = angle;
  return false;
}

function showPart(o) {
  if (!partVisible(o)) layer(o.userData.surface === 'under' ? 'under' : 'top');
  selected = o;
  o.visible = true;
}

function addPart(id, config, checkPlacement = false) {
  const items = draft.parts ??= {};
  const previous = items[id];
  items[id] = {...config, hidden: false};
  const fresh = config.kind ? null : factory.create({...draft, x:0, z:0, rotation:0}, {wiring:false}).root;
  const o = fresh ? fresh.children.find(child => child.userData.movablePart === id) :
    factory.createAccessory(id,items[id],draft);
  if (!o || (checkPlacement && !findPlacement(o, config.surface, isMonitor(config.kind)))) {
    if (previous) items[id] = previous;
    else delete items[id];
    return false;
  }
  if (checkPlacement) Object.assign(items[id], {x:o.position.x, z:o.position.z, rotation:o.rotation.y*180/Math.PI});
  root.add(o);
  parts.push(o);
  showPart(o);
  fresh?.traverse(child => {
    if (child.isInstancedMesh) child.dispose();
    if (!child.geometry?.userData.sharedChair && ['CylinderGeometry','ExtrudeGeometry','RingGeometry','SphereGeometry'].includes(child.geometry?.type)) child.geometry.dispose();
  });
  return true;
}

const monitorPanel=dlg.querySelector('[data-seat-monitor]');
const monitorOrientation=dlg.querySelector('[data-monitor-orientation]');
const monitorStand=dlg.querySelector('[data-monitor-stand]');
const monitorBase=dlg.querySelector('[data-monitor-base]');
const monitorHeight=dlg.querySelector('[data-monitor-height]');
const heightValue=dlg.querySelector('[data-monitor-height-value]');
const feedback=dlg.querySelector('[data-seat-feedback]');
feedback.value='';
const chairPanel=dlg.querySelector('[data-seat-chair]');
const chairHeadrest=dlg.querySelector('[data-chair-headrest]');
const chairHeight=dlg.querySelector('[data-chair-height]');
const chairHeightValue=dlg.querySelector('[data-chair-height-value]');
function refreshChair(){
  chairPanel.hidden=selected?.userData.movablePart!=='chair';
  if(chairPanel.hidden)return;
  const cfg=chairSettings(draft.parts?.chair);
  chairHeadrest.checked=cfg.headrest;
  chairHeight.value=Math.round(cfg.seatHeight*100);
  chairHeightValue.value=chairHeight.value+' cm';
}
function adjustChair(){
  if(selected?.userData.movablePart!=='chair')return;
  const before=draft.parts?.chair??{};
  const after={...before,...chairSettings({headrest:chairHeadrest.checked,seatHeight:Number(chairHeight.value)/100})};
  const ok=move.adjust(selected,()=>applyChairSettings(selected,after),()=>applyChairSettings(selected,before));
  if(ok)(draft.parts??={}).chair=after;
  feedback.value=ok?'':'調整後會碰到桌面或附近設備。請先移出椅子。';
  render();
}
chairHeadrest.onchange=chairHeight.onchange=adjustChair;
chairHeight.oninput=()=>{chairHeightValue.value=chairHeight.value+' cm'};
function refreshMonitor(){
  const part=draft.parts?.[selected?.userData.movablePart];
  monitorPanel.hidden=!isMonitor(part?.kind);
  if(monitorPanel.hidden)return;
  const settings=monitorSettings(part);
  monitorOrientation.value=settings.orientation;
  monitorStand.value=settings.stand;monitorBase.value=settings.base;
  monitorHeight.value=Math.round(settings.height*100);
  heightValue.value=monitorHeight.value+' cm';
  dlg.querySelector('[data-monitor-lift]').hidden=settings.stand==='fixed';
}
function adjustMonitor(){
  const id=selected?.userData.movablePart;
  const part=draft.parts?.[id];
  if(!isMonitor(part?.kind))return;
  const next={...part,...monitorSettings({orientation:monitorOrientation.value,
    stand:monitorStand.value,base:monitorBase.value,height:Number(monitorHeight.value)/100})};
  const replacement=factory.createAccessory(id,next,draft);
  root.remove(selected);
  if(findPlacement(replacement,'top',false,true)){
    draft.parts[id]=next;
    parts[parts.indexOf(selected)]=replacement;
    selected=replacement;
    hover=null;
    feedback.value='';
  } else feedback.value='這個設定會碰到旁邊設備。請先移動螢幕。';
  root.add(selected);
  render();
}
monitorBase.onchange=monitorOrientation.onchange=monitorStand.onchange=monitorHeight.onchange=adjustMonitor;
monitorHeight.oninput=()=>{heightValue.value=monitorHeight.value+' cm'};

const controls = wiringControls(dlg.querySelector('[data-seat-wiring]'), draft, render, id => {
  const o = parts.find(part => part.userData.movablePart === id);
  const surface = o.userData.surface === 'under' ? 'top' : 'under';
  if (!findPlacement(o, surface)) return false;
  Object.assign(draft.parts[id], {surface, x:o.position.x, z:o.position.z});
  o.userData.surface = surface;
  showPart(o);
  return true;
}, id => {
  const config = draft.parts[id];
  return !!config?.kind && addPart(config.kind + "-" + crypto.randomUUID(), config, true);
}, id => {
  const o = parts.find(part => part.userData.movablePart === id);
  if (o) showPart(o);
});

dlg.querySelectorAll('[data-seat-add]').forEach(button => button.onclick = () => {
  const kind = button.dataset.seatAdd;
  if (Object.hasOwn(accessoryTypes, kind)) {
    const surface = isStrip(kind) ? dlg.querySelector('[data-strip-surface]').value : 'top';
    const wired = isStrip(kind) || isMonitor(kind);
    const added = addPart(kind + "-" + crypto.randomUUID(), {kind, surface, x:0, z:.3},
      wired || kind==='trayStack' || kind==='fileSorter');
    if (wired) dlg.querySelector("[data-seat-wiring] details").open = true;
    feedback.value=added ? "" : "這一層找不到可放置的位置";
  } else if (!parts.some(o => o.userData.movablePart === kind)) {
    addPart(kind, draft.parts?.[kind] ?? {});
  }
  render();
});dlg.querySelector("[data-seat-remove]").onclick=()=>{if(!selected)return;const k=selected.userData.movablePart;((draft.parts??={})[k]??={}).hidden=true;root.remove(selected);parts.splice(parts.indexOf(selected),1);selected=hover=null;render()};dlg.querySelectorAll('[data-seat-layer]').forEach(b=>b.onclick=()=>layer(b.dataset.seatLayer));function rotate(a){if(!selected)return;const old=selected.rotation.y;move(selected,selected.position.clone(),old+a);const q=((draft.parts??={})[selected.userData.movablePart]??={});q.rotation=(q.rotation||0)+(selected.rotation.y-old)*180/Math.PI;render()}rotateButtons.forEach(b=>b.onclick=()=>rotate(Number(b.dataset.seatRotate)*Math.PI/180));cv.onpointerdown=e=>{cast(e);
  const nearest = ray.intersectObjects(parts.filter(o=>o.visible), true)[0]?.object;
  if(e.button===0&&nearest?.userData.action){nearest.userData.action();return;}
  if (e.button === 0 && nearest?.userData.socketSwitch !== undefined) {
    selected = nearest.parent;
    controls.toggle(selected.userData.movablePart, nearest.userData.socketSwitch);
    return;
  }
  if(e.button===0&&ring.visible&&ray.intersectObject(ring)[0]){const p=point(e,ring.position.y);if(p){drag={ring:true,last:Math.atan2(p.x-ring.position.x,p.z-ring.position.z),target:selected.rotation.y};cv.setPointerCapture(e.pointerId);return}}let hit=ray.intersectObjects(parts.filter(o=>o.visible),true)[0],o=hit?.object;const cover=ray.intersectObjects(fixed.filter(o=>o.visible),true).find(h=>h.object.userData.grommet);if(e.button===0&&cover&&(!hit||cover.distance<hit.distance)){cover.object.userData.action();render();return}while(o&&!o.userData.movablePart)o=o.parent;if(e.button===0&&o){selected=o;let h=hit.object;while(h&&h!==o&&!h.userData.laptopHinge)h=h.parent;if(h?.userData.laptopHinge){drag={lid:true,y:e.clientY,angle:90-h.rotation.x*180/Math.PI};render();cv.setPointerCapture(e.pointerId);return}const p=point(e,hit.point.y);if(p)drag={o,p,y:hit.point.y,base:o.position.clone()}}else {if(e.button===0)selected=null;drag={x:e.clientX,y:e.clientY}}render();cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag){cast(e);let o=ray.intersectObjects(parts.filter(o=>o.visible),true)[0]?.object;while(o&&!o.userData.movablePart)o=o.parent;hover=o||null;cv.style.cursor=hover?"grab":"default";render();return}if(drag.lid){setLid(drag.angle+(drag.y-e.clientY)*.6);return}if(drag.ring){const p=point(e,ring.position.y);if(p){const a=Math.atan2(p.x-ring.position.x,p.z-ring.position.z);drag.target+=Math.atan2(Math.sin(a-drag.last),Math.cos(a-drag.last));drag.last=a;const target=e.shiftKey?Math.round(drag.target/(Math.PI/12))*Math.PI/12:drag.target;rotate(target-selected.rotation.y)}return}if(drag.o){const p=point(e,drag.y);if(p){const d=move(drag.o,drag.base.clone().add(p.sub(drag.p)));const k=drag.o.userData.movablePart,q=((draft.parts??={})[k]??={});q.x=(q.x||0)+d.x;q.z=(q.z||0)+d.z}}else{yaw-=(e.clientX-drag.x)*.008;pitch=Math.max(.08,Math.min(1.5,pitch+(e.clientY-drag.y)*.008));drag.x=e.clientX;drag.y=e.clientY}render()};cv.onpointerup=cv.onpointercancel=()=>drag=null;cv.oncontextmenu=e=>e.preventDefault();cv.onwheel=e=>{e.preventDefault();radius=Math.max(1.2,Math.min(7,radius*Math.exp(e.deltaY*.001)));render()};const outletSettings=dlg.querySelector('[data-outlet-settings]');outletSettings.replaceChildren();draft.outletTypes??=['blank','power','blank','blank'];for(let i=0;i<4;i++){const label=document.createElement('label'),sel=document.createElement('select');label.textContent='位置 '+(i+1)+' ';for(const [v,t] of [['blank','空白封板'],['power','電源插座'],['network','網路座'],['phone','電話座']])sel.add(new Option(t,v));sel.value=draft.outletTypes[i];sel.onchange=()=>{draft.outletTypes[i]=sel.value;const fresh=factory.create({...draft,x:0,z:0,rotation:0},{wiring:false}).root;const old=root.children.find(o=>o.userData.kickplate),next=fresh.children.find(o=>o.userData.kickplate);root.remove(old);root.add(next);fixed[fixed.indexOf(old)]=next;render();};label.append(sel);outletSettings.append(label);}const extensionToggle=dlg.querySelector('[data-seat-extension]');extensionToggle.checked=draft.extendedDivider===true;if(!draft.extendedDivider)model.addJoin(draft.variant==='left'?.6:-.6,.7);extensionToggle.onchange=()=>{draft.extendedDivider=extensionToggle.checked;render()};dlg.querySelector('strong').textContent=spec.id;dlg.querySelector('[data-seat-apply]').onclick=()=>{onApply(draft.parts||{},draft.wiring,draft.extendedDivider===true,draft.outletTypes);dlg.close()};dlg.querySelectorAll('[data-seat-cancel]').forEach(button=>button.onclick=()=>dlg.close());dlg.addEventListener('close',()=>{ring.geometry.dispose();ring.material.dispose();outline.geometry.dispose();outline.material.dispose();root.userData.disposeWiring();renderer.dispose();cv.remove();dlg.querySelector("[data-seat-wiring]").replaceChildren()},{once:true});dlg.showModal();function drawerFrame(){if(!dlg.open)return;let moving=false;root.traverse(o=>{if(o.userData.tick){const z=o.position.z;o.userData.tick();if(Math.abs(z-o.position.z)>.00001)moving=true;}});if(moving)render();requestAnimationFrame(drawerFrame);}requestAnimationFrame(drawerFrame);
function resizeView() {
  const {clientWidth: width, clientHeight: height} = host;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  render();
}
const resizeObserver = new ResizeObserver(resizeView);
resizeObserver.observe(host);
dlg.addEventListener('close', () => resizeObserver.disconnect(), {once:true});
resizeView()}
