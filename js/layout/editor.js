import {geography} from '../environment/astronomy.js';
import {applyTheme,themeMode,setTheme} from './ui-theme.js';
import {readOfficeFile} from './office-import.js';
import {createFloorHeading} from './floor-heading.js';
import {pickFloor,floorCopyDialog} from './floor-dialogs.js';
import {saveThumbnail} from '../storage/layouts.js?v=6.0.0-preview.5.17';
import {editorBase} from '../editor/editor-base.js';
import {createRegionEditor} from '../editor/panels/region-editor.js?v=6.0.0-preview.5.6';
import {createCircuitEditorBase} from '../editor/panels/circuit-editor-base.js';
import {normalizeLighting,panelPosition,assignmentIds,selectLamps,circuitType,groupState,emergencyCircuit} from './light-circuits.js';
import {outlines,departmentParts} from "./departments.js";
import {groundParts,migrateGround} from "./ground-regions.js";
import {union,subtract,clip,regionCells} from "./regions.js";
import {effectiveFootprint} from './building-footprint.js';
import {planColor,planWatermark,planCeilingGrid} from './plan-theme.js?v=63.2.22';
import {exportProject} from '../version.js?v=6.0.0-preview.5.6';
import {smartAlign} from './smart-align.js?v=47';
import {projectDialog} from './project-dialog.js?v=49';
import {meetingDoorPose,meetingFrameWidth} from './meeting-door.js?v=63.2.28';
import {carpetPosition,anchorCarpet} from './carpet-position.js';
import {paintSurface,surfaceCell,surfaceEntries,surfaceGrid,surfaceOrigin,surfaceSize,woodFallback} from './floor-surface.js';
import {normalizeScenery} from "../environment/scenery.js";
import {newFloorTargets,addConfiguredFloor,removeConfiguredFloor,buildingSettings,editFloor,floorLimit,floorsOf,overlapsVertical,packFloors,verticalAt,verticalFits,verticalInRect,verticalLimit,verticalRect,verticalTypes} from './levels.js?v=63.2.65';
import {doorTileColors,doorTileDepth,doorTileRects,doorTileSize} from './door-tiles.js';
import {zoomPlan} from './plan-viewport.js';
import {doorDimensions} from './door-dimensions.js';
import {config as c} from '../config.js';
import {grid,rect as floorRect,neighbors,connected,bounds,covers} from "./floor-grid.js";
import {decorateToolbar} from './toolbar.js?v=54';
import {setupPanelControls,shapeIcon} from '../editor/panel-controls.js?v=6.0.0-preview.5.6';
import {autoCeiling} from "./ceiling-layout.js";
import {ceilingObstacleRects,clippedCeilingCells,ceilingKind,ceilingGridColor,defaultCeilingGridColor} from '../environment/ceiling.js?v=63.2.65';
import {isDirectional,ends,joinedEnds,snapEdge,hitEdge,overlap,windowParts,exteriorSide,cutsFloor,flipBoundary,rotateBoundary} from './edges.js';
import {point,rects,valid,snap,limits,equipmentSizes} from './geometry.js';import {uid,validate,all,save,download,floorSignature,validThumbnails} from '../storage/layouts.js?v=63.2.65';
export async function editor(apply,openSeat,initHomeLogo,focusExteriorFloor,showDepartments,setSkyBlend,editorManager,captureThumbnail){const $=s=>document.querySelector(s),dlg=$('#editor'),cv=$('#plan'),ctx=cv.getContext('2d');let current=null,draft,selected,undo=[],redo=[],drag=null,scale=48,ox=0,oy=0;const copy=value=>structuredClone(value);const planCeilingCells=()=>draft.ceilingRegions?regionCells(draft.ceilingRegions,effectiveFootprint(draft),draft.edges,draft.otherFloors?.some(f=>f.level>draft.level)?(draft.verticals??[]).map(verticalRect):[],clippedCeilingCells):clippedCeilingCells(draft.edges,draft.ceilingPosition,draft.ceilingSize,effectiveFootprint(draft),draft.otherFloors?.some(f=>f.level>draft.level)?(draft.verticals??[]).map(verticalRect):[]);let records=[];const msg=t=>$('#editor-msg').textContent=t;async function refresh(){records=await all();}const sceneFloor=$('#scene-floor');
let activeFloor=0,renderedFloor=0;
const toSky=m=>m==='dark'?'night':m==='light'?'day':'auto';
let skyMode=toSky(themeMode());
const localBlend=()=>{const d=new Date(),h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;return h<5||h>=19?1:h<7?(7-h)/2:h<17?0:(h-17)/2};
const localSky=()=>localBlend()>=.5?'night':'day';
const blendTarget=()=>skyMode==='auto'?localBlend():Number(skyMode==='night');
const skyMenu=$('#sky-menu'),skyButton=$('#day-night');
const skyControl=skyButton.closest('.sky-control');
let hoverTimer,hoverOpened=false,hoverBlocked=false;
const skyLocked=()=>document.body.classList.contains('sky-transition-ui');
function closeSky(){clearTimeout(hoverTimer);skyMenu.hidden=true;hoverOpened=false;skyButton.setAttribute('aria-expanded','false')}
function openSky(hover=false){if(skyLocked())return;clearTimeout(hoverTimer);skyMenu.hidden=false;hoverOpened=hover;skyButton.setAttribute('aria-expanded','true')}
skyControl.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!hoverBlocked)openSky(true)});
skyControl.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hoverBlocked=false;clearTimeout(hoverTimer);hoverTimer=setTimeout(closeSky,200)}});
skyButton.onclick=()=>{if(skyLocked())return;if(skyMenu.hidden)openSky();else if(hoverOpened)hoverOpened=false;else{closeSky();hoverBlocked=true}};
document.addEventListener('click',e=>{if(!e.target.closest('.sky-control'))closeSky()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSky()});
new MutationObserver(()=>{if(skyLocked()){closeSky();hoverBlocked=true}}).observe(document.body,{attributes:true,attributeFilter:['class']});
function syncSkyUI(sky){applyTheme();const icon=$('#sky-icon');icon.replaceChildren(skyMenu.querySelector(`[data-sky-mode="${skyMode==='auto'?'auto':sky}"] svg`).cloneNode(true));icon.classList.remove('auto-sky');$('#sky-label').textContent=skyMode==='auto'?'自動':sky==='night'?'晚上':'白天';for(const b of skyMenu.querySelectorAll('[data-sky-mode]'))b.setAttribute('aria-pressed',String(b.dataset.skyMode===skyMode));}
async function changeSky(mode){if(!current)return;skyMode=mode;try{localStorage.setItem('office-sky-mode',mode)}catch{}const sky=mode==='auto'?localSky():mode;current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;syncSkyUI(sky);setSkyBlend?.(blendTarget(),false,()=>syncSkyUI(sky));await save(current)}
for(const b of skyMenu.querySelectorAll('[data-sky-mode]'))b.onclick=()=>{closeSky();setTheme(b.dataset.skyMode==='night'?'dark':b.dataset.skyMode==='day'?'light':'auto')};
window.addEventListener('office-theme-change',e=>{const mode=toSky(e.detail);if(mode!==skyMode)changeSky(mode).catch(console.warn)});
function checkSky(){if(current&&skyMode==='auto'&&!document.querySelector('dialog[open]')){const sky=localSky();current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;setSkyBlend?.(blendTarget(),true,()=>syncSkyUI(sky));}}
setInterval(checkSky,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSky()});
function showFloor(level,arrival,openRegions=false,preserveCamera=false,skipCapture=false,navigation=false){
  const floors=floorsOf(current), floor=floors.find(f=>f.level===level)??floors[0];
  let syncFloor,buildResult;const cameraOnly=navigation&&focusExteriorFloor?.(floor.level,()=>syncFloor());
  if(!cameraOnly&&!skipCapture&&floor.level!==activeFloor&&sceneFloor.options.length){const row=records.find(r=>r.id===current.id),oldLevel=activeFloor;if(row&&!row.floorThumbnails?.[oldLevel]){try{const image=captureThumbnail?.();if(image){row.floorThumbnails={...row.floorThumbnails,[oldLevel]:image};saveThumbnail(current.id,image,row.updatedAt,oldLevel).catch(console.warn)}}catch(e){console.warn('樓層縮圖拍攝失敗',e)}}}
  activeFloor=floor.level;try{localStorage.setItem("office-last-floor:"+current.id,String(activeFloor))}catch{}
  sceneFloor.replaceChildren(...floors.map(f=>new Option(`${f.level+(current.buildingSettings?.first??1)}F`,f.level)));
  sceneFloor.value=activeFloor;
  const first=current.buildingSettings?.first??1,total=current.buildingSettings?.total??floors.length;
  $('#scene-level').hidden=false;
  const nav=$('#floor-nav');nav.replaceChildren();$('#scene-level').querySelector('.department-nav')?.remove();for(let n=total;n>=1;n--){const level=n-first,b=document.createElement('button');b.textContent=`${n}F`;b.setAttribute('aria-pressed',String(level===activeFloor));const configured=floors.some(f=>f.level===level);b.dataset.configured=String(configured);b.title=configured?'已配置樓層':'未配置樓層';b.disabled=!configured;if(configured)b.onclick=()=>showFloor(level,undefined,true,false,false,true);nav.append(b)}
  if(['auto','day','night'].includes(skyMode)){const sky=skyMode==='auto'?localSky():skyMode;current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;for(const f of floors)f.sky=sky;}
  syncSkyUI(floor.sky);
  const target=activeFloor===0?current:current.upperFloors.find(f=>f.level===activeFloor);Object.assign(target,normalizeLighting(target));Object.assign(floor,normalizeLighting(target));
  const toggleLight=async(id,value,type)=>{for(const c of target.lightCircuits)if((id===null&&(type?circuitType(c)===type:circuitType(c)!=='ac'))||c.id===id)c.on=value??!c.on;target.lightsOff=target.lightCircuits.filter(c=>c.type!=='ac').every(c=>!c.on);showFloor(activeFloor,undefined,true,true);await save(current)};

  syncFloor=()=>{renderedFloor=floor.level;return apply(floor.objects,floor.edges,floor,{floors,projectId:current.id,buildingSettings:current.buildingSettings,geography:current.geography,level:floor.level,verticals:current.verticals??[],arrival,
    travel:showFloor,toggleLight,preserveCamera});};if(!cameraOnly)buildResult=syncFloor();
  const finish=()=>{if(!cameraOnly)setSkyBlend?.(blendTarget(),false,()=>syncSkyUI(floor.sky));
  showDepartments?.([],{});if(true){floor.departments??=[];
    const host=$('#scene-level'),anchor=[...nav.children].find(b=>b.getAttribute('aria-pressed')==='true');
    const panel=document.createElement('div');panel.className='department-nav';
    const head=document.createElement('header'),title=document.createElement('strong'),close=document.createElement('button');title.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></svg>';const titleText=document.createElement('span');titleText.textContent=`${activeFloor+first}F 區域`;title.append(titleText);close.textContent='×';close.setAttribute('aria-label','關閉區域面板');head.append(title,close);panel.append(head);
    const body=document.createElement('div');body.className='department-nav-list';panel.append(body);
    let active=[],names=true,fill=true;const buttons=[];
    const update=()=>{for(const [b,id] of buttons)b.setAttribute('aria-pressed',String(id==='all'?active.length===floor.departments.length:active.length===1&&active.includes(id)));showDepartments?.(floor.departments.filter(a=>active.includes(a.id)).map(a=>({...a,rects:departmentParts(a,effectiveFootprint(floor))})),{names,fill})};
    for(const a of [{id:'all',name:'全部'},...floor.departments]){const b=document.createElement('button'),dot=document.createElement('i'),label=document.createElement('span'),check=document.createElement('em');dot.style.background=a.color||'transparent';if(!a.color)dot.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>';label.textContent=a.name;check.textContent='✓';b.append(dot,label,check);b.onclick=()=>{active=a.id==='all'?(active.length===floor.departments.length?[]:floor.departments.map(a=>a.id)):(active.length===1&&active[0]===a.id?[]:[a.id]);if(active.length&&$('#overview').getAttribute('aria-pressed')!=='true'||active.length&&$('#building-exterior').getAttribute('aria-pressed')==='true')$('#overview').click();update()};body.append(b);buttons.push([b,a.id])}
    const options=document.createElement('footer');for(const [label,key] of [['顯示標籤','names'],['填充顏色','fill']]){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.setAttribute('role','switch');i.checked=key==='names'?names:fill;i.onchange=()=>{if(key==='names')names=i.checked;else fill=i.checked;update()};l.append(label,i);options.append(l)}if(floor.departments.length)panel.append(options);const lightList=document.createElement('section');lightList.className='circuit-list';const emergencyCells=floor.ceilingRegions?regionCells(floor.ceilingRegions,effectiveFootprint(floor),floor.edges,[],clippedCeilingCells):clippedCeilingCells(floor.edges,floor.ceilingPosition,floor.ceilingSize,effectiveFootprint(floor),[]);const hasEmergency=emergencyCells.some(a=>!a.blocked&&a.rectangular&&(a.region?a.fixture:ceilingKind(a,floor.ceiling))==='emergency'&&!assignmentIds(floor.lightAssignments[a.id]).length);const grouped=new Set();const groups=floor.lightPanels.map(p=>({name:p.name+(floor.edges.some(e=>e.id===p.edge)?"":"（未安裝）"),keys:p.keys}));for(const g of groups)for(const id of g.keys)grouped.add(id);groups.push({name:"其他照明",keys:floor.lightCircuits.filter(c=>!grouped.has(c.id)).map(c=>c.id)});for(const type of ['normal','emergency']){const visible=floor.lightCircuits.filter(c=>circuitType(c)===type&&(c.id!==emergencyCircuit||hasEmergency));if(!visible.length)continue;const heading=document.createElement('strong');heading.textContent=type==='normal'?'正常照明':'緊急照明';lightList.append(heading);for(const group of groups){const g={...group,keys:group.keys.filter(id=>visible.some(c=>c.id===id))};if(!g.keys.length)continue;const title=document.createElement("h4");title.textContent=g.name;lightList.append(title);for(const c of g.keys.map(id=>floor.lightCircuits.find(c=>c.id===id)).filter(Boolean)){const row=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.setAttribute('role','switch');input.checked=c.on;input.onchange=()=>toggleLight(c.id,input.checked);row.append(c.name,input);lightList.append(row)}}const actions=document.createElement('div');actions.className='circuit-actions';for(const [name,value] of [['全亮',true],['全滅',false]]){const b=document.createElement('button');b.type='button';b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${value?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>':'<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11Z"/>'}</svg><span>${name}</span>`;b.setAttribute('aria-pressed',String(groupState(visible,value)));b.onclick=()=>toggleLight(null,value,type);actions.append(b)}lightList.append(actions);}panel.append(lightList);host.append(panel);
    const place=()=>{if(!panel.isConnected||panel.hidden)return;const h=host.getBoundingClientRect(),r=anchor.getBoundingClientRect();panel.style.setProperty('--arrow-y',`${Math.max(12,Math.min(panel.offsetHeight-12,r.top+r.height/2-h.top))}px`)};
    close.onclick=()=>{panel.hidden=true;anchor.setAttribute('aria-expanded','false')};panel.hidden=!openRegions;anchor.setAttribute('aria-expanded',String(openRegions));anchor.onclick=()=>{panel.hidden=!panel.hidden;anchor.setAttribute('aria-expanded',String(!panel.hidden));place()};nav.onscroll=place;requestAnimationFrame(place);update();
  }
};return buildResult?.then?buildResult.then(finish):finish();
}
sceneFloor.onchange=()=>showFloor(Number(sceneFloor.value),undefined,false,false,false,true);
try{await refresh();const last=records.find(r=>r.id===localStorage.getItem('office-layout'));if(last)current=validate(last);}catch(e){msg('本機儲存不可用：'+e.message)}
if(!current)throw Error('找不到選取的辦公室，請返回首頁重新選擇。');
await showFloor(Number(localStorage.getItem("office-last-floor:"+current.id)??0));
$('#project-close').onclick=async()=>{const button=$('#project-close');if(button.disabled)return;button.disabled=true;try{const stored=(await all()).find(r=>r.id===current.id);if(stored&&renderedFloor===activeFloor&&(!stored.floorThumbnails?.[activeFloor])){const image=captureThumbnail?.();if(image)await saveThumbnail(current.id,image,stored.updatedAt,activeFloor);}}catch(e){console.warn('縮圖拍攝失敗',e)}finally{localStorage.removeItem('office-layout');sessionStorage.setItem('office-return-home','1');location.reload();}};
decorateToolbar(dlg);
$("#vent-style").addEventListener("click",e=>{const b=e.target.closest("button[data-vent]");if(!b)return;for(const item of $("#vent-style").querySelectorAll("button[data-vent]"))item.setAttribute("aria-pressed",String(item===b))});$("#ceiling-auto").onclick=()=>change(()=>{draft.ceiling=autoCeiling(planCeilingCells(),draft.objects,{vent:$("#vent-style button[aria-pressed=true]").dataset.vent,smoke:$("#auto-smoke").checked,emergency:$("#auto-emergency").checked})});$("#ceiling-clear").onclick=()=>change(()=>{draft.ceiling={__empty:"tile"};for(const r of draft.ceilingRegions||[])r.fixtures={}});$("#ceiling-reset").onclick=()=>change(()=>{draft.ceiling={};for(const r of draft.ceilingRegions||[])r.fixtures={}});
let clipboard=null,pastePreview=null,alignment=null;
const furnitureTypes=['left','right','copier','shredder','paperCarton'];let furnitureTool='',furniturePreview=null;
function setFurniture(v){furnitureTool=v;furniturePreview=null;for(const k of furnitureTypes)$('#add-'+k).setAttribute('aria-pressed',String(k===v));}
function furnitureAt(x,z,alt){const desk=['left','right'].includes(furnitureTool),o={id:'preview',type:desk?'officeDesk':furnitureTool,variant:desk?furnitureTool:undefined,x:Math.round(x*100)/100,z:Math.round(z*100)/100,rotation:0};{const a=alignMove([o],draft.objects,alt);o.x+=a.dx||0;o.z+=a.dz||0;}return {object:o,fits:valid(o,draft.objects)&&!overlapsVertical(o,draft.verticals)&&rects(o).every(r=>covers(grid(draft),r))};}
function drawFurniturePreview(){if(layer!=='floor'||!furniturePreview)return;ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=furniturePreview.fits?'#65b9e8':'#e46b65';for(const [x,z,X,Z] of rects(furniturePreview.object))ctx.fillRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);ctx.restore();}
dlg.addEventListener('keydown',e=>{if(e.key==='Escape'&&furnitureTool){e.preventDefault();e.stopImmediatePropagation();setFurniture('');alignment=null;draw();}},true);
cv.addEventListener('pointerleave',()=>{if(furniturePreview){furniturePreview=null;draw()}});
const snapSwitch=$('#smart-snap'),guideSwitch=$('#smart-guides'),dimensionSwitch=$('#smart-dimensions'),waterSwitch=$('#ground-watermark'),fillRange=$('#ground-fill'),lineRange=$('#ground-line');
let optionsLayer='';const optionControls=[snapSwitch,guideSwitch,dimensionSwitch,waterSwitch,fillRange,lineRange];
function syncPanelOptions(){if(optionsLayer!==layer){optionsLayer=layer;for(const el of optionControls){let v=null;try{v=localStorage.getItem('panel:'+layer+':'+el.id)}catch{}if(el.type==='checkbox')el.checked=v===null||v==='true';else el.value=v??(el===fillRange?'15':'30');}syncWater();}const circuit=layer==='ac'||layer==='lighting';snapSwitch.parentElement.hidden=circuit||layer==='map';dimensionSwitch.parentElement.hidden=circuit;guideSwitch.parentElement.lastChild.textContent=circuit?'迴路連接線':'輔助線';}
for(const el of optionControls)el.addEventListener('change',()=>{try{localStorage.setItem('panel:'+layer+':'+el.id,el.type==='checkbox'?String(el.checked):el.value)}catch{}});
function syncGroundLists(){for(const id of ['ground-list','ground-action','ground-material','surface-material','surface-shape']){const sel=$('#'+id);let list=sel.nextElementSibling;if(!list?.classList.contains('visible-options')){list=document.createElement('div');list.className='visible-options';sel.after(list);sel.hidden=true;}const sig=JSON.stringify([...sel.options].map(o=>[o.value,o.text,o.disabled]));if(list.dataset.sig!==sig){list.dataset.sig=sig;list.replaceChildren(...[...sel.options].map(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.text.replace(/^[◤◢◥◣]\s*/, '');if(id==='surface-shape')b.prepend(shapeIcon(o.value));b.dataset.value=o.value;b.disabled=o.disabled;b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change'));draw()};return b}));}for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.value===sel.value));}}
function drawPanelAnnotations(){const circuit=layer==='ac'||layer==='lighting';ctx.save();ctx.strokeStyle=ink('#267caa');ctx.fillStyle=ink('#267caa');ctx.lineWidth=1;ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const line=(x,z,X,Z)=>{ctx.beginPath();ctx.moveTo(ox+x*scale,oy+z*scale);ctx.lineTo(ox+X*scale,oy+Z*scale);ctx.stroke()};const label=(x,z,t)=>{const a=ox+x*scale,b=oy+z*scale,w=ctx.measureText(t).width+8;ctx.save();ctx.fillStyle=ink('#eee9df');ctx.fillRect(a-w/2,b-9,w,18);ctx.restore();ctx.fillText(t,a,b)};const box=r=>{const [x,z,X,Z]=r,d=18/scale;if(guideSwitch.checked){ctx.setLineDash([4,4]);line(x,z-d,x,Z+d);line(X,z-d,X,Z+d);line(x-d,z,X+d,z);line(x-d,Z,X+d,Z);ctx.setLineDash([])}if(dimensionSwitch.checked){line(x,z-d,X,z-d);line(x-d,z,x-d,Z);label((x+X)/2,z-d,`${((X-x)).toFixed(2)} m`);label(x-d,(z+Z)/2,`${((Z-z)).toFixed(2)} m`)}};if(circuit){if(guideSwitch.checked){for(const p of draft.lightPanels||[]){if(isACPanel(p)!==(layer==='ac')||p.id!==panelId)continue;const e=draft.edges.find(e=>e.id===p.edge);if(!e)continue;const q=panelPosition(p,e);for(const a of planCeilingCells())if(assignmentIds(draft.lightAssignments[a.id]).includes(circuitId))line(q.x,q.z,a.x,a.z)}}}else if(layer==='map'){const b=bounds(grid(draft));box([b.minX,b.minZ,b.maxX,b.maxZ]);const rs=grid(draft).map(floorRect);for(const r of rs){const [x,z,X,Z]=r;for(const [a,c,A,C,dx,dz] of [[x,z,X,z,0,-.001],[x,Z,X,Z,0,.001],[x,z,x,Z,-.001,0],[X,z,X,Z,.001,0]]){const u=(a+A)/2+dx,v=(c+C)/2+dz;if(rs.some(q=>u>q[0]&&u<q[2]&&v>q[1]&&v<q[3]))continue;if(guideSwitch.checked)line(a,c,A,C);if(dimensionSwitch.checked)label((a+A)/2+dx*9000/scale,(c+C)/2+dz*9000/scale,Math.hypot(A-a,C-c).toFixed(2)+' m')}}}else if(layer==='department'){const r=draft.departments?.find(r=>r.id===departmentId);for(const q of r?.rects||[])box(q);if(r&&dimensionSwitch.checked&&r.rects.length){const q=r.rects[0];label((q[0]+q[2])/2,(q[1]+q[3])/2,r.rects.reduce((n,a)=>n+(a[2]-a[0])*(a[3]-a[1]),0).toFixed(2)+' m²');}}else if(layer==='floor'){const os=[...draft.objects,...draft.edges].filter(o=>chosen(o.id));for(const o of os)for(const r of footprints(o))box(r);if(!os.length){const b=bounds(grid(draft));box([b.minX,b.minZ,b.maxX,b.maxZ]);}}else if(layer==='surface'){const r=draft.groundRegions?.find(r=>r.id===groundEditor.groundId);if(r){for(const q of r.rects)box(q);const q=r.rects[0];if(q&&dimensionSwitch.checked)label(q[0]+r.size.x/2,q[1]+r.size.z/2,`${Math.round(r.size.x*100)} × ${Math.round(r.size.z*100)} cm`);}else {const b=bounds(grid(draft));box([b.minX,b.minZ,b.minX+surfaceSize,b.minZ+surfaceSize]);}}else if(layer==='ceiling'){const a=planCeilingCells().find(a=>!a.blocked);if(a)box([a.x-a.w/2,a.z-a.h/2,a.x+a.w/2,a.z+a.h/2]);}ctx.restore();}
const gridOpacity=()=>Number(lineRange.value)/100;
const wmFill=()=>waterSwitch.checked?Number(fillRange.value)/100:0,wmLine=()=>waterSwitch.checked?Number(lineRange.value)/100:0;
for(const el of [waterSwitch,fillRange,lineRange]){try{const v=localStorage.getItem(el.id);if(v!==null){if(el.type==='checkbox')el.checked=v==='true';else el.value=v}}catch{}el.oninput=()=>{try{localStorage.setItem(el.id,el.type==='checkbox'?String(el.checked):el.value)}catch{}syncWater();draw()}}
function syncWater(){$('#ground-watermark-controls').hidden=!waterSwitch.checked;$('#ground-fill-value').textContent=fillRange.value+'%';$('#ground-line-value').textContent=lineRange.value+'%'}syncWater();
let floorReverse=false,floorSelected=true;$('#floor-sort').onclick=()=>{floorReverse=!floorReverse;draw()};$('#import-top').onclick=()=>$('#import-json').click();$('#left-collapse').onclick=()=>{const el=$('#left-content');el.hidden=!el.hidden;dlg.classList.toggle('left-collapsed',el.hidden);$('#left-collapse').textContent=el.hidden?'▶':'◀';$('#left-collapse').setAttribute('aria-expanded',String(!el.hidden))};

for(const el of [snapSwitch,guideSwitch,dimensionSwitch]){try{el.checked=localStorage.getItem(el.id)!=='false'}catch{}el.onchange=()=>{try{localStorage.setItem(el.id,String(el.checked))}catch{}alignment=null;draw()}}
function footprints(o){if(!o.axis)return rects(o);const w=o.axis==='x'?o.length:(o.width||.12),h=o.axis==='z'?o.length:(o.width||.12);return [[o.x-w/2,o.z-h/2,o.x+w/2,o.z+h/2]]}
function alignMove(moving,fixed,alt){alignment=smartAlign(moving.flatMap(footprints),fixed.flatMap(footprints),8/scale,snapSwitch.checked&&!alt);return alignment}
new MutationObserver(()=>{if(dlg.open&&draft)draw()}).observe(document.body,{attributes:true,attributeFilter:['class']});
const nightPlan=()=>document.body.classList.contains('night-theme');
const ink=color=>planColor(color,nightPlan());
function drawAlignment(){if(!alignment||layer!=='floor')return;ctx.save();ctx.lineWidth=1.3;ctx.strokeStyle=ink('#e6a023');ctx.setLineDash([5,4]);for(const l of (guideSwitch.checked?alignment.lines.slice(0,12):[])){ctx.beginPath();if(l.axis===0){ctx.moveTo(ox+l.at*scale,oy+l.from*scale);ctx.lineTo(ox+l.at*scale,oy+l.to*scale)}else{ctx.moveTo(ox+l.from*scale,oy+l.at*scale);ctx.lineTo(ox+l.to*scale,oy+l.at*scale)}ctx.stroke()}ctx.setLineDash([]);ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(const g of (dimensionSwitch.checked?alignment.gaps:[])){const a=(g.axis?oy:ox)+g.a*scale,b=(g.axis?oy:ox)+g.b*scale,c=(g.axis?ox:oy)+g.cross*scale;ctx.strokeStyle=ink(g.equal?'#168d65':'#d99124');ctx.beginPath();if(g.axis){ctx.moveTo(c,a);ctx.lineTo(c,b);for(const y of [a,b]){ctx.moveTo(c-5,y);ctx.lineTo(c+5,y)}}else{ctx.moveTo(a,c);ctx.lineTo(b,c);for(const x of [a,b]){ctx.moveTo(x,c-5);ctx.lineTo(x,c+5)}}ctx.stroke();const t=`${Math.round((g.b-g.a)*1000)/10} cm`,x=g.axis?c:(a+b)/2,y=g.axis?(a+b)/2:c;ctx.fillStyle=ink('#fff');ctx.fillRect(x-ctx.measureText(t).width/2-4,y-9,ctx.measureText(t).width+8,18);ctx.fillStyle=ctx.strokeStyle;ctx.fillText(t,x,y)}ctx.restore()}
function alignPaste(x,z,alt){const shift=o=>({...o,x:o.x+x-clipboard.x,z:o.z+z-clipboard.z});const a=alignMove([...clipboard.objects,...clipboard.edges].map(shift),[...draft.objects,...draft.edges],alt);return {x:x+a.dx,z:z+a.dz}}
let multi=new Set(),verticalTool='',verticalDrag=null;const chosen=id=>selected===id||selected==="all"||multi.has(id);let boundaryTool="none";function setTool(v){boundaryTool=v;if(v!=="none"){setFurniture("");setVerticalTool("");}for(const b of document.querySelectorAll("#boundary-tool button"))b.setAttribute("aria-pressed",String(b.dataset.tool===v))}for(const b of document.querySelectorAll("#boundary-tool button"))b.onclick=()=>setTool(boundaryTool===b.dataset.tool?"none":b.dataset.tool);dlg.addEventListener("keydown",e=>{if(e.key==="Escape"&&boundaryTool!=="none"){e.preventDefault();e.stopImmediatePropagation();setTool("none");return}if(layer==="floor"&&e.key==="Delete"&&!e.target.closest("input,textarea,select,[contenteditable=true]")&&(selected||multi.size)){e.preventDefault();$("#delete-desk").click()}});
let departmentId='',departmentAction='select';
let deptDrag=null;
const {syncDepartments,finishDepartment,startDeptDrag,moveDept,drawDepartments}=createRegionEditor(editorBase({get departmentId(){return departmentId},set departmentId(v){departmentId=v},get departmentAction(){return departmentAction},set departmentAction(v){departmentAction=v},get deptDrag(){return deptDrag},set deptDrag(v){deptDrag=v},get draft(){return draft},set draft(v){draft=v},get layer(){return layer},set layer(v){layer=v},get scale(){return scale},set scale(v){scale=v},get ox(){return ox},set ox(v){ox=v},get oy(){return oy},set oy(v){oy=v},get $(){return $},get dlg(){return dlg},get directions(){return directions},get change(){return change},get draw(){return draw},get pos(){return pos},get snapSwitch(){return snapSwitch},get copy(){return copy},get cv(){return cv},get ctx(){return ctx},get projectDialog(){return projectDialog},get clip(){return clip},get effectiveFootprint(){return effectiveFootprint},get uid(){return uid},get subtract(){return subtract},get union(){return union},get departmentParts(){return departmentParts},get outlines(){return outlines}}));
let regionDrag=null;
const groundEditor=editorManager.register('surface',{get draft(){return draft},set draft(v){draft=v},get layer(){return layer},set layer(v){layer=v},get ox(){return ox},set ox(v){ox=v},get oy(){return oy},set oy(v){oy=v},get scale(){return scale},set scale(v){scale=v},get $(){return $},get change(){return change},get migrateGround(){return migrateGround},get syncMode(){return syncMode},get draw(){return draw},get groundParts(){return groundParts},get ctx(){return ctx},get carpetPosition(){return carpetPosition},get c(){return c},get woodFallback(){return woodFallback},get wmFill(){return wmFill},get wmLine(){return wmLine},get gridOpacity(){return gridOpacity},get nightPlan(){return nightPlan},get drawDoorTileWatermark(){return drawDoorTileWatermark},get drawSurfaceLayer(){return drawSurfaceLayer},get cv(){return cv},get pos(){return pos},get surfaceCell(){return surfaceCell},get surfaceGrid(){return surfaceGrid},get paintSurface(){return paintSurface}});

const ceilingEditor=editorManager.register('ceiling', {get draft(){return draft},$: $,draw,uid,effectiveFootprint,copy,change,clip,subtract,union,checkpoint,planCeilingCells,msg});
const finishRegion=d=>ceilingEditor.finishRegion(d);

let layer="floor",patternDrag=null;const patternHome=$('#pattern-tools').parentElement;
const patternMode=()=>layer==='carpet'||(layer==='surface'&&groundEditor.shift&&!draft.groundRegions)||(layer==='ceiling'&&ceilingEditor.shift);
const patternKey=()=>layer==='ceiling'?'ceilingPosition':layer==='carpet'?'carpetPosition':'tilePosition';
const activeCeilingRegion=()=>layer==='ceiling'?draft.ceilingRegions?.find(r=>r.id===ceilingEditor.regionId):null;
const setPatternPos=p=>{const r=activeCeilingRegion();if(r)r.position=p;else draft[patternKey()]=p};
const patternPos=()=>layer==='ceiling'?(activeCeilingRegion()?.position||draft.ceilingPosition||{x:-5/3,z:-5/3}):layer==='carpet'?carpetPosition(draft):(draft.tilePosition||{x:0,z:0});
let boundaryAxis="x";for(const b of $("#boundary-axis").querySelectorAll("[data-axis]"))b.onclick=()=>{boundaryAxis=b.dataset.axis;for(const a of $("#boundary-axis").querySelectorAll("[data-axis]"))a.setAttribute("aria-pressed",String(a===b))};
function syncMode(){ syncPanelOptions(); $("#map-tools").hidden=layer!=="map"; $("#lighting-tools").hidden=layer!=="lighting"&&layer!=="ac"; $("#department-tools").hidden=layer!=="department";for(const el of dlg.querySelectorAll('.floor-only,.editor-selection button:not(#undo):not(#redo)'))el.hidden=layer!=='floor';const panel=$('#pattern-tools'),slot=$('#ceiling-pattern-slot');if(layer==='ceiling'){if(panel.parentElement!==slot)slot.append(panel)}else if(panel.parentElement===slot)patternHome.append(panel);panel.hidden=!patternMode();}

$('#ceiling-align-reset').onclick=()=>change(()=>{setPatternPos({x:-5/3,z:-5/3})});
for(const b of dlg.querySelectorAll('[data-anchor]'))b.onclick=()=>{if(patternMode())change(()=>{const r=activeCeilingRegion();if(r?.rects.length){const a=b.dataset.anchor,x=Math.min(...r.rects.map(q=>q[0])),X=Math.max(...r.rects.map(q=>q[2])),z=Math.min(...r.rects.map(q=>q[1])),Z=Math.max(...r.rects.map(q=>q[3]));setPatternPos({x:a.includes('left')?x:a.includes('right')?X:(x+X)/2,z:a.includes('top')?z:a.includes('bottom')?Z:(z+Z)/2})}else setPatternPos(anchorCarpet(draft,b.dataset.anchor))})};
function nudge(dx,dz){if(patternMode()){const p=patternPos();change(()=>{setPatternPos({x:p.x+dx,z:p.z+dz})});return}if(layer!=='floor'||(!selected&&!multi.size))return;const n=copy(draft);if(n.verticals.some(v=>v.id===selected)){const v=n.verticals.find(v=>v.id===selected);v.x+=dx;v.z+=dz;if(verticalFits(v,[n,...n.otherFloors],n.verticals))change(()=>{draft=n});return}for(const o of [...n.objects,...n.edges])if(chosen(o.id)){o.x+=dx;o.z+=dz}if(n.edges.every(o=>!overlap(o,n.edges))&&n.objects.every(o=>valid(o,n.objects)&&!overlapsVertical(o,n.verticals)&&rects(o).every(r=>covers(grid(n),r)))&&n.edges.every(o=>!overlap(o,n.edges)))change(()=>{draft=n});else msg('位置重疊或超出範圍')}
const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
for(const b of dlg.querySelectorAll('[data-nudge]'))b.onclick=()=>{const [x,z]=directions['Arrow'+b.dataset.nudge[0].toUpperCase()+b.dataset.nudge.slice(1)];nudge(x*.01,z*.01)};
dlg.addEventListener('keydown',e=>{if(!directions[e.key]||e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(!patternMode()&&layer!=='floor')return;e.preventDefault();const [x,z]=directions[e.key],step=e.shiftKey?.1:e.ctrlKey?.001:.01;nudge(x*step,z*step)});

let planView={zoom:1,x:0,y:0}, panning=false, panDrag=null;
const fitButton=$("#plan-fit");
const planCenter=()=>({x:cv.width/2,y:cv.height/2});
function resetPlan(){planView={zoom:1,x:0,y:0};fitButton.textContent="100%"}
function zoomBy(factor,anchor=planCenter()){
  planView=zoomPlan(planView,factor,anchor,planCenter());
  fitButton.textContent=Math.round(planView.zoom*100)+"%";
  draw();
}
function planPixel(e){
  const r=cv.getBoundingClientRect();
  return {x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height};
}
$("#plan-zoom-in").onclick=()=>zoomBy(1.25);
$("#plan-zoom-out").onclick=()=>zoomBy(.8);
fitButton.onclick=()=>{resetPlan();draw()};
$("#plan-pan").onclick=()=>{
  panning=!panning;if(panning){setVerticalTool("");verticalDrag=null;draw();}
  $("#plan-pan").setAttribute("aria-pressed",String(panning));
  cv.classList.toggle("plan-panning",panning);
};
cv.addEventListener("wheel",e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015),planPixel(e))},{passive:false});
const layerButtons=document.querySelectorAll("[data-layer]");for(const b of layerButtons)b.onclick=()=>{pastePreview=null;alignment=null;setFurniture("");setVerticalTool("");verticalDrag=null;layer=b.dataset.layer;editorManager.activate(layer);for(const a of layerButtons)a.setAttribute("aria-pressed",String(a===b));$("#ceiling-tools").hidden=layer!=="ceiling";$("#surface-tools").hidden=layer!=="surface";selected=null;multi.clear();syncMode();draw()};$("#watermark").oninput=draw;$("#wall-color").onchange=()=>change(()=>{draft.wallColor=$("#wall-color").value;for(const e of draft.edges)if(e.type==="wall")delete e.color});const paletteFields={"pillar-color":["pillar","#eee9df"],"blind-color":["blind","#747a7c"],"carpet-a":["a","#505153"],"carpet-b":["b","#626365"],"tile-a":["tileA",doorTileColors.tileA],"tile-b":["tileB",doorTileColors.tileB],"wood-color":["wood",woodFallback]};for(const [id,[k]] of Object.entries(paletteFields))$("#"+id).onchange=()=>change(()=>{(draft.palette??={})[k]=$("#"+id).value;if(k==="pillar")for(const e of draft.edges)if(e.type==="pillar")delete e.color});$("#sky").onchange=()=>change(()=>draft.sky=$("#sky").value);setupPanelControls(dlg,(values)=>change(()=>{for(const [id,value] of Object.entries(values)){if(id==='wall-color'){draft.wallColor=value;for(const e of draft.edges)if(e.type==='wall')delete e.color;}else{const [k]=paletteFields[id];(draft.palette??={})[k]=value;if(k==='pillar')for(const e of draft.edges)if(e.type==='pillar')delete e.color;}}}));
$("#scenery").onchange=()=>change(()=>draft.scenery=normalizeScenery($("#scenery").value));const splitLabel=$("#window-split-label"),splitButtons=[...$("#window-split").querySelectorAll("[data-split]")];for(const b of splitButtons)b.onclick=()=>{const e=draft?.edges?.find(e=>e.id===selected&&["window","panelWall","meetingGlass"].includes(e.type));if(layer!=="floor"||!e)return;change(()=>{e.splitStart=b.dataset.split})};let circuitId='default',panelId='',placingSwitch=false;
let panelDrag=null,lightingSignature='',allowShared=false,sharedContext='';
const {circuitColor,isACPanel,newCircuit,removeKeys,choosePanel,chooseKey,deleteSwitch,resizeSwitch,syncLightingTools,wallAt,attachSwitch,assignLights,circuitColors}=createCircuitEditorBase(editorBase({get activeFloor(){return activeFloor},get ceilingKind(){return ceilingKind},get draft(){return draft},set draft(v){draft=v},get layer(){return layer},set layer(v){layer=v},get circuitId(){return circuitId},set circuitId(v){circuitId=v},get panelId(){return panelId},set panelId(v){panelId=v},get placingSwitch(){return placingSwitch},set placingSwitch(v){placingSwitch=v},get panelDrag(){return panelDrag},set panelDrag(v){panelDrag=v},get lightingSignature(){return lightingSignature},set lightingSignature(v){lightingSignature=v},get allowShared(){return allowShared},set allowShared(v){allowShared=v},get sharedContext(){return sharedContext},set sharedContext(v){sharedContext=v},get scale(){return scale},set scale(v){scale=v},get $(){return $},get uid(){return uid},get draw(){return draw},get change(){return change},get projectDialog(){return projectDialog},get normalizeLighting(){return normalizeLighting},get emergencyCircuit(){return emergencyCircuit},get circuitType(){return circuitType},get groupState(){return groupState},get assignmentIds(){return assignmentIds},get selectLamps(){return selectLamps},get planCeilingCells(){return planCeilingCells},get hitEdge(){return hitEdge},get msg(){return msg},get checkpoint(){return checkpoint}}));
const floorHeading=createFloorHeading($('#editor-title'),name=>{if(draft&&name!==(draft.floorName||''))change(()=>{draft.floorName=name})});
let spawnPick=null;
$('#spawn-set').onclick=()=>{spawnPick={};msg('在平面圖點選起始位置，再點選面向方向');};
$('#spawn-clear').onclick=()=>{spawnPick=null;change(()=>delete draft.spawn);};
cv.addEventListener('pointerdown',e=>{if(!spawnPick||layer!=='floor'||e.button!==0)return;e.stopImmediatePropagation();e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-ox)/scale,z=(e.clientY-r.top-oy)/scale;if(!spawnPick.point){if(!grid(draft).some(k=>{const a=floorRect(k);return x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]})){msg('請選擇樓層內的位置');return;}spawnPick.point={x,z};msg('再點選人物面向的方向');return;}const p=spawnPick.point;if(Math.hypot(x-p.x,z-p.z)<.05)return;spawnPick=null;change(()=>draft.spawn={...p,yaw:Math.atan2(x-p.x,z-p.z)});},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')spawnPick=null;},true);
function draw(){if(!draft)return;$("#spawn-status").textContent=draft.spawn?"已指定起始位置":"自動選擇入口或安全位置";floorHeading.render(draft);syncLightingTools();ceilingEditor.render();groundEditor.render();syncDepartments();syncMode();if(patternMode()){const p=patternPos();$("#pattern-offset").value=`X ${(p.x*100).toFixed(1)} / Z ${(p.z*100).toFixed(1)} cm`}syncFloorTools();syncGroundLists();const splitEdge=layer==="floor"?draft.edges?.find(e=>e.id===selected&&["window","panelWall","meetingGlass"].includes(e.type)):null;splitLabel.hidden=!splitEdge;if(splitEdge){const current=splitEdge.splitStart||(splitEdge.axis==="z"?"max":"min");for(const b of splitButtons){b.textContent=b.dataset.split==="center"?"置中":b.dataset.split==="min"?(splitEdge.axis==="z"?"上端":"左端"):(splitEdge.axis==="z"?"下端":"右端");b.setAttribute("aria-pressed",String(b.dataset.split===current))}}$("#seat-detail").hidden=!draft.objects.some(o=>o.id===selected&&o.type==="officeDesk");const w=cv.width,h=cv.height;const cp=carpetPosition(draft);const fb=bounds(grid(draft));Object.assign(limits,fb);
const doorTiles=doorTileRects(draft.edges||[]);
for(const [x,z,X,Z] of (drag?.initial?doorTileRects(drag.initial.edges||[]):doorTiles)){fb.minX=Math.min(fb.minX,x);fb.minZ=Math.min(fb.minZ,z);fb.maxX=Math.max(fb.maxX,X);fb.maxZ=Math.max(fb.maxZ,Z)}
scale=Math.min(w/(fb.maxX-fb.minX+1),h/(fb.maxZ-fb.minZ+1))*planView.zoom;if(layer==="map"){const keys=grid(draft),all=[...new Set(keys.flatMap(k=>[k,...neighbors(k)]))],b=bounds(all);scale=Math.min(w/(b.maxX-b.minX+.5),h/(b.maxZ-b.minZ+.5))*planView.zoom;ox=w/2+planView.x-(b.minX+b.maxX)/2*scale;oy=h/2+planView.y-(b.minZ+b.maxZ)/2*scale;ctx.fillStyle=ink("#eee9df");ctx.fillRect(0,0,w,h);for(const k of all){const r=floorRect(k),x=ox+r[0]*scale,y=oy+r[1]*scale,W=(r[2]-r[0])*scale,H=(r[3]-r[1])*scale;ctx.fillStyle=ink(keys.includes(k)?"#899aa7":"#dce5eb");ctx.fillRect(x+2,y+2,W-4,H-4)}
if(waterSwitch.checked){ctx.save();ctx.fillStyle=ink('#eeeee5');ctx.strokeStyle=ink('#68776c');ctx.lineWidth=1.5;const footprint=r=>{const [x,z,X,Z]=r;ctx.globalAlpha=wmFill();ctx.fillRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);ctx.globalAlpha=wmLine();ctx.strokeRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale)};for(const o of draft.objects||[])for(const r of rects(o))footprint(r);for(const v of draft.verticals||[])footprint(verticalRect(v));for(const e of draft.edges||[]){if(e.type==='pillar'){const a=e.axis==='x'?e.length:e.width,b=e.axis==='z'?e.length:e.width;footprint([e.x-a/2,e.z-b/2,e.x+a/2,e.z+b/2])}else{const [a,b]=ends(e);ctx.globalAlpha=wmLine();ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ox+a[0]*scale,oy+a[1]*scale);ctx.lineTo(ox+b[0]*scale,oy+b[1]*scale);ctx.stroke()}}ctx.restore()}
for(const k of all){const r=floorRect(k);ctx.fillStyle=ink("#365e80");ctx.font="24px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(keys.includes(k)?"−":"＋",ox+(r[0]+r[2])*scale/2,oy+(r[1]+r[3])*scale/2)}drawPanelAnnotations();return}ox=w/2+planView.x-(fb.minX+fb.maxX)/2*scale;oy=h/2+planView.y-(fb.minZ+fb.maxZ)/2*scale;ctx.fillStyle=ink('#eee9df');ctx.fillRect(0,0,w,h);ctx.fillStyle=ink('#c1c5c7');for(const k of grid(draft)){const r=floorRect(k);ctx.fillRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.save();ctx.beginPath();for(const k of grid(draft)){const r=floorRect(k);ctx.rect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.clip();if(layer==='carpet'){const t=c.carpetTile;for(let i=Math.floor((fb.minX-cp.x)/t);cp.x+i*t<fb.maxX;i++)for(let j=Math.floor((fb.minZ-cp.z)/t);cp.z+j*t<fb.maxZ;j++){ctx.fillStyle=(i+j)%2===0?(draft.palette?.a||'#505153'):(draft.palette?.b||'#626365');ctx.fillRect(ox+(cp.x+i*t)*scale,oy+(cp.z+j*t)*scale,t*scale+.3,t*scale+.3)}}ctx.strokeStyle=ink('#aab0b3');ctx.lineWidth=1;if(layer==='carpet'){for(let x=cp.x+Math.ceil((fb.minX-cp.x)/c.carpetTile)*c.carpetTile;x<=fb.maxX;x+=c.carpetTile){ctx.beginPath();ctx.moveTo(ox+x*scale,0);ctx.lineTo(ox+x*scale,h);ctx.stroke()}for(let z=cp.z+Math.ceil((fb.minZ-cp.z)/c.carpetTile)*c.carpetTile;z<=fb.maxZ;z+=c.carpetTile){ctx.beginPath();ctx.moveTo(0,oy+z*scale);ctx.lineTo(w,oy+z*scale);ctx.stroke()}}ctx.restore();for(const e of draft.edges||[]){const side=exteriorSide(e);if(!cutsFloor(e))continue;const neg=side==="negative";ctx.fillStyle=ink("#eee9dfaa");if(e.axis==="x"){const y=oy+e.z*scale;ctx.fillRect(ox+(e.x-e.length/2)*scale,neg?0:y,e.length*scale,neg?y:h-y)}else{const x=ox+e.x*scale;ctx.fillRect(neg?0:x,oy+(e.z-e.length/2)*scale,neg?x:w-x,e.length*scale)}}if(layer==='surface'&&!draft.groundRegions)drawDoorTileWatermark(w,h);if(layer==='surface'){if(draft.groundRegions)groundEditor.drawGround();else drawSurfaceLayer(w,h);}else if(layer==='floor'){
  // Read-only ground watermark, clipped to the same effective footprint as 3D.
  ctx.save();ctx.globalAlpha=wmFill();ctx.beginPath();
  for(const [x,z,X,Z] of effectiveFootprint(draft))ctx.rect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);
  ctx.clip();
  if(Array.isArray(draft.groundRegions))groundEditor.drawGround();
  else {
    const t=c.carpetTile;
    for(let i=Math.floor((fb.minX-cp.x)/t);cp.x+i*t<fb.maxX;i++)for(let j=Math.floor((fb.minZ-cp.z)/t);cp.z+j*t<fb.maxZ;j++){
      ctx.fillStyle=(i+j)%2===0?(draft.palette?.a||'#505153'):(draft.palette?.b||'#626365');
      const x=ox+(cp.x+i*t)*scale,z=oy+(cp.z+j*t)*scale;
      ctx.globalAlpha=wmFill();ctx.fillRect(x,z,t*scale,t*scale);ctx.globalAlpha=wmLine();ctx.strokeStyle=nightPlan()?'#b3c8d5':'#68747e';ctx.lineWidth=1;ctx.strokeRect(x,z,t*scale,t*scale);
    }
    drawSurfaceLayer(w,h);
  }
  ctx.restore();
  drawDoorTileWatermark(w,h);
}ctx.save();if(layer==='carpet'||layer==='surface'||layer==='department'||layer==='ceiling'||layer==='lighting'||layer==='ac')ctx.globalAlpha=wmFill();drawVerticals();for(const s of draft.objects){ctx.save();ctx.translate(ox+s.x*scale,oy+s.z*scale);ctx.rotate(-s.rotation*Math.PI/180);ctx.scale(scale,scale);ctx.fillStyle=ink(chosen(s.id)?'#f8dc8b':'#eeeee5');ctx.strokeStyle=ink('#68776c');ctx.lineWidth=.025;if(s.type!=='officeDesk'){const [w,d]=equipmentSizes[s.type];ctx.fillRect(-w/2,-d/2,w,d);ctx.strokeRect(-w/2,-d/2,w,d);ctx.fillStyle=ink('#536579');ctx.fillRect(-w/3,d/4,w*2/3,.035);ctx.restore();continue}ctx.beginPath();const p=s.variant==='left'?[[-.6,0],[.6,0],[.6,.7],[-.23,.7],[-.23,1.55],[-.6,1.55]]:[[-.6,0],[.6,0],[.6,1.55],[.23,1.55],[.23,.7],[-.6,.7]];p.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=ink('#83965b');ctx.fillRect(-.6,0,1.2,.06);ctx.fillStyle=ink('#536579');ctx.font='0.10px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';const extra=Object.values(s.parts||{}).filter(p=>p.kind&&!p.hidden);const icons=[['top','▱'],['under','▤'],['chair','♧']].filter(([k])=>k==='top'?(!s.parts?.laptop?.hidden||extra.some(p=>p.surface!=='under')):k==='under'?(!s.parts?.cabinet?.hidden||extra.some(p=>p.surface==='under')):!s.parts?.chair?.hidden);icons.forEach(([,v],i)=>ctx.fillText(v,-.48+i*.15,.19));ctx.restore()}for(const e of draft.edges||[]){if(e.type==="pillar"){const a=(e.axis==="x"?e.length:e.width)*scale,b=(e.axis==="z"?e.length:e.width)*scale;ctx.fillStyle=e.color||draft.palette?.pillar||"#eee9df";ctx.fillRect(ox+e.x*scale-a/2,oy+e.z*scale-b/2,a,b);ctx.strokeStyle=ink(chosen(e.id)?"#d8a82e":"#666");ctx.lineWidth=2;ctx.strokeRect(ox+e.x*scale-a/2,oy+e.z*scale-b/2,a,b);if(e.id===selected)for(const [u,v] of handles(e)){ctx.fillStyle=ink("#fff");ctx.fillRect(ox+u*scale-4,oy+v*scale-4,8,8);ctx.strokeRect(ox+u*scale-4,oy+v*scale-4,8,8)}continue}ctx.strokeStyle=chosen(e.id)?ink('#d8a82e'):['window','meetingGlass'].includes(e.type)?ink('#498da9'):['door','meetingDoor'].includes(e.type)?ink('#38363c'):e.color||draft.wallColor||'#eee9df';ctx.lineWidth=chosen(e.id)?9:5;ctx.beginPath();ctx.moveTo(ox+(e.x-(e.axis==='x'?e.length/2:0))*scale,oy+(e.z-(e.axis==='z'?e.length/2:0))*scale);ctx.lineTo(ox+(e.x+(e.axis==='x'?e.length/2:0))*scale,oy+(e.z+(e.axis==='z'?e.length/2:0))*scale);ctx.stroke();if(['window','panelWall','meetingGlass'].includes(e.type)){const parts=windowParts(e.length,e.splitStart||(e.axis==='z'?'max':'min'),e.panelWidth||1);let offset=-e.length/2;ctx.lineWidth=1;ctx.strokeStyle=ink('#315f73');for(const part of parts.slice(0,-1)){offset+=part;const px=ox+(e.x+(e.axis==='x'?offset:0))*scale,pz=oy+(e.z+(e.axis==='z'?offset:0))*scale;ctx.beginPath();ctx.moveTo(px-(e.axis==='z'?5:0),pz-(e.axis==='x'?5:0));ctx.lineTo(px+(e.axis==='z'?5:0),pz+(e.axis==='x'?5:0));ctx.stroke()}}if(e.type==='meetingDoor'){const p=meetingDoorPose(e);ctx.save();ctx.translate(ox+e.x*scale,oy+e.z*scale);if(e.axis==='z')ctx.rotate(-Math.PI/2);ctx.fillStyle=ink('#f5f5f3');for(const side of [-1,1])ctx.fillRect((side<0?-e.length/2:e.length/2-p.frame)*scale,-.06*scale,p.frame*scale,.12*scale);const r=p.radius*scale,x=p.hingeX*scale,z=p.face*(.06-.0225-p.inset)*scale,start=p.side===1?Math.PI:0,end=p.normal*Math.PI/2;ctx.strokeStyle=ink('#6d7583');ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x,z+p.normal*r);ctx.stroke();ctx.beginPath();ctx.arc(x,z,r,start,end,p.side*p.normal>0);ctx.stroke();if(e.reader!=='none'){ctx.fillStyle=ink('#263b4a');ctx.fillRect(p.readerSide*(e.length/2+.12)*scale-4,p.face*7-3,8,6)}ctx.restore()}if(e.type==='door'){
  const {jamb,leafWidth,hingeDepth}=doorDimensions(e.length);
  const half=(e.length/2-jamb)*scale, radius=leafWidth*scale, depth=hingeDepth*scale, normal=exteriorSide(e)==='positive'?-1:1;
  ctx.save();
  ctx.translate(ox+e.x*scale,oy+e.z*scale);
  if(e.axis==='z'){ctx.rotate(Math.PI/2);ctx.scale(1,-1)}
  ctx.scale(1,normal);
  ctx.strokeStyle=ink('#6d7583');
  ctx.lineWidth=1.5;
  for(const side of [-1,1]){
    const hinge=side*half;
    ctx.beginPath();
    ctx.moveTo(hinge,depth);
    ctx.lineTo(hinge,depth+radius);
    ctx.arc(hinge,depth,radius,Math.PI/2,side<0?0:Math.PI,side<0);
    ctx.stroke();
  }
  ctx.restore();
}if(isDirectional(e)){const sign=exteriorSide(e)==='positive'?-1:1,dx=e.axis==='z'?sign:0,dy=e.axis==='x'?sign:0,x=ox+e.x*scale,y=oy+e.z*scale;ctx.strokeStyle=ink('#2784d8');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+dx*7,y+dy*7);ctx.lineTo(x+dx*22,y+dy*22);ctx.lineTo(x+dx*15-dy*5,y+dy*15+dx*5);ctx.moveTo(x+dx*22,y+dy*22);ctx.lineTo(x+dx*15+dy*5,y+dy*15-dx*5);ctx.stroke()}if(['window','panelWall','meetingGlass'].includes(e.type)&&e.id===selected&&e.splitStart!=='center'){const [u,v]=ends(e)[(e.splitStart||(e.axis==='z'?'max':'min'))==='max'?1:0];ctx.fillStyle=ink('#2784d8');ctx.fillRect(ox+u*scale-4,oy+v*scale-15,8,8)}if(e.id===selected){for(const [x,z] of ends(e)){ctx.beginPath();ctx.arc(ox+x*scale,oy+z*scale,6,0,Math.PI*2);ctx.fillStyle=joinedEnds(e,draft.edges).some(p=>Math.hypot(p[0]-x,p[1]-z)<.001)?'#48b981':'#fff';ctx.fill();ctx.stroke()}}}ctx.restore();if(layer==='ceiling'||(layer==='lighting'||layer==='ac')){ctx.fillStyle=planWatermark(1-wmFill(),nightPlan());ctx.fillRect(0,0,w,h);for(const a of planCeilingCells()){const x=ox+a.x*scale,y=oy+a.z*scale,tw=scale*a.w,th=scale*a.h,t=Math.min(tw,th),k=a.region? (a.blocked?"tile":a.fixture):ceilingKind(a,draft.ceiling);ctx.strokeStyle=planCeilingGrid(draft.ceilingGridColor,nightPlan());ctx.lineWidth=1;ctx.save();ctx.globalAlpha=gridOpacity();for(const [l,t,r,d] of a.parts){ctx.strokeRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);}ctx.restore();if(a.blocked)continue;if(k!=='tile'){const ids=assignmentIds(draft.lightAssignments[a.id]),own=ids.includes(circuitId),locked=ids.length&&!own;ctx.save();if((layer==='lighting'||layer==='ac')){ctx.globalAlpha=locked?(allowShared?.48:.22):1;if((layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))&&ids.length){ctx.fillStyle=circuitColor(own?circuitId:ids[0]);ctx.fillRect(x-tw*.48,y-th*.48,tw*.96,th*.96)}}ctx.fillStyle=ink(k==='lamp'?'#fff4bf':'#b3bdc4');ctx.fillRect(x-tw*.36,y-th*.36,tw*.72,th*.72);ctx.fillStyle=k==='lamp'?(nightPlan()?'#705b28':'#80651f'):ink('#52616c');ctx.font=`${t*.65}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k==='fan'?'◉':k==='vent'?'▤':k==='roundVent'?'◎':k==='smoke'?'•':k==='emergency'?'○':'▣',x,y);ctx.restore();if((layer==='lighting'||layer==='ac')&&(layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))){ctx.save();if(locked&&!allowShared){ctx.strokeStyle='#aab8c4';ctx.fillStyle='#aab8c4';ctx.lineWidth=1;const r=Math.max(2,t*.10);ctx.strokeRect(x-r*.65,y-r*1.3,r*1.3,r*1.4);ctx.fillRect(x-r,y-r*.2,r*2,r*1.5)}if(ids.length>1){ctx.fillStyle='#263b4b';ctx.beginPath();ctx.arc(x+t*.32,y-t*.32,Math.max(5,t*.15),0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font=`${Math.max(8,t*.23)}px sans-serif`;ctx.fillText(String(ids.length),x+t*.32,y-t*.32)}ctx.restore()}}}
// Draw exact physical footprints above the watermark and clipped grid.
ctx.save();ctx.fillStyle='rgba(190,65,65,.38)';ctx.strokeStyle='rgba(220,100,100,.85)';ctx.lineWidth=1;
for(const [l,t,r,d] of ceilingObstacleRects(draft.edges)){ctx.fillRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);ctx.strokeRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);}ctx.restore();
}const sideEdge=draft.edges?.find(e=>e.id===selected&&e.type!=="pillar");$("#boundary-side-label").hidden=!sideEdge;$("#window-floor-label").hidden=sideEdge?.type!=="window";if(sideEdge?.type==="window")$("#window-floor").value=sideEdge.keepFloor?"keep":"none";$("#flip-boundary").hidden=!isDirectional(sideEdge);
$("#door-tile-depth-label").hidden=sideEdge?.type!=="door";
if(sideEdge?.type==="door") $("#door-tile-depth").value=doorTileDepth(sideEdge);if(sideEdge){$("#boundary-side").value=exteriorSide(sideEdge);$("#boundary-side").options[0].disabled=isDirectional(sideEdge)}const me=sideEdge;$('#meeting-options').hidden=me?.type!=='meetingDoor';$('#meeting-fans-label').hidden=me?.type!=='meetingGlass';$('#panel-width-label').hidden=!['window','panelWall','meetingGlass'].includes(me?.type);if(me?.type==='meetingDoor'){$('#meeting-number').value=me.number||'';$('#meeting-leafInset').value=Math.round(meetingDoorPose(me).inset*100);$('#meeting-frameWidth').value=Math.round(meetingFrameWidth(me)*100);$('#meeting-frameWidth').max=Math.max(1,Math.floor(Math.min(.5,(me.length-.24)/2)*100));for(const [k,v] of Object.entries({hinge:'left',swing:'in',reader:'right',roomFace:'normal'}))$('#meeting-'+k).value=me[k]||v}if(me?.type==='meetingGlass')$('#meeting-fans').value=me.fans??1;if(['window','panelWall','meetingGlass'].includes(me?.type))$('#panel-width').value=Math.round((me.panelWidth||1)*100);const pillar=draft.edges?.find(e=>e.id===selected&&e.type==='pillar');$('#pillar-size').hidden=!pillar;if(pillar){$('#pillar-length').value=Math.round(pillar.length*100);$('#pillar-width').value=Math.round(pillar.width*100)}$('#wall-color').value=draft.wallColor||'#eee9df';for(const [id,[k,v]] of Object.entries(paletteFields))$('#'+id).value=draft.palette?.[k]||v;for(const el of dlg.querySelectorAll('[data-hex-for]'))if(document.activeElement!==el)el.value=$('#'+el.dataset.hexFor).value.toUpperCase();$('#sky').value=draft.sky||'day';$('#scenery').value=normalizeScenery(draft.scenery);if(drag?.box){ctx.strokeStyle=ink('#548fcb');ctx.fillStyle=ink('#548fcb22');const a=drag.box;ctx.fillRect(ox+a[0]*scale,oy+a[1]*scale,(a[2]-a[0])*scale,(a[3]-a[1])*scale);ctx.strokeRect(ox+a[0]*scale,oy+a[1]*scale,(a[2]-a[0])*scale,(a[3]-a[1])*scale)}$('#count').textContent=`${draft.objects.length} 件`;$('#paste').disabled=!clipboard;$('#duplicate').disabled=![...draft.objects,...draft.edges].some(o=>chosen(o.id));if(layer==='floor'||(layer==='lighting'||layer==='ac'))for(const p of draft.lightPanels){const e=draft.edges.find(e=>e.id===p.edge);if(!e)continue;const q=panelPosition(p,e);ctx.fillStyle=p.id===panelId?'#009cff':'#f5e4b0';ctx.fillRect(ox+q.x*scale-5,oy+q.z*scale-5,10,10);ctx.strokeRect(ox+q.x*scale-5,oy+q.z*scale-5,10,10);if((layer==='lighting'||layer==='ac')&&p.id===panelId){const x=ox+q.x*scale,y=oy+q.z*scale,dx=e.axis==='z'?p.side:0,dy=e.axis==='x'?p.side:0;ctx.strokeStyle='#009cff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+dx*8,y+dy*8);ctx.lineTo(x+dx*27,y+dy*27);ctx.lineTo(x+dx*19-dy*5,y+dy*19+dx*5);ctx.moveTo(x+dx*27,y+dy*27);ctx.lineTo(x+dx*19+dy*5,y+dy*19-dx*5);ctx.stroke()}}drawPaste();drawFurniturePreview();drawAlignment();if(layer==='floor'&&draft.spawn){const p=draft.spawn,x=ox+p.x*scale,y=oy+p.z*scale;ctx.save();ctx.strokeStyle="#168fc1";ctx.fillStyle="#168fc1";ctx.lineWidth=2;ctx.translate(x,y);ctx.rotate(-p.yaw);ctx.beginPath();ctx.moveTo(0,18);ctx.lineTo(-7,-5);ctx.lineTo(7,-5);ctx.closePath();ctx.fill();ctx.restore();}if(layer==="department")drawDepartments();drawPanelAnnotations();if(layer==='ceiling'&&activeCeilingRegion()){ctx.save();ctx.fillStyle='#329bd018';ctx.strokeStyle='#329bd0';ctx.lineWidth=1.5;ctx.setLineDash([5,3]);for(const [x,z,X,Z] of activeCeilingRegion().rects){ctx.fillRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);ctx.strokeRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale)}ctx.restore()}if(regionDrag){const [x,z]=regionDrag.start,[X,Z]=regionDrag.end;ctx.strokeStyle="#e6a023";ctx.strokeRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale)}}
function drawDoorTileWatermark(w,h){
for(const [x,z,X,Z] of doorTileRects(draft.edges||[])){
  const tile=doorTileSize*scale, originX=ox+(-7.5+(draft.tilePosition?.x||0))*scale, originY=oy+(-4+(draft.tilePosition?.z||0))*scale;
  const left=Math.max(0,ox+x*scale),right=Math.min(w,ox+X*scale);
  const top=Math.max(0,oy+z*scale),bottom=Math.min(h,oy+Z*scale);
  if(left>=right||top>=bottom)continue;
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  for(let row=Math.floor((top-originY)/tile);originY+row*tile<bottom;row++){
    for(let col=Math.floor((left-originX)/tile);originX+col*tile<right;col++){
      ctx.globalAlpha=layer==='floor'?wmFill():1;ctx.fillStyle=draft.palette?.tileA||doorTileColors.tileA;
      ctx.fillRect(originX+col*tile,originY+row*tile,tile+.2,tile+.2);
      ctx.globalAlpha=layer==='floor'?wmLine():1;ctx.strokeStyle=layer==='floor'?(nightPlan()?'#b3c8d5':'#68747e'):ink("#0004");ctx.lineWidth=layer==='floor'?1:.65;
      ctx.strokeRect(originX+col*tile,originY+row*tile,tile,tile);
    }
  }
  ctx.restore();
}
}
function drawSurfaceLayer(w,h){
  const size=surfaceSize*scale;
  const originX=ox+surfaceOrigin*scale,originZ=oy+surfaceOrigin*scale;
  const firstX=Math.max(0,Math.floor(-originX/size)),lastX=Math.min(surfaceGrid-1,Math.floor((w-originX)/size));
  const firstZ=Math.max(0,Math.floor(-originZ/size)),lastZ=Math.min(surfaceGrid-1,Math.floor((h-originZ)/size));
  const colors=[null,draft.palette?.tileA||doorTileColors.tileA,draft.palette?.tileB||doorTileColors.tileB,draft.palette?.wood||woodFallback];
  const corner=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]];
  function fillCell(i,j,code){
    const watermark=layer==="floor";
    if(watermark)ctx.globalAlpha=wmFill();
    const x=originX+i*size,z=originZ+j*size;
    if(code===code[0].repeat(8)){
      if(code[0]!=="0"){ctx.fillStyle=colors[code[0]];ctx.fillRect(x,z,size,size);if(watermark){ctx.globalAlpha=wmLine();ctx.strokeStyle=nightPlan()?"#b3c8d5":"#68747e";ctx.lineWidth=1;ctx.strokeRect(x,z,size,size)}}
      return;
    }
    for(let k=0;k<8;k++){
      if(code[k]==="0"||code[k]===code[(k+7)%8])continue;
      ctx.fillStyle=colors[code[k]];
      ctx.beginPath();ctx.moveTo(x+size/2,z+size/2);
      let end=k;
      do {
        const [u,v]=corner[end%8];
        ctx.lineTo(x+u*size,z+v*size);
        end++;
      } while(code[end%8]===code[k]);
      const [u,v]=corner[end%8];
      ctx.lineTo(x+u*size,z+v*size);
      ctx.closePath();if(watermark)ctx.globalAlpha=wmFill();ctx.fill();if(watermark){ctx.globalAlpha=wmLine();ctx.strokeStyle=nightPlan()?"#b3c8d5":"#68747e";ctx.lineWidth=1;ctx.stroke();}
    }
  }
  const painted=draft.floorSurface||{};
  const preview=groundEditor.stroke;
  if(layer==="surface"&&preview){
    const changed=paintSurface(painted,preview.from,preview.to,preview.shape,preview.material);
    for(const [i,j,code] of surfaceEntries(changed)){
      if(i>=firstX&&i<=lastX&&j>=firstZ&&j<=lastZ)fillCell(i,j,code);
    }
  }else if(Object.keys(painted).length){
    for(const [i,j,code] of surfaceEntries(painted)){
      if(i>=firstX&&i<=lastX&&j>=firstZ&&j<=lastZ)fillCell(i,j,code);
    }
  }
  if(layer!=="surface"||draft.groundRegions)return;
  if(groundEditor.shift){const p=patternPos(),step=surfaceSize*scale;ctx.save();ctx.beginPath();for(const k of grid(draft)){const r=floorRect(k);ctx.rect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.clip();ctx.strokeStyle=ink('#267caa');ctx.lineWidth=1;ctx.beginPath();for(let x=((ox+p.x*scale)%step+step)%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=((oy+p.z*scale)%step+step)%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();ctx.restore();return}
  if($("#surface-shape").value.startsWith("quarter")){
    ctx.save();ctx.globalAlpha=gridOpacity();ctx.strokeStyle=ink("#405c6833");ctx.lineWidth=.6;ctx.beginPath();
    for(let i=firstX;i<=lastX;i++){const x=originX+(i+.5)*size;ctx.moveTo(x,0);ctx.lineTo(x,h)}
    for(let j=firstZ;j<=lastZ;j++){const z=originZ+(j+.5)*size;ctx.moveTo(0,z);ctx.lineTo(w,z)}
    ctx.stroke();ctx.restore();
  }
  ctx.save();ctx.globalAlpha=gridOpacity();ctx.strokeStyle=ink("#405c6855");ctx.lineWidth=.65;ctx.beginPath();
  for(let i=firstX;i<=lastX+1;i++){const x=originX+i*size;ctx.moveTo(x,0);ctx.lineTo(x,h)}
  for(let j=firstZ;j<=lastZ+1;j++){const z=originZ+j*size;ctx.moveTo(0,z);ctx.lineTo(w,z)}
  ctx.stroke();ctx.restore();
  if(preview){
    const x=Math.min(preview.from[0],preview.to[0]),z=Math.min(preview.from[1],preview.to[1]);
    const X=Math.max(preview.from[0],preview.to[0]),Z=Math.max(preview.from[1],preview.to[1]);
    ctx.strokeStyle=ink("#257c60");ctx.lineWidth=2;
    const step=size/preview.subdivisions;
    ctx.strokeRect(originX+x*step,originZ+z*step,(X-x+1)*step,(Z-z+1)*step);
  }
}
function setVerticalTool(type){
  verticalTool=type;if(type){setFurniture("");pastePreview=null;alignment=null;selected=null;multi.clear();panning=false;panDrag=null;$("#plan-pan").setAttribute("aria-pressed","false");cv.classList.remove("plan-panning");}
  for(const [id,value] of [['add-elevator','elevator'],['add-stairs','stairs']])
    $('#'+id).setAttribute('aria-pressed',String(value===type));
}
function syncFloorTools(){
  const floor=$('#editor-floor'),count=draft.otherFloors.length+1;
  const first=draft.buildingSettings?.first??1;
  const indices0=[draft.level,...draft.otherFloors.map(f=>f.level)].sort((a,b)=>a-b);floor.replaceChildren(...indices0.map(i=>new Option(`${i+first}F`,i)));
  floor.value=draft.level;
  $('#add-floor').disabled=false;
  $('#remove-floor').hidden=!floorSelected;$('#remove-floor').disabled=count===1;$('#remove-floor').title=count===1?'至少保留一個樓層':`刪除 ${draft.level+first}F 配置`;
  const nav=$('#editor-floor-buttons');nav.replaceChildren();const indices=[...indices0];if(floorReverse)indices.reverse();for(const i of indices){const b=document.createElement('button');b.textContent=`${i+first}F`;b.setAttribute('aria-pressed',String(i===draft.level));b.onclick=()=>{if(i===draft.level&&floorSelected)return;floorSelected=true;floor.value=i;floor.onchange()};nav.append(b)}
  $('#add-elevator').disabled=$('#add-stairs').disabled=draft.verticals.length>=verticalLimit;
  $('#vertical-tools').hidden=layer!=='floor';
  const module=draft.verticals.find(v=>v.id===selected);
  $('#vertical-selection').hidden=!module;
  if(module)$('#vertical-size').value=`${verticalTypes[module.type]} · ${module.width.toFixed(2)} × ${module.depth.toFixed(2)} m · 1F–${count}F（全棟共用）`;
}
function switchDraftFloor(layout,level){
  pastePreview=null;alignment=null;
  draft=editFloor(layout,level);
  draft.edges??=[];
  selected=null;
  multi.clear();
  verticalDrag=null;
  setVerticalTool('');
  resetPlan();
}
$('#editor-floor').onchange=()=>{
  const layout=packFloors(draft);
  switchDraftFloor(layout,Number($('#editor-floor').value));
  draw();
};
async function editFloorDialog(initial=false){return floorCopyDialog(initial?{...copy(current),floorThumbnails:records.find(r=>r.id===current.id)?.floorThumbnails}: {...packFloors(draft),floorThumbnails:records.find(r=>r.id===current.id)?.floorThumbnails},initial?activeFloor:draft.level,async(checked,level)=>{if(initial){prepareEditor(activeFloor);change(()=>{floorSelected=true;switchDraftFloor(checked,level)});dlg.showModal();draw()}else change(()=>{floorSelected=true;switchDraftFloor(checked,level)})});}
$('#add-floor').onclick=()=>editFloorDialog();
$('#remove-floor').onclick=async()=>{
  if(draft.otherFloors.length===0)return;
  const level=draft.level, name=`${level+(draft.buildingSettings?.first??1)}F`;
  if(!await projectDialog({title:'刪除樓層配置',name,message:'此樓層的所有配置將被刪除，其他樓層不受影響，可在套用前復原。',confirmText:'刪除配置',danger:true}))return;
  change(()=>{const result=removeConfiguredFloor(packFloors(draft),level);switchDraftFloor(result.layout,result.level)});
};
for(const [id,type] of [['add-elevator','elevator'],['add-stairs','stairs']])
  $('#'+id).onclick=()=>{setTool('none');setVerticalTool(verticalTool===type?'':type);draw();msg(verticalTool?'拖曳畫布建立'+verticalTypes[verticalTool]+'範圍，Esc 取消':'')};
dlg.addEventListener('keydown',e=>{if(e.key==='Escape'&&(verticalTool||verticalDrag)){e.preventDefault();e.stopImmediatePropagation();if(verticalDrag&&cv.hasPointerCapture(verticalDrag.id))cv.releasePointerCapture(verticalDrag.id);verticalDrag=null;setVerticalTool('');draw();msg('已取消建立');}},true);
$('#remove-vertical').onclick=()=>change(()=>{
  draft.verticals=draft.verticals.filter(v=>v.id!==selected);
  selected=null;
});
function verticalHandles(v){
  const [a,b,c,d]=verticalRect(v);
  return [-1,0,1].flatMap(i=>[-1,0,1].filter(j=>i||j).map(j=>
    [i<0?a:i>0?c:v.x,j<0?b:j>0?d:v.z,i,j]));
}
function drawVerticals(){
  if(!['floor','carpet','surface'].includes(layer))return;
  const proposal=verticalDrag?.proposal;
  for(const v of [...draft.verticals.filter(item=>item.id!==proposal?.id),...(proposal?[proposal]:[])]){
    const [x,z,X,Z]=verticalRect(v),p=ox+x*scale,q=oy+z*scale;
    const w=(X-x)*scale,h=(Z-z)*scale;
    const active=v.id===selected||v===proposal;
    ctx.fillStyle=ink(v===proposal?(verticalDrag.valid?'#169bc933':'#e8b9aa'):v.type==='stairs'?'#c8dfda':'#caddec');
    ctx.fillRect(p,q,w,h);
    ctx.strokeStyle=ink(v===proposal?(verticalDrag.valid?'#169bc9':'#dc2626'):active?'#217557':'#3b6372');ctx.lineWidth=active?2:1;
    ctx.strokeRect(p,q,w,h);
    if(v.type==='stairs'){
      ctx.beginPath();
      for(let row=1;row<7;row++){ctx.moveTo(p+4,q+h*row/7);ctx.lineTo(p+w-4,q+h*row/7)}
      ctx.stroke();
    } else {
      ctx.beginPath();ctx.moveTo(p+w*.5,q+h*.63);ctx.lineTo(p+w*.5,q+h*.20);ctx.stroke();
    }
    ctx.fillStyle=ink('#234c52');ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(verticalTypes[v.type],p+w/2,q+h/2);if(v===proposal)ctx.fillText(`${v.width.toFixed(2)} × ${v.depth.toFixed(2)} m`,p+w/2,q+h/2+14);
    if(active&&v===draft.verticals.find(item=>item.id===v.id))for(const [u,t] of verticalHandles(v)){
      ctx.fillStyle=ink('#fff');ctx.fillRect(ox+u*scale-3,oy+t*scale-3,6,6);ctx.strokeRect(ox+u*scale-3,oy+t*scale-3,6,6);
    }
  }
}
function verticalPointer(e,x,z){
  const active=draft.verticals.find(v=>v.id===selected);
  const handle=active&&verticalHandles(active).find(h=>Math.hypot(h[0]-x,h[1]-z)*scale<10);
  const existing=handle?active:verticalAt(draft.verticals,x,z);
  if(!verticalTool&&!existing)return false;
  selected=verticalTool?null:existing.id;multi.clear();
  verticalDrag={id:e.pointerId,origin:[x,z],base:verticalTool?null:existing,handle:verticalTool?null:handle,
    type:verticalTool||existing.type,key:verticalTool?uid():existing.id};
  cv.setPointerCapture(e.pointerId);
  draw();
  return true;
}
const snapVertical=n=>Math.round(n*20)/20;
function dragVertical(x,z){
  const state=verticalDrag,[a,b]=state.origin;
  let rect;
  if(!state.base){
    const p=snapVertical(a),q=snapVertical(b),X=snapVertical(x),Z=snapVertical(z);
    rect=[Math.min(p,X),Math.min(q,Z),Math.max(p,X),Math.max(q,Z)];
  }else{
    rect=verticalRect(state.base);
    if(state.handle){
      const [,,i,j]=state.handle;
      if(i<0)rect[0]=Math.min(snapVertical(x),rect[2]-.8);
      if(i>0)rect[2]=Math.max(snapVertical(x),rect[0]+.8);
      if(j<0)rect[1]=Math.min(snapVertical(z),rect[3]-1);
      if(j>0)rect[3]=Math.max(snapVertical(z),rect[1]+1);
    }else{
      const dx=snapVertical(x-a),dz=snapVertical(z-b);
      rect=[rect[0]+dx,rect[1]+dz,rect[2]+dx,rect[3]+dz];
    }
  }
  state.proposal=verticalInRect(state.type,state.key,rect);
  state.valid=verticalFits(state.proposal,[draft,...draft.otherFloors],draft.verticals);
  draw();
}
$('#meeting-leafInset').onchange=()=>{const e=edgeSelected(),v=$('#meeting-leafInset').valueAsNumber;if(e?.type==='meetingDoor'&&Number.isFinite(v))change(()=>{e.leafInset=Math.max(0,Math.min(.12,v/100))})};$('#meeting-frameWidth').onchange=()=>{const e=edgeSelected(),input=$('#meeting-frameWidth');if(e?.type!=='meetingDoor')return;const v=input.valueAsNumber;if(Number.isFinite(v))change(()=>{e.frameWidth=meetingFrameWidth({...e,frameWidth:v/100})});input.value=Math.round(meetingFrameWidth(e)*100)};for(const k of ['hinge','swing','reader','fans','roomFace','number'])$('#meeting-'+k).onchange=()=>{const e=edgeSelected();if(e)change(()=>{e[k]=k==='fans'?Number($('#meeting-'+k).value):$('#meeting-'+k).value})};$('#panel-width').oninput=()=>{const e=edgeSelected(),input=$('#panel-width'),v=input.valueAsNumber;if(!e||!['window','panelWall','meetingGlass'].includes(e.type)||!Number.isFinite(v)||v<10||v>500)return;if(e.panelWidth===v/100)return;const focused=document.activeElement===input;change(()=>{e.panelWidth=v/100});if(focused)input.value=String(v)};$('#panel-width').onchange=()=>{const e=edgeSelected();if(e)$('#panel-width').value=Math.round((e.panelWidth||1)*100)};function checkpoint(){undo.push(copy(draft));redo=[];if(undo.length>100)undo.shift()}function change(fn){checkpoint();fn();draw()}async function open(){const row=records.find(r=>r.id===current.id);const level=await pickFloor({...current,thumbnail:row?.thumbnail,thumbnailLevel:row?.thumbnailLevel,floorThumbnails:row?.floorThumbnails},activeFloor);if(level===null)return;if(level==='new'||level==='manage'){if(!await editFloorDialog(true))return open();return}prepareEditor(level);dlg.showModal();draw()}function prepareEditor(level){floorSelected=true;draft=editFloor(copy(current),level);draft.edges??=[];draft.edges.forEach(e=>e.id??=uid());selected=null;multi.clear();undo=[];redo=[];setVerticalTool('');document.querySelector('[data-layer="floor"]').click();setTool("none");}$('#layout-open').onclick=open;async function closeEditor(){if(!undo.length&&draft.name===current.name&&draft.id===current.id){dlg.close();return}const answer=await projectDialog({title:'離開樓層配置',name:draft.name,message:'目前有尚未套用的修改，是否先儲存？',confirmText:'儲存並離開',discard:true});if(answer==='discard')dlg.close();else if(answer===true)await commit(false)}$('#cancel-layout').onclick=closeEditor;dlg.addEventListener('cancel',e=>{e.preventDefault();closeEditor()});$('#undo').onclick=()=>{if(undo.length){redo.push(copy(draft));draft=undo.pop();draw()}};$('#redo').onclick=()=>{if(redo.length){undo.push(copy(draft));draft=redo.pop();draw()}};
function add(variant,source,type=source?.type||'officeDesk'){for(let z=limits.minZ;z<limits.maxZ;z+=.1)for(let x=limits.minX+.6;x<limits.maxX;x+=.1){const s={id:uid(),type,variant,x:Math.round(x*100)/100,z:Math.round(z*100)/100,rotation:source?.rotation||0,...(type==="officeDesk"&&source?{parts:copy(source.parts),wiring:copy(source.wiring),extendedDivider:source.extendedDivider===true,outletTypes:copy(source.outletTypes)}:{})};if(valid(s,draft.objects)&&!overlapsVertical(s,draft.verticals)&&rects(s).every(r=>covers(grid(draft),r))){change(()=>{draft.objects.push(s);selected=s.id});return}}msg('沒有足夠空間')}
for(const type of furnitureTypes)$('#add-'+type).onclick=()=>{const next=furnitureTool===type?'':type;pastePreview=null;setTool('none');setVerticalTool('');setFurniture(next);draw()};function edit(fn){const s=draft.objects.find(s=>s.id===selected);if(!s)return;const n=fn({...s});if(!valid(n,draft.objects)||overlapsVertical(n,draft.verticals)||!rects(n).every(r=>covers(grid(draft),r))){msg('位置重疊或超出範圍');return}change(()=>Object.assign(s,n))}const edgeSelected=()=>draft.edges?.find(e=>e.id===selected);
$("#door-tile-depth").onchange=()=>{
  const edge=edgeSelected(), value=$("#door-tile-depth").valueAsNumber;
  if(edge?.type==="door"&&Number.isFinite(value)) change(()=>{edge.tileDepth=doorTileDepth({tileDepth:value})});
  else draw();
};$("#window-floor").onchange=()=>{const e=edgeSelected();if(e?.type==="window")change(()=>{e.keepFloor=$("#window-floor").value==="keep"})};$("#boundary-side").onchange=()=>{const e=edgeSelected();if(e)change(()=>{e.floorSide=$("#boundary-side").value})};for(const field of ["length","width"])$("#pillar-"+field).onchange=()=>{const e=edgeSelected();if(e?.type==="pillar")edgeEdit({...e,[field]:Math.max(.2,Math.min(5,Number($("#pillar-"+field).value)/100||.8))})};function edgeEdit(n){if(overlap(n,draft.edges)){msg('邊界重疊');return}change(()=>Object.assign(edgeSelected(),n))}$('#rotate').onclick=()=>{const e=edgeSelected();if(e)edgeEdit(snapEdge(rotateBoundary(e),draft.edges));else edit(s=>({...s,rotation:(s.rotation+90)%360}))};$('#mirror').onclick=()=>{const e=edgeSelected();if(e){if(e.type!=='pillar')edgeEdit(flipBoundary(e));return}edit(s=>s.type!=='officeDesk'?s:({...s,variant:s.variant==='left'?'right':'left'}))};$('#flip-boundary').onclick=()=>{const e=edgeSelected();if(isDirectional(e))edgeEdit(flipBoundary(e))};
function copySelection(){const objects=draft.objects.filter(o=>chosen(o.id)),edges=draft.edges.filter(o=>chosen(o.id));const all=[...objects,...edges];if(!all.length)return;clipboard=copy({objects,edges,x:all.reduce((n,o)=>n+o.x,0)/all.length,z:all.reduce((n,o)=>n+o.z,0)/all.length});pastePreview=null;alignment=null;draw();msg(`已複製 ${all.length} 個物件`)}
function pasteAt(x,z){const shift=o=>({...copy(o),id:uid(),x:o.x+x-clipboard.x,z:o.z+z-clipboard.z});const objects=clipboard.objects.map(shift),edges=clipboard.edges.map(shift);const all=[...draft.objects,...objects],walls=[...draft.edges,...edges];const fits=objects.every(o=>valid(o,all)&&!overlapsVertical(o,draft.verticals)&&rects(o).every(r=>covers(grid(draft),r)))&&edges.every(o=>!overlap(o,walls)&& (o.type==='pillar'?covers(grid(draft),[o.x-(o.axis==='x'?o.length:o.width)/2,o.z-(o.axis==='z'?o.length:o.width)/2,o.x+(o.axis==='x'?o.length:o.width)/2,o.z+(o.axis==='z'?o.length:o.width)/2]):ends(o).every(([x,z])=>grid(draft).some(k=>{const r=floorRect(k);return x>=r[0]-.001&&x<=r[2]+.001&&z>=r[1]-.001&&z<=r[3]+.001}))));return {objects,edges,fits}}
function startPaste(){if(!clipboard||layer!=='floor')return;setFurniture('');setTool('none');setVerticalTool('');selected=null;multi.clear();pastePreview={x:clipboard.x,z:clipboard.z};draw();msg('移動滑鼠後點擊貼上，Esc 取消')}
function finishPaste(){const p=pasteAt(pastePreview.x,pastePreview.z);if(!p.fits){msg('位置重疊或超出範圍');return}pastePreview=null;alignment=null;change(()=>{draft.objects.push(...p.objects);draft.edges.push(...p.edges);selected=null;multi=new Set([...p.objects,...p.edges].map(o=>o.id))});msg('已貼上，可再次貼上')}
function drawPaste(){if(!pastePreview)return;const p=pasteAt(pastePreview.x,pastePreview.z);ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=ink(p.fits?'#e8f4ff':'#f18b80');ctx.strokeStyle=ink(p.fits?'#1685d9':'#c0392b');ctx.lineWidth=2;for(const o of p.objects)for(const r of rects(o)){ctx.fillRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale);ctx.strokeRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}for(const o of p.edges){if(o.type==='pillar'){const w=(o.axis==='x'?o.length:o.width)*scale,h=(o.axis==='z'?o.length:o.width)*scale;ctx.fillRect(ox+o.x*scale-w/2,oy+o.z*scale-h/2,w,h)}else{const [a,b]=ends(o);ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ox+a[0]*scale,oy+a[1]*scale);ctx.lineTo(ox+b[0]*scale,oy+b[1]*scale);ctx.stroke()}}ctx.restore()}
$('#duplicate').onclick=copySelection;$('#paste').onclick=startPaste;
dlg.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable=true]')||layer!=='floor')return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&['c','v'].includes(k)){e.preventDefault();e.stopImmediatePropagation();if(k==='c')copySelection();else startPaste()}},true);
dlg.addEventListener('keydown',e=>{if(!pastePreview||e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();pastePreview=null;alignment=null;draw();msg('已取消貼上')}else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();finishPaste()}else if(directions[e.key]){e.preventDefault();e.stopImmediatePropagation();const [x,z]=directions[e.key],step=e.shiftKey?.1:e.ctrlKey?.001:.01;alignment=null;pastePreview.x+=x*step;pastePreview.z+=z*step;draw()}},true);
dlg.addEventListener('close',()=>{setFurniture('');if(!dlg.open)editorManager.activate(null);pastePreview=null;alignment=null;clipboard=null});
$('#delete-desk').onclick=async()=>{const affected=(draft.lightPanels||[]).filter(p=>draft.edges.some(e=>e.id===p.edge&&chosen(e.id)));if(affected.length&&!await projectDialog({title:'刪除牆壁',message:'以下開關將轉為未安裝，照明迴路與燈具關聯會保留。\n'+affected.map(p=>p.name+'（'+p.keys.length+' 組迴路）').join('\n'),confirmText:'確認刪除',danger:true}))return;change(()=>{draft.objects=draft.objects.filter(s=>!chosen(s.id));draft.edges=(draft.edges||[]).filter(e=>!chosen(e.id));if(selected!=="all")draft.verticals=draft.verticals.filter(v=>!chosen(v.id));selected=null;multi.clear()})};$('#restore').onclick=async()=>{if(!await projectDialog({title:'恢復基本桌椅',message:'將取代目前樓層的家具配置，可在套用前復原。',confirmText:'恢復'}))return;change(()=>{const [a,b,A,B]=floorRect(grid(draft)[0]);const o={...basicProject(uid()).objects[0],x:(a+A)/2,z:(b+B)/2-.8};if(overlapsVertical(o,draft.verticals))return;draft.objects=[o];selected=null});};$('#empty').onclick=async()=>{if(await projectDialog({title:'清空家具',message:'將移除目前樓層的所有家具，可在套用前復原。',confirmText:'清空',danger:true}))change(()=>{draft.objects=[];selected=null});};
function handles(e){const a=(e.axis==="x"?e.length:e.width)/2,b=(e.axis==="z"?e.length:e.width)/2;return [-1,0,1].flatMap(i=>[-1,0,1].filter(j=>i||j).map(j=>[e.x+i*a,e.z+j*b,i,j]))}$("#seat-detail").onclick=()=>{const s=draft.objects.find(o=>o.id===selected&&o.type==="officeDesk");if(!s){msg("請先選取座位");return}openSeat(s,(parts,wiring,extendedDivider,outletTypes)=>change(()=>{s.parts=parts;s.wiring=wiring;s.extendedDivider=extendedDivider;s.outletTypes=outletTypes}))};$("#select-all").onclick=()=>{multi.clear();selected="all";draw()};dlg.addEventListener("keydown",e=>{if(e.key==="Escape"&&(selected||multi.size)){e.preventDefault();selected=null;multi.clear();draw();return}if(layer==="floor"&&e.ctrlKey&&e.key.toLowerCase()==="a"&&!e.target.closest("input,textarea")){e.preventDefault();multi.clear();selected="all";draw()}});function pos(e){const r=cv.getBoundingClientRect();return [( (e.clientX-r.left)*cv.width/r.width-ox)/scale,((e.clientY-r.top)*cv.height/r.height-oy)/scale]}cv.onpointerdown=e=>{
  if(e.button===0)cv.focus({preventScroll:true});
  if(e.button===1||(panning&&e.button===0)){
    e.preventDefault();panDrag={id:e.pointerId,last:planPixel(e)};
    cv.setPointerCapture(e.pointerId);return;
  }
  if(e.button!==0)return;
  if(layer==='floor'&&verticalTool&&verticalPointer(e,...pos(e)))return;
  if(layer==='floor'&&furnitureTool){const p=furnitureAt(...pos(e),e.altKey);if(!p.fits){msg('位置重疊或超出範圍');return}change(()=>{p.object.id=uid();draft.objects.push(p.object);selected=p.object.id});return}
  if(pastePreview){const [x,z]=pos(e);pastePreview=alignPaste(x,z,e.altKey);finishPaste();return}
  if((layer==='lighting'||layer==='ac')){const [x,z]=pos(e),active=draft.lightPanels.find(p=>p.id===panelId);const p=draft.lightPanels.find(p=>{if(isACPanel(p)!==(layer==='ac'))return false;const w=draft.edges.find(w=>w.id===p.edge);if(!w)return false;const q=panelPosition(p,w);return Math.hypot(q.x-x,q.z-z)<12/scale});if(p){panelId=p.id;if(!p.keys.includes(circuitId))circuitId=keyMemory.get(p.id)||p.keys[0];panelDrag={id:e.pointerId,initial:copy(draft),start:[x,z]};cv.setPointerCapture(e.pointerId);draw();return}if(active&&!draft.edges.some(w=>w.id===active.edge)){const wall=wallAt(x,z);if(wall){change(()=>attachSwitch(active,wall,x,z));return}}regionDrag={id:e.pointerId,start:[x,z],end:[x,z]};cv.setPointerCapture(e.pointerId);return}
  if(layer==='department'&&startDeptDrag(e))return;
  if(layer==="department"||(layer==="surface"&&(draft.groundRegions||$('#ground-action').value!=='legacy'))||(layer==="ceiling"&&$("#region-action").value!=="paint")){regionDrag={id:e.pointerId,start:pos(e),end:pos(e)};cv.setPointerCapture(e.pointerId);return}if(patternMode()){patternDrag={id:e.pointerId,start:pos(e),base:patternPos(),initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}
  if(layer==="surface"){groundEditor.startStroke(e);return;}
  if(layer==="map"){const [x,z]=pos(e),keys=grid(draft),all=[...new Set(keys.flatMap(k=>[k,...neighbors(k)]))],k=all.find(k=>{const r=floorRect(k);return x>=r[0]&&x<r[2]&&z>=r[1]&&z<r[3]});if(!k)return;const next=keys.includes(k)?keys.filter(v=>v!==k):[...keys,k];if(next.length>100||!connected(next)||draft.verticals.some(v=>!covers(next,verticalRect(v)))||draft.objects.some(o=>rects(o).some(r=>!covers(next,r)))){msg('不可移除占用或造成斷開的地板');return}change(()=>{draft.floorCells=next;draft.floorBounds=bounds(next)});return}const [x,z]=pos(e);if(layer==="floor"&&verticalPointer(e,x,z))return;if(layer==='ceiling'){ceilingEditor.paint(x,z);return}const tool=boundaryTool;draft.edges??=[];const active=edgeSelected();if(selected==="all"&&tool==="none"&&!e.ctrlKey&&!e.shiftKey){drag={all:true,x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}const handle=active?.type==="pillar"&&handles(active).find(p=>Math.hypot(p[0]-x,p[1]-z)<.14);if(handle&&tool==="none"){drag={pillar:true,s:active,handle,initial:copy(draft),base:{...active}};cv.setPointerCapture(e.pointerId);return}let endpoint=active&&active.type!=="pillar"?ends(active).findIndex(p=>Math.hypot(p[0]-x,p[1]-z)<.16):-1;const edge=endpoint>=0?active:[...draft.edges].reverse().find(a=>hitEdge(a,x,z));if(tool!=='none'){const n=snapEdge({id:uid(),x:Math.round(x*20)/20,z:Math.round(z*20)/20,axis:boundaryAxis,length:tool==='meetingDoor'?.9:tool==='pillar'?.8:tool==='window'?1:tool==='door'?4*c.carpetTile:1.6,width:tool==='meetingDoor'?.9:tool==='pillar'?.8:undefined,type:tool},draft.edges,e.altKey||!snapSwitch.checked);if(overlap(n,draft.edges)){msg('邊界重疊');return}change(()=>{draft.edges.push(n);selected=n.id});setTool('none');return}const obj=[...draft.objects].reverse().find(o=>rects(o).some(a=>x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]));const target=edge||obj;if(e.ctrlKey||e.metaKey){if(selected&&selected!=="all")multi.add(selected);if(selected==="all")multi=new Set([...draft.objects,...draft.edges].map(o=>o.id));selected=null;if(target){if(multi.has(target.id))multi.delete(target.id);else multi.add(target.id);draw();return}}if(!target){if(!e.shiftKey&&!e.ctrlKey)multi.clear();else if(selected&&selected!=="all")multi.add(selected);selected=null;drag={box:[x,z,x,z],x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);draw();return}if(multi.has(target.id)){drag={all:true,ids:new Set(multi),x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}multi.clear();if(edge){selected=edge.id;drag={edge:true,s:edge,x,z,initial:copy(draft),ox:edge.x,oz:edge.z,endpoint,fixed:endpoint>=0?ends(edge)[1-endpoint]:null};cv.setPointerCapture(e.pointerId);draw();return}const s=[...draft.objects].reverse().find(s=>rects(s).some(a=>x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]));selected=s?.id;if(s){drag={s,x,z,initial:copy(draft),ox:s.x,oz:s.z};cv.setPointerCapture(e.pointerId)}draw()};cv.onpointermove=e=>{if(layer==='floor'&&furnitureTool&&!panDrag&&!panning){furniturePreview=furnitureAt(...pos(e),e.altKey);draw();return}if(deptDrag?.id===e.pointerId){moveDept(e);return}if(regionDrag?.id===e.pointerId){regionDrag.end=pos(e);draw();return}
  if(pastePreview&&!panDrag){const [x,z]=pos(e);pastePreview=alignPaste(x,z,e.altKey);draw();return}
 if(patternDrag?.id===e.pointerId){const [x,z]=pos(e),p=patternDrag;setPatternPos({x:p.base.x+x-p.start[0],z:p.base.z+z-p.start[1]});draw();return}
  if(panDrag?.id===e.pointerId){
    const p=planPixel(e);
    planView.x+=p.x-panDrag.last.x;planView.y+=p.y-panDrag.last.y;
    panDrag.last=p;draw();return;
  }
  if(verticalDrag?.id===e.pointerId){dragVertical(...pos(e));return}
  if(groundEditor.moveStroke(e))return;
  if(panelDrag){const p=draft.lightPanels.find(p=>p.id===panelId),[x,z]=pos(e);if(p&&Math.hypot(x-panelDrag.start[0],z-panelDrag.start[1])>.025){const w=wallAt(x,z);if(w){attachSwitch(p,w,x,z);draw()}}return}if(!drag)return;const [x,z]=pos(e),s=drag.s;if(drag.box){drag.box=[Math.min(x,drag.x),Math.min(z,drag.z),Math.max(x,drag.x),Math.max(z,drag.z)];draw();return}if(drag.all){let dx=x-drag.x,dz=z-drag.z;const n=copy(drag.initial);for(const o of [...n.objects,...n.edges]){if(!drag.ids||drag.ids.has(o.id)){o.x+=dx;o.z+=dz}}const moved=[...n.objects,...n.edges].filter(o=>!drag.ids||drag.ids.has(o.id)),fixed=[...n.objects,...n.edges].filter(o=>drag.ids&&!drag.ids.has(o.id));const a=alignMove(moved,fixed,e.altKey);for(const o of moved){o.x+=a.dx;o.z+=a.dz}if(n.edges.every(o=>!overlap(o,n.edges))&&n.objects.every(o=>valid(o,n.objects)&&!overlapsVertical(o,n.verticals)&&rects(o).every(r=>covers(grid(n),r)))){draft=n;draw()}else{alignment=null;draw()}return}if(drag.pillar){const b=drag.base,[,,i,j]=drag.handle;let w=b.axis==="x"?b.length:b.width,h=b.axis==="z"?b.length:b.width;const fx=b.x-i*w/2,fz=b.z-j*h/2;let nx=b.x,nz=b.z;if(i){w=Math.max(.2,Math.min(5,i*(Math.round(x*20)/20-fx)));nx=fx+i*w/2}if(j){h=Math.max(.2,Math.min(5,j*(Math.round(z*20)/20-fz)));nz=fz+j*h/2}Object.assign(s,{x:nx,z:nz,length:b.axis==="x"?w:h,width:b.axis==="x"?h:w});draw();return}if(drag.edge){let n;if(drag.fixed){const f=drag.fixed,v=s.axis==='x'?x:z,k=s.axis==='x'?0:1;const end=Math.round(v*20)/20;const len=Math.abs(end-f[k]);if(len<.1||len>20)return;n={...s,length:len,x:s.axis==='x'?(end+f[0])/2:f[0],z:s.axis==='z'?(end+f[1])/2:f[1]};if(snapSwitch.checked&&!e.altKey){let best=.28;for(const o of draft.edges)if(o.id!==s.id&&o.type!=="pillar")for(const q of ends(o)){const d=Math.hypot(q[0]-(s.axis==='x'?end:f[0]),q[1]-(s.axis==='z'?end:f[1]));if(d<best&&Math.abs(q[1-k]-f[1-k])<.001){best=d;n={...n,length:Math.abs(q[k]-f[k]),x:(q[0]+f[0])/2,z:(q[1]+f[1])/2}}}}}else {n={...s,x:drag.ox+x-drag.x,z:drag.oz+z-drag.z};const a=alignMove([n],[...draft.objects,...draft.edges].filter(o=>o.id!==s.id),e.altKey);n.x+=a.dx;n.z+=a.dz;}if(n.length>=.1&&!overlap(n,draft.edges)){Object.assign(s,n);draw()}return}const n={...s,x:drag.ox+x-drag.x,z:drag.oz+z-drag.z};const a=alignMove([n],[...draft.objects,...draft.edges].filter(o=>o.id!==s.id),e.altKey);n.x+=a.dx;n.z+=a.dz;if(valid(n,draft.objects)&&!overlapsVertical(n,draft.verticals)&&rects(n).every(r=>covers(grid(draft),r))){Object.assign(s,n);draw()}else{alignment=null;draw()}};cv.onpointerup=cv.onpointercancel=e=>{if(panelDrag){if(e.type==='pointercancel')draft=panelDrag.initial;else if(JSON.stringify(draft.lightPanels)!==JSON.stringify(panelDrag.initial.lightPanels)){undo.push(panelDrag.initial);redo=[]}panelDrag=null;draw();return}if(deptDrag?.id===e.pointerId){if(e.type==='pointercancel')draft=deptDrag.initial;else if(JSON.stringify(draft.departments)!==JSON.stringify(deptDrag.initial.departments)){undo.push(deptDrag.initial);redo=[]}deptDrag=null;draw();return}if(regionDrag?.id===e.pointerId){const d=regionDrag;regionDrag=null;if(e.type!=="pointercancel"){if(layer==="surface")groundEditor.finishRegion(d);else if(layer==="department")finishDepartment(d);else if((layer==="lighting"||layer==="ac"))assignLights(d);else finishRegion(d);}draw();return}if(patternDrag?.id===e.pointerId){if(e.type==='pointercancel')draft=patternDrag.initial;else{undo.push(patternDrag.initial);redo=[]}patternDrag=null;draw();return}if(panDrag?.id===e.pointerId){panDrag=null;return}
if(verticalDrag?.id===e.pointerId){
  const {proposal,valid}=verticalDrag;
  verticalDrag=null;
  if(e.type!=='pointercancel'&&proposal&&valid){
    change(()=>{draft.verticals=[...draft.verticals.filter(v=>v.id!==proposal.id),proposal];selected=proposal.id});
    setVerticalTool('');draw();msg('');
  }else{
    if(proposal)msg('模組需至少寬 0.8 × 深 1 公尺，且每層須有地板淨空。');
    draw();
  }
  return;
}
if(groundEditor.finishStroke(e))return;
if(drag?.box){const [x,z,X,Z]=drag.box;for(const o of [...draft.objects,...draft.edges]){const rs=o.type==='officeDesk'||equipmentSizes[o.type]?rects(o):[[o.x-(o.axis==='x'?o.length:o.width||.12)/2,o.z-(o.axis==='z'?o.length:o.width||.12)/2,o.x+(o.axis==='x'?o.length:o.width||.12)/2,o.z+(o.axis==='z'?o.length:o.width||.12)/2]];if(rs.some(a=>a[0]<=X&&a[2]>=x&&a[1]<=Z&&a[3]>=z))multi.add(o.id)}drag=null;alignment=null;draw();return}if(drag){undo.push(drag.initial);redo=[];drag=null;alignment=null;draw()}};
async function commit(asNew){try{if(asNew||draft.id==='default')draft.id=uid();const level=draft.level;const d=validate(packFloors(draft));await save(d,level);current=copy(d);localStorage.setItem('office-layout',d.id);await refresh();await showFloor(level,undefined,false,false,true);dlg.close();try{const row=records.find(r=>r.id===d.id);const image=row&&!row.floorThumbnails?.[level]?captureThumbnail?.():null;if(row&&image){await saveThumbnail(d.id,image,row.updatedAt,level);await refresh()}}catch(e){console.warn(e)}}catch(e){msg(e.message)}}$('#apply-layout').onclick=()=>commit(false);$('#save-as').onclick=()=>commit(true);const settingsDialog=$('#view-options');
const hasProject=()=>current&&!document.body.classList.contains('project-pending');
settingsDialog.addEventListener('settings-open',()=>{if(!hasProject())return;for(const [k,v] of Object.entries(geography(current.geography)))$('#geo-'+k).value=v;$('#settings-geo-msg').textContent='';});
settingsDialog.saveGeographySettings=async()=>{if(!hasProject())return;const geo=geography(Object.fromEntries(['lat','lon','heading'].map(k=>[k,$('#geo-'+k).valueAsNumber])));if(JSON.stringify(geo)===JSON.stringify(geography(current.geography)))return;const d=validate({...copy(current),geography:geo});await save(d);current=d;await refresh();await showFloor(activeFloor,undefined,false,true,true);};
$('#export-json').onclick=()=>{try{const d=validate(packFloors(draft));const row=records.find(r=>r.id===d.id);const old=new Map(row?floorsOf(row).map(f=>[f.level,floorSignature(f)]):[]);d.floorThumbnails=row?validThumbnails(row):{};for(const f of floorsOf(d))if(old.get(f.level)!==floorSignature(f))delete d.floorThumbnails[f.level];d.lastEditedLevel=draft.level;download(d.name+'.json',new Blob([JSON.stringify(exportProject(d),null,2)],{type:'application/json'}))}catch(e){msg(e.message)}};$('#import-json').onchange=async e=>{try{const d=validate(await readOfficeFile(e.target.files[0]));change(()=>{draft=editFloor({...d,id:uid()},0);draft.edges??=[];draft.edges.forEach(e=>e.id??=uid());selected=null});msg('已匯入預覽，套用後才儲存')}catch(err){msg(err.message);await projectDialog({title:'匯入失敗',message:err.message,confirmText:'關閉'})}e.target.value=''};$('#export-plan').onclick=()=>cv.toBlob(b=>download('office-plan.png',b));
return level=>{if(!floorsOf(current).some(f=>f.level===level))return;prepareEditor(level);dlg.showModal();draw()};
}
