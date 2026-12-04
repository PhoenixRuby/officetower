import {normalizeLighting,panelPosition,assignmentIds,selectLamps,circuitType,groupState,emergencyCircuit} from './light-circuits.js';
import {outlines,departmentParts} from "./departments.js";
import {groundParts,migrateGround,editGround} from "./ground-regions.js";
import {union,subtract,clip,regionCells} from "./regions.js";
import {effectiveFootprint} from './building-footprint.js';
import {planColor,planWatermark,planCeilingGrid} from './plan-theme.js?v=63.2.22';
import {exportProject} from '../version.js?v=63.2.42';
import {smartAlign} from './smart-align.js?v=47';
import {projectDialog} from './project-dialog.js?v=49';
import {basicProject} from './project-template.js';
import {meetingDoorPose,meetingFrameWidth} from './meeting-door.js?v=63.2.28';
import {carpetPosition,anchorCarpet} from './carpet-position.js';
import {paintSurface,surfaceCell,surfaceEntries,surfaceGrid,surfaceOrigin,surfaceSize,woodFallback} from './floor-surface.js';
import {normalizeScenery} from "../environment/scenery.js";
import {newFloorTargets,addConfiguredFloor,buildingSettings,editFloor,floorLimit,floorsOf,overlapsVertical,packFloors,verticalAt,verticalFits,verticalInRect,verticalLimit,verticalRect,verticalTypes} from './levels.js?v=63.2.65';
import {doorTileColors,doorTileDepth,doorTileRects,doorTileSize} from './door-tiles.js';
import {zoomPlan} from './plan-viewport.js';
import {doorDimensions} from './door-dimensions.js';
import {config as c} from '../config.js';
import {grid,rect as floorRect,neighbors,connected,bounds,covers} from "./floor-grid.js";
import {decorateToolbar} from "./toolbar.js?v=46";
import {autoCeiling} from "./ceiling-layout.js";
import {ceilingObstacleRects,clippedCeilingCells,ceilingKind,ceilingGridColor,defaultCeilingGridColor} from '../environment/ceiling.js?v=63.2.65';
import {isDirectional,ends,joinedEnds,snapEdge,hitEdge,overlap,windowParts,exteriorSide,cutsFloor,flipBoundary,rotateBoundary} from './edges.js';
import {point,rects,valid,snap,limits,equipmentSizes} from './geometry.js';import {uid,validate,all,save,remove,download} from '../storage/layouts.js?v=63.2.65';
export async function editor(apply,openSeat,initHomeLogo,viewPlaceholder,showDepartments,setSkyBlend){const $=s=>document.querySelector(s),dlg=$('#editor'),cv=$('#plan'),ctx=cv.getContext('2d');let current=null,draft,selected,undo=[],redo=[],drag=null,scale=48,ox=0,oy=0;const copy=structuredClone;const planCeilingCells=()=>draft.ceilingRegions?regionCells(draft.ceilingRegions,effectiveFootprint(draft),draft.edges,draft.otherFloors?.some(f=>f.level>draft.level)?(draft.verticals??[]).map(verticalRect):[],clippedCeilingCells):clippedCeilingCells(draft.edges,draft.ceilingPosition,draft.ceilingSize,effectiveFootprint(draft),draft.otherFloors?.some(f=>f.level>draft.level)?(draft.verticals??[]).map(verticalRect):[]);let records=[];const msg=t=>$('#editor-msg').textContent=t;async function refresh(){records=await all();$('#layouts').replaceChildren(...records.map(r=>new Option(r.name,r.id)));$('#layouts').value=current?.id??'';$('#layout-name').value=current?.name??''}const sceneFloor=$('#scene-floor');
let activeFloor=0;
let skyMode='auto';try{skyMode=localStorage.getItem('office-sky-mode')||'auto'}catch{}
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
function syncSkyUI(sky){document.body.classList.toggle('night-theme',sky==='night');const icon=$('#sky-icon');icon.replaceChildren(skyMenu.querySelector(`[data-sky-mode="${skyMode==='auto'?'auto':sky}"] svg`).cloneNode(true));icon.classList.remove('auto-sky');$('#sky-label').textContent=skyMode==='auto'?'自動':sky==='night'?'晚上':'白天';for(const b of skyMenu.querySelectorAll('[data-sky-mode]'))b.setAttribute('aria-pressed',String(b.dataset.skyMode===skyMode));}
async function changeSky(mode){if(!current)return;skyMode=mode;try{localStorage.setItem('office-sky-mode',mode)}catch{}const sky=mode==='auto'?localSky():mode;current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;setSkyBlend?.(blendTarget(),false,()=>syncSkyUI(sky));await save(current)}
for(const b of skyMenu.querySelectorAll('[data-sky-mode]'))b.onclick=()=>{closeSky();changeSky(b.dataset.skyMode)};
function checkSky(){if(current&&skyMode==='auto'&&!document.querySelector('dialog[open]')){const sky=localSky();current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;setSkyBlend?.(blendTarget(),true,()=>syncSkyUI(sky));}}
setInterval(checkSky,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSky()});
function showFloor(level,arrival,openRegions=false,preserveCamera=false){
  const floors=floorsOf(current), floor=floors.find(f=>f.level===level)??floors[0];
  activeFloor=floor.level;
  sceneFloor.replaceChildren(...floors.map(f=>new Option(`${f.level+(current.buildingSettings?.first??1)}F`,f.level)));
  sceneFloor.value=activeFloor;
  const first=current.buildingSettings?.first??1,total=current.buildingSettings?.total??floors.length;
  $('#scene-level').hidden=false;
  const nav=$('#floor-nav');nav.replaceChildren();$('#scene-level').querySelector('.department-nav')?.remove();for(let n=total;n>=1;n--){const level=n-first,b=document.createElement('button');b.textContent=`${n}F`;b.setAttribute('aria-pressed',String(level===activeFloor));const configured=floors.some(f=>f.level===level);b.dataset.configured=String(configured);b.title=configured?'已配置樓層':'未配置樓層';b.disabled=!configured;if(configured)b.onclick=()=>showFloor(level,undefined,true);nav.append(b)}
  if(['auto','day','night'].includes(skyMode)){const sky=skyMode==='auto'?localSky():skyMode;current.sky=sky;for(const f of current.upperFloors??[])f.sky=sky;for(const f of floors)f.sky=sky;}
  syncSkyUI(floor.sky);
  const target=activeFloor===0?current:current.upperFloors.find(f=>f.level===activeFloor);Object.assign(target,normalizeLighting(target));Object.assign(floor,normalizeLighting(target));
  const toggleLight=async(id,value,type)=>{for(const c of target.lightCircuits)if((id===null&&(type?circuitType(c)===type:circuitType(c)!=='ac'))||c.id===id)c.on=value??!c.on;target.lightsOff=target.lightCircuits.filter(c=>c.type!=='ac').every(c=>!c.on);showFloor(activeFloor,undefined,true,true);await save(current)};

  apply(floor.objects,floor.edges,floor,{floors,buildingSettings:current.buildingSettings,level:activeFloor,verticals:current.verticals??[],arrival,
    travel:showFloor,toggleLight,preserveCamera});
  setSkyBlend?.(blendTarget(),false,()=>syncSkyUI(floor.sky));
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
}
sceneFloor.onchange=()=>showFloor(Number(sceneFloor.value));
try{await refresh();const last=records.find(r=>r.id===localStorage.getItem('office-layout'));if(last)current=validate(last);}catch(e){msg('本機儲存不可用：'+e.message)}
if(!current){
 const home=$('#project-home'),status=$('#project-message');home.hidden=false;document.body.classList.add('project-pending');
 const disposeLogo=initHomeLogo?.();
 await new Promise(resolve=>{
  let busy=false;
  async function activate(make){if(busy)return;busy=true;try{const d=validate(await make());await save(d);localStorage.setItem('office-layout',d.id);current=d;disposeLogo?.();home.hidden=true;document.body.classList.remove('project-pending');resolve();}catch(e){status.textContent=e.message;busy=false;await projectDialog({title:'無法開啟專案',message:e.message,confirmText:'關閉'});}}
  $('#project-create').onclick=async()=>{if(busy||$('#project-dialog').open)return;disposeLogo?.pause?.();const name=await projectDialog({title:'建立辦公室',value:'新辦公室',fieldLabel:'辦公室名稱',template:true,confirmText:'建立辦公室'});if(name!==null)await activate(()=>({...basicProject(uid()),name}));};
  $('#project-import').onclick=()=>$('#project-file').click();
  $('#project-file').onchange=e=>{const file=e.target.files[0];if(file)activate(async()=>({...JSON.parse(await file.text()),id:uid()}));e.target.value='';};
  const list=$('#project-saved');
  async function renderSaved(){records=await all();list.replaceChildren();$('#project-existing').hidden=!records.length;$('#project-count').textContent=`${records.length} 個存檔`;
   for(const r of records){const row=document.createElement('article');row.className='project-record';const open=document.createElement('button');open.className='project-record-open';const img=document.createElement('img');img.src='assets/project-building.png';img.width=56;img.height=56;img.alt='';const info=document.createElement('span'),name=document.createElement('strong'),meta=document.createElement('small');name.textContent=r.name;const floors=floorsOf(r);meta.textContent=`${floors.length} 個樓層 · ${floors.reduce((n,f)=>n+f.objects.filter(o=>o.type==='officeDesk').length,0)} 個座位`;info.append(name,meta);open.append(img,info);open.onclick=()=>activate(()=>r);const menu=document.createElement('details');const summary=document.createElement('summary');summary.textContent='⋮';summary.setAttribute('aria-label','存檔操作');menu.append(summary);const actions=document.createElement('div');actions.className='project-menu';
   const action=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{menu.open=false;try{await fn()}catch(e){status.textContent=e.message}};actions.append(b)};
   action('開啟',()=>activate(()=>r));action('重新命名',async()=>{const n=await projectDialog({title:'重新命名',value:r.name,confirmText:'儲存'});if(n?.trim()){await save({...r,name:n.trim()});await renderSaved()}});action('建立副本',async()=>{const n=await projectDialog({title:'建立副本',value:r.name+' 副本',confirmText:'建立'});if(n){await save({...structuredClone(r),id:uid(),name:n});await renderSaved()}});action('匯出',()=>download(r.name+'.json',new Blob([JSON.stringify(exportProject(r),null,2)],{type:'application/json'})));action('刪除存檔',async()=>{if(await projectDialog({title:'刪除辦公室',name:r.name,message:'刪除後，此專案及所有樓層將無法復原。',confirmText:'刪除存檔',danger:true})){await remove(r.id);await renderSaved()}});menu.append(actions);row.append(open,menu);list.append(row);}
  }renderSaved().catch(e=>status.textContent=e.message);
 });
 await refresh().catch(e=>msg(e.message));
}
showFloor(0);
$('#project-close').onclick=()=>{localStorage.removeItem('office-layout');location.reload();};
decorateToolbar(dlg);
$("#ceiling-auto").onclick=()=>change(()=>{draft.ceiling=autoCeiling(planCeilingCells(),draft.objects,{vent:$("#vent-style").value,smoke:$("#auto-smoke").checked,emergency:$("#auto-emergency").checked})});$("#ceiling-clear").onclick=()=>change(()=>{draft.ceiling={__empty:"tile"};for(const r of draft.ceilingRegions||[])r.fixtures={}});$("#ceiling-reset").onclick=()=>change(()=>{draft.ceiling={};for(const r of draft.ceilingRegions||[])r.fixtures={}});
let clipboard=null,pastePreview=null,alignment=null;
const snapSwitch=$('#smart-snap'),guideSwitch=$('#smart-guides'),dimensionSwitch=$('#smart-dimensions'),waterSwitch=$('#ground-watermark'),fillRange=$('#ground-fill'),lineRange=$('#ground-line');
const wmFill=()=>waterSwitch.checked?Number(fillRange.value)/100:0,wmLine=()=>waterSwitch.checked?Number(lineRange.value)/100:0;
for(const el of [waterSwitch,fillRange,lineRange]){try{const v=localStorage.getItem(el.id);if(v!==null){if(el.type==='checkbox')el.checked=v==='true';else el.value=v}}catch{}el.oninput=()=>{try{localStorage.setItem(el.id,el.type==='checkbox'?String(el.checked):el.value)}catch{}syncWater();draw()}}
function syncWater(){$('#ground-watermark-controls').hidden=!waterSwitch.checked;$('#ground-fill-value').textContent=fillRange.value+'%';$('#ground-line-value').textContent=lineRange.value+'%'}syncWater();
let floorReverse=false,floorSelected=true;$('#floor-sort').onclick=()=>{floorReverse=!floorReverse;draw()};$('#floor-settings-toggle').onclick=()=>{$('#floor-settings').hidden=!$('#floor-settings').hidden};$('#import-top').onclick=()=>$('#import-json').click();$('#left-collapse').onclick=()=>{const el=$('#left-content');el.hidden=!el.hidden;dlg.classList.toggle('left-collapsed',el.hidden);$('#left-collapse').textContent=el.hidden?'▶':'◀';$('#left-collapse').setAttribute('aria-expanded',String(!el.hidden))};

for(const el of [snapSwitch,guideSwitch,dimensionSwitch]){try{el.checked=localStorage.getItem(el.id)!=='false'}catch{}el.onchange=()=>{try{localStorage.setItem(el.id,String(el.checked))}catch{}alignment=null;draw()}}
function footprints(o){if(!o.axis)return rects(o);const w=o.axis==='x'?o.length:(o.width||.12),h=o.axis==='z'?o.length:(o.width||.12);return [[o.x-w/2,o.z-h/2,o.x+w/2,o.z+h/2]]}
function alignMove(moving,fixed,alt){alignment=smartAlign(moving.flatMap(footprints),fixed.flatMap(footprints),8/scale,snapSwitch.checked&&!alt);return alignment}
new MutationObserver(()=>{if(dlg.open&&draft)draw()}).observe(document.body,{attributes:true,attributeFilter:['class']});
const nightPlan=()=>document.body.classList.contains('night-theme');
const ink=color=>planColor(color,nightPlan());
function drawAlignment(){if(!alignment||!guideSwitch.checked||layer!=='floor')return;ctx.save();ctx.lineWidth=1.3;ctx.strokeStyle=ink('#e6a023');ctx.setLineDash([5,4]);for(const l of alignment.lines.slice(0,12)){ctx.beginPath();if(l.axis===0){ctx.moveTo(ox+l.at*scale,oy+l.from*scale);ctx.lineTo(ox+l.at*scale,oy+l.to*scale)}else{ctx.moveTo(ox+l.from*scale,oy+l.at*scale);ctx.lineTo(ox+l.to*scale,oy+l.at*scale)}ctx.stroke()}ctx.setLineDash([]);ctx.font='12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(const g of (dimensionSwitch.checked?alignment.gaps:[])){const a=(g.axis?oy:ox)+g.a*scale,b=(g.axis?oy:ox)+g.b*scale,c=(g.axis?ox:oy)+g.cross*scale;ctx.strokeStyle=ink(g.equal?'#168d65':'#d99124');ctx.beginPath();if(g.axis){ctx.moveTo(c,a);ctx.lineTo(c,b);for(const y of [a,b]){ctx.moveTo(c-5,y);ctx.lineTo(c+5,y)}}else{ctx.moveTo(a,c);ctx.lineTo(b,c);for(const x of [a,b]){ctx.moveTo(x,c-5);ctx.lineTo(x,c+5)}}ctx.stroke();const t=`${Math.round((g.b-g.a)*1000)/10} cm`,x=g.axis?c:(a+b)/2,y=g.axis?(a+b)/2:c;ctx.fillStyle=ink('#fff');ctx.fillRect(x-ctx.measureText(t).width/2-4,y-9,ctx.measureText(t).width+8,18);ctx.fillStyle=ctx.strokeStyle;ctx.fillText(t,x,y)}ctx.restore()}
function alignPaste(x,z,alt){const shift=o=>({...o,x:o.x+x-clipboard.x,z:o.z+z-clipboard.z});const a=alignMove([...clipboard.objects,...clipboard.edges].map(shift),[...draft.objects,...draft.edges],alt);return {x:x+a.dx,z:z+a.dz}}
let multi=new Set(),verticalTool='',verticalDrag=null;const chosen=id=>selected===id||selected==="all"||multi.has(id);let boundaryTool="none";function setTool(v){boundaryTool=v;if(v!=="none")setVerticalTool("");for(const b of document.querySelectorAll("#boundary-tool button"))b.setAttribute("aria-pressed",String(b.dataset.tool===v))}for(const b of document.querySelectorAll("#boundary-tool button"))b.onclick=()=>setTool(boundaryTool===b.dataset.tool?"none":b.dataset.tool);dlg.addEventListener("keydown",e=>{if(e.key==="Escape"&&boundaryTool!=="none"){e.preventDefault();e.stopImmediatePropagation();setTool("none");return}if(layer==="floor"&&e.key==="Delete"&&!e.target.closest("input,textarea,select,[contenteditable=true]")&&(selected||multi.size)){e.preventDefault();$("#delete-desk").click()}});
let departmentId='',departmentAction='select';
dlg.addEventListener('keydown',e=>{if(layer!=='department'||e.target.closest('input,textarea,select'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(deptDrag){draft=deptDrag.initial;deptDrag=null}departmentId='';departmentAction='select';draw()}else if(directions[e.key]&&departmentAction==='select'&&departmentId){e.preventDefault();const a=draft.departments.find(a=>a.id===departmentId);if(!a)return;const [x,z]=directions[e.key],step=e.shiftKey?.1:e.ctrlKey?.001:.01,rs=a.rects.map(q=>[q[0]+x*step,q[1]+z*step,q[2]+x*step,q[3]+z*step]);const area=rs=>rs.reduce((n,q)=>n+(q[2]-q[0])*(q[3]-q[1]),0);if(Math.abs(area(rs)-area(clip(rs,effectiveFootprint(draft))))<1e-6)change(()=>a.rects=rs)}},true);
function syncDepartments(){const rs=draft.departments||[],sel=$('#department-list');if(departmentId&&!rs.some(r=>r.id===departmentId))departmentId='';sel.replaceChildren(...rs.map(r=>new Option(r.name,r.id)));sel.value=departmentId;const cards=$('#department-cards');cards.replaceChildren(...rs.map(a=>{const b=document.createElement('button');b.type='button';b.className='department-card';b.setAttribute('aria-pressed',String(a.id===departmentId&&departmentAction!=='new'));const dot=document.createElement('i');dot.style.background=a.color;const label=document.createElement('span');label.textContent=a.name;b.append(dot,label);b.onclick=()=>{departmentId=a.id;departmentAction='select';draw()};return b}));if(!rs.length){const t=document.createElement('small');t.textContent='尚未建立區域';cards.append(t)}for(const k of ['add','cut','delete'])$('#department-'+k).disabled=!departmentId||departmentAction==='new';$('#department-clear').disabled=!rs.length;const r=rs.find(r=>r.id===departmentId);if(r&&departmentAction!=='new'){if(document.activeElement!==$('#department-name'))$('#department-name').value=r.name;$('#department-color').value=r.color}for(const k of ['new','add','cut'])$('#department-'+k).setAttribute('aria-pressed',String(departmentAction===k));}
$('#department-list').onchange=()=>{departmentId=$('#department-list').value;departmentAction='select';draw()};for(const k of ['new','add','cut'])$('#department-'+k).onclick=()=>{departmentAction=departmentAction===k&&k!=='new'?'select':k;if(k==='new')$('#department-name').value='';draw()};$('#department-create').onclick=()=>$('#department-new').click();$('#department-delete').onclick=async()=>{if(await projectDialog({title:'刪除區域',message:'只移除選定區域的標識，不影響其他板面。',confirmText:'刪除',danger:true}))change(()=>{draft.departments=(draft.departments||[]).filter(r=>r.id!==departmentId);departmentId='';departmentAction='new'})};$('#department-clear').onclick=async()=>{if(await projectDialog({title:'清除所有區域',message:'只清除目前樓層的區域標識。',confirmText:'清除',danger:true}))change(()=>{draft.departments=[];departmentId='';departmentAction='new'})};for(const k of ['name','color'])$('#department-'+k).onchange=()=>{if(departmentAction!=='new')change(()=>{const r=draft.departments?.find(r=>r.id===departmentId);if(r)r[k]=$('#department-'+k).value||r[k]})};
function finishDepartment(d){const [x,z]=d.start,[X,Z]=d.end,q=[Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z)].map(v=>Math.round(v*100)/100);if(q[2]-q[0]<.02||q[3]-q[1]<.02)return;const parts=clip([q],effectiveFootprint(draft));if(!parts.length)return;change(()=>{draft.departments??=[];let r=draft.departments.find(r=>r.id===departmentId);if(departmentAction==='new'){r={id:uid(),name:$('#department-name').value.trim()||`區域 ${draft.departments.length+1}`,color:$('#department-color').value,rects:parts};draft.departments.push(r);departmentId=r.id;departmentAction='select'}else if(r){r.rects=departmentAction==='cut'?parts.reduce((rs,p)=>rs.flatMap(a=>subtract(a,p)),r.rects):union([...r.rects,...parts]);if(!r.rects.length)draft.departments=draft.departments.filter(a=>a!==r)}})}
let deptDrag=null;
function deptBounds(rs){return [Math.min(...rs.map(r=>r[0])),Math.min(...rs.map(r=>r[1])),Math.max(...rs.map(r=>r[2])),Math.max(...rs.map(r=>r[3]))]}
function deptHandles(rs){const [x,z,X,Z]=deptBounds(rs);return [-1,0,1].flatMap(i=>[-1,0,1].filter(j=>i||j).map(j=>[i<0?x:i>0?X:(x+X)/2,j<0?z:j>0?Z:(z+Z)/2,i,j]))}
function startDeptDrag(e){if(departmentAction!=='select')return false;const [x,z]=pos(e),rs=draft.departments||[];let a=rs.find(r=>r.id===departmentId),h=a&&deptHandles(a.rects).find(p=>Math.hypot(p[0]-x,p[1]-z)<10/scale);if(!h)a=[...rs].reverse().find(r=>r.rects.some(q=>x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3]));if(!a){departmentId='';draw();return true}departmentId=a.id;deptDrag={id:e.pointerId,area:a.id,start:[x,z],base:copy(a.rects),initial:copy(draft),handle:h};cv.setPointerCapture(e.pointerId);draw();return true}
function moveDept(e){const d=deptDrag,[x,z]=pos(e),snap=v=>snapSwitch.checked&&!e.altKey?Math.round(v*20)/20:v;let dx=snap(x-d.start[0]),dz=snap(z-d.start[1]),rs;if(d.handle){const [l,t,r,b]=deptBounds(d.base),[,,i,j]=d.handle;const L=i<0?Math.min(r-.05,l+dx):l,R=i>0?Math.max(l+.05,r+dx):r,T=j<0?Math.min(b-.05,t+dz):t,B=j>0?Math.max(t+.05,b+dz):b;rs=d.base.map(q=>[L+(q[0]-l)*(R-L)/(r-l),T+(q[1]-t)*(B-T)/(b-t),L+(q[2]-l)*(R-L)/(r-l),T+(q[3]-t)*(B-T)/(b-t)])}else rs=d.base.map(q=>[q[0]+dx,q[1]+dz,q[2]+dx,q[3]+dz]);const clipped=clip(rs,effectiveFootprint(draft));const area=rs=>rs.reduce((n,q)=>n+(q[2]-q[0])*(q[3]-q[1]),0);if(Math.abs(area(rs)-area(clipped))<1e-6)draft.departments.find(a=>a.id===d.area).rects=rs;draw()}
function drawDepartments(){for(const a of draft.departments||[]){const rs=departmentParts(a,effectiveFootprint(draft));ctx.save();ctx.fillStyle=a.color;ctx.globalAlpha=.16;for(const [x,z,X,Z] of rs)ctx.fillRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);ctx.globalAlpha=1;ctx.strokeStyle=a.color;ctx.lineWidth=a.id===departmentId?3:2;for(const [p,q] of outlines(rs)){const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),u=-dz/l*2,v=dx/l*2;ctx.beginPath();ctx.moveTo(ox+p[0]*scale+u,oy+p[1]*scale+v);ctx.lineTo(ox+q[0]*scale+u,oy+q[1]*scale+v);ctx.stroke()}if(rs.length){const [x,z,X,Z]=rs[0];ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(a.name,ox+(x+X)/2*scale,oy+(z+Z)/2*scale)}if(a.id===departmentId&&departmentAction==='select'&&rs.length){for(const [x,z] of deptHandles(a.rects)){ctx.fillStyle='#f1f4f5';ctx.fillRect(ox+x*scale-4,oy+z*scale-4,8,8);ctx.strokeRect(ox+x*scale-4,oy+z*scale-4,8,8)}}ctx.restore()}}
let regionDrag=null,regionId='',groundId='';
function syncGround(){const rs=draft.groundRegions||[],sel=$('#ground-list');if(!rs.some(r=>r.id===groundId))groundId=rs[0]?.id||'';sel.replaceChildren(...rs.map(r=>new Option(r.name,r.id)));sel.value=groundId;const r=rs.find(r=>r.id===groundId);$('#legacy-ground-tools').hidden=Array.isArray(draft.groundRegions);for(const [id,v] of [['ground-x',r?.position.x],['ground-z',r?.position.z],['ground-w',r?.size.x],['ground-h',r?.size.z]])if(document.activeElement!==$('#'+id))$('#'+id).value=v==null?'':Math.round(v*100);if(r&&$('#ground-action').value!=='new'&&document.activeElement!==$('#ground-material'))$('#ground-material').value=r.material;}
$('#ground-init').onclick=()=>change(()=>{migrateGround(draft);tileShift=false;syncMode()});
$('#ground-list').onchange=()=>{groundId=$('#ground-list').value;draw()};
$('#ground-delete').onclick=()=>change(()=>{migrateGround(draft);draft.groundRegions=draft.groundRegions.filter(r=>r.id!==groundId)});
$('#ground-material').onchange=()=>{if($('#ground-action').value==='new')return;change(()=>{const r=draft.groundRegions?.find(r=>r.id===groundId);if(r)r.material=$('#ground-material').value})};
for(const [id,key,axis] of [['ground-x','position','x'],['ground-z','position','z'],['ground-w','size','x'],['ground-h','size','z']])$('#'+id).onchange=()=>{const v=$('#'+id).valueAsNumber/100;if(!Number.isFinite(v)||(key==='size'&&(v<.1||v>1.2)))return;change(()=>{const r=draft.groundRegions?.find(r=>r.id===groundId);if(r)r[key][axis]=v})};
function drawGround(){const watermark=layer==="floor";for(const {rect:[x,z,X,Z],region:r} of groundParts(draft)){ctx.save();ctx.beginPath();ctx.rect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);ctx.clip();const a=r.material==='tile'?draft.palette?.tileA||'#c6baa3':r.material==='tileB'?draft.palette?.tileB||'#928675':r.material==='wood'?draft.palette?.wood||woodFallback:draft.palette?.a||'#505153',b=r.material==='carpet'?draft.palette?.b||'#626365':a;const p=r.material==='legacy'?carpetPosition(draft):r.position,t=r.material==='legacy'?{x:c.carpetTile,z:c.carpetTile}:r.size;for(let i=Math.floor((x-p.x)/t.x);p.x+i*t.x<X;i++)for(let j=Math.floor((z-p.z)/t.z);p.z+j*t.z<Z;j++){if(watermark)ctx.globalAlpha=wmFill();ctx.fillStyle=(i+j)%2?a:b;ctx.fillRect(ox+(p.x+i*t.x)*scale,oy+(p.z+j*t.z)*scale,t.x*scale+.2,t.z*scale+.2);if(watermark)ctx.globalAlpha=wmLine();ctx.strokeStyle=watermark?(nightPlan()?'#b3c8d5':'#68747e'):'#0005';ctx.lineWidth=watermark?1:.6;ctx.strokeRect(ox+(p.x+i*t.x)*scale,oy+(p.z+j*t.z)*scale,t.x*scale,t.z*scale)}if(r.material==='legacy'){drawDoorTileWatermark(cv.width,cv.height);drawSurfaceLayer(cv.width,cv.height);}ctx.restore();}} 

function syncRegions(){const rs=draft.ceilingRegions||[];const sel=$('#region-list');if(!rs.some(r=>r.id===regionId))regionId=rs[0]?.id||'';sel.replaceChildren(...rs.map(r=>new Option(r.name,r.id)));sel.value=regionId;const r=rs.find(r=>r.id===regionId);for(const [id,v] of [['region-x',r?.position.x],['region-z',r?.position.z],['region-w',r?.size.x],['region-h',r?.size.z]])if(document.activeElement!==$( '#'+id))$('#'+id).value=v==null?'':Math.round(v*100);}
$('#region-list').onchange=()=>{regionId=$('#region-list').value;draw()};
function migrateRegions(){if(!draft.ceilingRegions){const id=uid();draft.lightAssignments=Object.fromEntries(Object.entries(draft.lightAssignments||{}).map(([k,v])=>[id+':'+k,v]));draft.ceilingRegions=[{id,name:'原有天花板',rects:effectiveFootprint(draft),position:copy(draft.ceilingPosition||{x:-5/3,z:-5/3}),size:copy(draft.ceilingSize||{x:.64,z:.64}),fixtures:copy(draft.ceiling||{})}];}}
$('#region-init').onclick=()=>change(()=>migrateRegions());
function finishRegion(d){const [x,z]=d.start,[X,Z]=d.end;const q=[Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z)].map(v=>Math.round(v*100)/100);if(q[2]-q[0]<.02||q[3]-q[1]<.02)return;change(()=>{migrateRegions();const action=$('#region-action').value;let r=draft.ceilingRegions.find(r=>r.id===regionId);if(action==='new'){for(const a of draft.ceilingRegions)a.rects=a.rects.flatMap(p=>subtract(p,q));r={id:uid(),name:'天花板 '+(draft.ceilingRegions.length+1),rects:clip([q],effectiveFootprint(draft)),position:{x:q[2],z:q[1]},size:{x:.64,z:.64},fixtures:{}};draft.ceilingRegions.push(r);regionId=r.id}else if(r){if(action==='add'){for(const a of draft.ceilingRegions)if(a!==r)a.rects=a.rects.flatMap(p=>subtract(p,q));r.rects=union([...r.rects,...clip([q],effectiveFootprint(draft))])}else if(action==='cut')r.rects=r.rects.flatMap(p=>subtract(p,q));}})}
$('#region-delete').onclick=()=>change(()=>{migrateRegions();draft.ceilingRegions=draft.ceilingRegions.filter(r=>r.id!==regionId)});
for(const [id,key,axis] of [['region-x','position','x'],['region-z','position','z'],['region-w','size','x'],['region-h','size','z']])$('#'+id).onchange=()=>{const v=$('#'+id).valueAsNumber/100;if(!Number.isFinite(v)||(key==='size'&&(v<.1||v>1.2)))return;change(()=>{const r=draft.ceilingRegions?.find(r=>r.id===regionId);if(r)r[key][axis]=v})};

let layer="floor",kind="lamp",tileShift=false,patternDrag=null,ceilingShift=false;
const patternMode=()=>layer==='carpet'||(layer==='surface'&&tileShift&&!draft.groundRegions)||(layer==='ceiling'&&ceilingShift);
const patternKey=()=>layer==='ceiling'?'ceilingPosition':layer==='carpet'?'carpetPosition':'tilePosition';
const patternPos=()=>layer==='ceiling'?(draft.ceilingPosition||{x:-5/3,z:-5/3}):layer==='carpet'?carpetPosition(draft):(draft.tilePosition||{x:0,z:0});
function syncMode(){ $("#lighting-tools").hidden=layer!=="lighting"&&layer!=="ac"; $("#department-tools").hidden=layer!=="department"; $("#ceiling-shift").setAttribute("aria-pressed",String(ceilingShift));$("#ceiling-paint").setAttribute("aria-pressed",String(!ceilingShift));for(const el of dlg.querySelectorAll('.floor-only,.editor-selection button:not(#undo):not(#redo)'))el.hidden=layer!=='floor';$('#pattern-tools').hidden=!patternMode();$('#tile-paint').setAttribute('aria-pressed',String(!tileShift));$('#tile-shift').setAttribute('aria-pressed',String(tileShift));}
for(const [id,v] of [['ceiling-paint',false],['ceiling-shift',true]])$('#'+id).onclick=()=>{ceilingShift=v;$('#region-action').value='paint';draw()};
$('#ceiling-grid-color').oninput=()=>{draft.ceilingGridColor=ceilingGridColor($('#ceiling-grid-color').value);draw()};
$('#ceiling-grid-color').onpointerdown=()=>checkpoint();
$('#ceiling-grid-reset').onclick=()=>change(()=>{draft.ceilingGridColor=defaultCeilingGridColor});
for(const [id,k] of [['ceiling-width','x'],['ceiling-depth','z']])$('#'+id).onchange=()=>{const el=$('#'+id),v=el.valueAsNumber;if(!Number.isFinite(v)||v<10||v>120){el.value=((draft.ceilingSize?.[k]??2/3)*100).toFixed(2);return}change(()=>{const r=draft.ceilingRegions?.find(r=>r.id===regionId);if(r)r.size[k]=v/100;else draft.ceilingSize={x:2/3,z:2/3,...draft.ceilingSize,[k]:v/100}})};
$('#ceiling-align-reset').onclick=()=>change(()=>{draft.ceilingPosition={x:-5/3,z:-5/3}});
for(const [id,v] of [['tile-paint',false],['tile-shift',true]])$('#'+id).onclick=()=>{tileShift=v;syncMode();draw()};
for(const b of dlg.querySelectorAll('[data-anchor]'))b.onclick=()=>{if(patternMode())change(()=>{draft[patternKey()]=anchorCarpet(draft,b.dataset.anchor)})};
function nudge(dx,dz){if(patternMode()){const p=patternPos();change(()=>{draft[patternKey()]={x:p.x+dx,z:p.z+dz}});return}if(layer!=='floor'||(!selected&&!multi.size))return;const n=copy(draft);if(n.verticals.some(v=>v.id===selected)){const v=n.verticals.find(v=>v.id===selected);v.x+=dx;v.z+=dz;if(verticalFits(v,[n,...n.otherFloors],n.verticals))change(()=>{draft=n});return}for(const o of [...n.objects,...n.edges])if(chosen(o.id)){o.x+=dx;o.z+=dz}if(n.edges.every(o=>!overlap(o,n.edges))&&n.objects.every(o=>valid(o,n.objects)&&!overlapsVertical(o,n.verticals)&&rects(o).every(r=>covers(grid(n),r)))&&n.edges.every(o=>!overlap(o,n.edges)))change(()=>{draft=n});else msg('位置重疊或超出範圍')}
const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
for(const b of dlg.querySelectorAll('[data-nudge]'))b.onclick=()=>{const [x,z]=directions['Arrow'+b.dataset.nudge[0].toUpperCase()+b.dataset.nudge.slice(1)];nudge(x*.01,z*.01)};
dlg.addEventListener('keydown',e=>{if(!directions[e.key]||e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(!patternMode()&&layer!=='floor')return;e.preventDefault();const [x,z]=directions[e.key],step=e.shiftKey?.1:e.ctrlKey?.001:.01;nudge(x*step,z*step)});

let planView={zoom:1,x:0,y:0}, panning=false, panDrag=null, surfaceDrag=null;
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
$("#surface-shape").onchange=()=>draw();
$("#plan-pan").onclick=()=>{
  panning=!panning;
  $("#plan-pan").setAttribute("aria-pressed",String(panning));
  cv.classList.toggle("plan-panning",panning);
};
cv.addEventListener("wheel",e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015),planPixel(e))},{passive:false});
const layerButtons=document.querySelectorAll("[data-layer]");for(const b of layerButtons)b.onclick=()=>{pastePreview=null;alignment=null;layer=b.dataset.layer;for(const a of layerButtons)a.setAttribute("aria-pressed",String(a===b));$("#ceiling-tools").hidden=layer!=="ceiling";$("#surface-tools").hidden=layer!=="surface";selected=null;multi.clear();syncMode();draw()};for(const b of document.querySelectorAll("[data-kind]"))b.onclick=()=>{kind=b.dataset.kind;for(const a of document.querySelectorAll("[data-kind]"))a.setAttribute("aria-pressed",String(a===b))};$("#watermark").oninput=draw;$("#wall-color").onchange=()=>change(()=>{draft.wallColor=$("#wall-color").value;for(const e of draft.edges)if(e.type==="wall")delete e.color});const paletteFields={"pillar-color":["pillar","#eee9df"],"blind-color":["blind","#747a7c"],"carpet-a":["a","#505153"],"carpet-b":["b","#626365"],"tile-a":["tileA",doorTileColors.tileA],"tile-b":["tileB",doorTileColors.tileB],"wood-color":["wood",woodFallback]};for(const [id,[k]] of Object.entries(paletteFields))$("#"+id).onchange=()=>change(()=>{(draft.palette??={})[k]=$("#"+id).value;if(k==="pillar")for(const e of draft.edges)if(e.type==="pillar")delete e.color});$("#sky").onchange=()=>change(()=>draft.sky=$("#sky").value);
$("#scenery").onchange=()=>change(()=>draft.scenery=normalizeScenery($("#scenery").value));const splitLabel=$("#window-split-label"),splitButtons=[...$("#window-split").querySelectorAll("[data-split]")];for(const b of splitButtons)b.onclick=()=>{const e=draft?.edges?.find(e=>e.id===selected&&["window","panelWall","meetingGlass"].includes(e.type));if(layer!=="floor"||!e)return;change(()=>{e.splitStart=b.dataset.split})};let circuitId='default',panelId='',placingSwitch=false;
const circuitColors=['#38aaff','#48cf99','#e9b84e','#c084fc'];
function circuitColor(id){const p=draft.lightPanels.find(p=>p.keys.includes(id));return p?circuitColors[p.keys.indexOf(id)]:'#899ba9'}
let panelDrag=null,lightingSignature='',allowShared=false,sharedContext='';
const keyMemory=new Map();
function isACPanel(p){return draft.lightCircuits.some(c=>p.keys.includes(c.id)&&c.type==='ac')}
function newCircuit(){const id=uid();draft.lightCircuits.push({id,name:(layer==='ac'?'冷氣 ':'照明 ')+(draft.lightCircuits.length-1),on:layer!=='ac',type:layer==='ac'?'ac':'normal'});return id}
function removeKeys(keys){for(const id of keys){if(id==='default'||id===emergencyCircuit||draft.lightPanels.some(p=>p.keys.includes(id)))continue;draft.lightCircuits=draft.lightCircuits.filter(c=>c.id!==id);for(const k of Object.keys(draft.lightAssignments)){const a=assignmentIds(draft.lightAssignments[k]).filter(v=>v!==id);if(a.length)draft.lightAssignments[k]=a;else delete draft.lightAssignments[k]}}}
function choosePanel(id){panelId=id;const p=draft.lightPanels.find(p=>p.id===id);circuitId=p?.keys.includes(keyMemory.get(id))?keyMemory.get(id):p?.keys[0]||'';placingSwitch=false;draw()}
function chooseKey(id){circuitId=id;keyMemory.set(panelId,id);draw()}
async function deleteSwitch(pid,k){const p=draft.lightPanels.find(p=>p.id===pid);if(!p)return;const whole=!k||p.keys.length===1;if(!await projectDialog({title:whole?'移除面板':'移除按鍵',message:'相關燈具將解除迴路關聯，但不會刪除燈具。',confirmText:'移除',danger:true}))return;change(()=>{const q=draft.lightPanels.find(p=>p.id===pid);if(!q)return;const removed=whole?q.keys.slice():[k];if(whole){draft.lightPanels=draft.lightPanels.filter(p=>p.id!==pid);if(panelId===pid){panelId='';circuitId=''}}else q.keys=q.keys.filter(id=>id!==k);removeKeys(removed)})}
async function resizeSwitch(pid,n){const p=draft.lightPanels.find(p=>p.id===pid);if(!p||n===p.keys.length)return;if(n<p.keys.length&&!await projectDialog({title:'減少按鍵',message:'相關燈具將解除關聯。',confirmText:'確認',danger:true}))return;change(()=>{const q=draft.lightPanels.find(p=>p.id===pid);if(!q)return;const old=q.keys.slice(n);q.keys=Array.from({length:n},(_,i)=>q.keys[i]||newCircuit());removeKeys(old)})}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function lightButton(text,cls,fn,title){const b=el('button',cls,text);b.type='button';b.onclick=fn;if(title){b.title=title;b.setAttribute('aria-label',title)}return b}
function lightField(parent,label,value,fn,type='text'){const l=el('label','lighting-field'),i=el('input');i.type=type;i.value=value;if(type==='number'){i.min=30;i.max=220}i.onchange=()=>fn(i.value);l.append(el('span','',label),i);parent.append(l);return i}
function syncLightingTools(){Object.assign(draft,normalizeLighting(draft));if(layer!=='lighting'&&layer!=='ac'){allowShared=false;sharedContext='';return;}$('#lighting-tools h3').textContent=layer==='ac'?'冷氣配置':'照明配置';if(draft.lightPanels.some(p=>p.id===panelId&&isACPanel(p)!==(layer==='ac'))){panelId='';circuitId=''}const p=draft.lightPanels.find(p=>p.id===panelId);if(p&&!p.keys.includes(circuitId))circuitId=p.keys[0];if(!p)circuitId='';const context=JSON.stringify([draft.id,activeFloor,panelId,circuitId]);if(context!==sharedContext){allowShared=false;sharedContext=context}const counts=new Map();for(const a of planCeilingCells()){const k=a.region?a.fixture:ceilingKind(a,draft.ceiling);if(!a.blocked&&(layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))){for(const id of assignmentIds(draft.lightAssignments[a.id]))counts.set(id,(counts.get(id)||0)+1)}}const signature=JSON.stringify([layer,allowShared,panelId,circuitId,draft.lightPanels.map(p=>[p.id,p.name,p.keys,p.height,p.side,p.orientation,p.full,draft.edges.some(e=>e.id===p.edge)]),draft.lightCircuits,[...counts]]);if(signature===lightingSignature)return;lightingSignature=signature;const host=$('#switch-list');host.replaceChildren();for(const q of draft.lightPanels.filter(p=>isACPanel(p)===(layer==='ac'))){const expanded=q.id===panelId,card=el('section','lighting-card'+(expanded?' expanded':'')),head=el('div','lighting-card-head'),select=lightButton('', 'lighting-card-select',()=>choosePanel(expanded?'':q.id));const mini=el('span','lighting-mini');for(const k of q.keys)mini.append(el('i'));const label=el('span','lighting-card-label');label.append(el('strong','',q.name),el('small','',q.keys.length+' 組開關'+(draft.edges.some(e=>e.id===q.edge)?'':' · 未安裝')));select.append(mini,label,el('span','',expanded?'⌃':'⌄'));head.append(select,lightButton('×','lighting-close',()=>deleteSwitch(q.id),'移除面板'));card.append(head);host.append(card);if(!expanded)continue;const body=el('div','lighting-card-body');card.append(body);lightField(body,'面板名稱',q.name,v=>change(()=>{draft.lightPanels.find(p=>p.id===q.id).name=v.trim()||'電燈開關'}));body.append(el('span','','開關組數'));const seg=el('div','lighting-count');for(let n=1;n<=(layer==='ac'?1:4);n++){const b=lightButton(n+' 組','',()=>resizeSwitch(q.id,n));b.setAttribute('aria-pressed',String(n===q.keys.length));seg.append(b)}body.append(seg);if(layer!=='ac'){for(const [key,label,values] of [['orientation','排列',[['vertical','直排'],['horizontal','橫排']]],['full','面板',[[true,'佔滿'],[false,'不佔滿']]]]){const r=el('div','lighting-count');for(const [v,t] of values){const b=lightButton(t,'',()=>change(()=>draft.lightPanels.find(p=>p.id===q.id)[key]=v));b.setAttribute('aria-pressed',String(q[key]===v));r.append(b)}body.append(el('span','',label),r)}}const preview=el('div','switch-preview'),keys=el('div','lighting-rockers');preview.append(keys);body.append(preview);q.keys.forEach((id,i)=>{const wrap=el('div','lighting-rocker-wrap'),b=lightButton(String(i+1),'switch-rocker',()=>chooseKey(id),'按鍵 '+(i+1));b.setAttribute('aria-pressed',String(id===circuitId));const bar=el('span');bar.style.background=circuitColors[i];b.append(bar);wrap.append(b,lightButton('×','lighting-key-close',()=>deleteSwitch(q.id,id),'移除按鍵 '+(i+1)));keys.append(wrap)});lightField(body,'安裝高度 cm',Math.round(q.height*100),v=>{if(Number.isFinite(Number(v))&&v!=='')change(()=>draft.lightPanels.find(p=>p.id===q.id).height=Math.max(.3,Math.min(2.2,Number(v)/100)))},'number');body.append(lightButton('⇄ 翻轉朝向','lighting-flip',()=>change(()=>{const p=draft.lightPanels.find(p=>p.id===q.id);p.side=-p.side})));const c=draft.lightCircuits.find(c=>c.id===circuitId);if(c){const row=el('div','switch-circuit active'),title=el('label','','按鍵 '+(q.keys.indexOf(c.id)+1)+' · '+(counts.get(c.id)||0)+' 盞燈');title.style.borderLeftColor=circuitColor(c.id);row.append(title);lightField(row,'迴路名稱',c.name,v=>change(()=>{const t=draft.lightCircuits.find(t=>t.id===c.id);if(t)t.name=v.trim()||'照明'}));row.append(el('span','','照明類型'));const types=el('div','lighting-count lighting-types');for(const [type,name] of [['normal','正常照明'],['emergency','緊急照明']]){const b=lightButton(name,'',()=>change(()=>{const t=draft.lightCircuits.find(t=>t.id===c.id);if(t)t.type=type}));b.setAttribute('aria-pressed',String(circuitType(c)===type));types.append(b)}if(layer==='ac'){types.remove();row.lastChild.remove();lightField(row,'紙條顏色',c.paperColor||'#ffffff',v=>change(()=>draft.lightCircuits.find(t=>t.id===c.id).paperColor=v),'color')}else row.append(types);body.append(row);const label=el('label','lighting-share'),check=el('input');check.type='checkbox';check.checked=allowShared;check.onchange=()=>{allowShared=check.checked;draw()};label.append(check,el('span','','允許不同開關控制同一盞燈'));body.append(label,el('small','lighting-share-note','其他迴路預設鎖定；共用燈具任一迴路開啟即亮。'))}}}
$('#switch-add').onclick=()=>change(()=>{panelId=uid();circuitId=newCircuit();draft.lightPanels.push({id:panelId,name:(layer==='ac'?'冷氣 ':'開關 ')+(draft.lightPanels.length+1),edge:'',offset:0,side:1,height:1.2,keys:[circuitId]});placingSwitch=false;msg('點選牆面安裝電燈開關')});
function wallAt(x,z){return draft.edges.filter(w=>['wall','panelWall'].includes(w.type)&&hitEdge(w,x,z)).sort((a,b)=>Math.abs(a.axis==='x'?z-a.z:x-a.x)-Math.abs(b.axis==='x'?z-b.z:x-b.x))[0]}
function attachSwitch(p,w,x,z){p.edge=w.id;p.offset=Math.max(-.95,Math.min(.95,2*(w.axis==='x'?x-w.x:z-w.z)/w.length));p.side=(w.axis==='x'?z-w.z:x-w.x)<0?-1:1}
async function assignLights(d){const id=circuitId;if(!draft.lightPanels.some(p=>p.id===panelId&&p.keys.includes(id)))return;const [x,z]=d.start,[X,Z]=d.end,click=Math.hypot(X-x,Z-z)<.04;const hits=planCeilingCells().filter(a=>{const k=a.region?a.fixture:ceilingKind(a,draft.ceiling);return !a.blocked&&(layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))&&(click?a.parts.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b):a.x>=Math.min(x,X)&&a.x<=Math.max(x,X)&&a.z>=Math.min(z,Z)&&a.z<=Math.max(z,Z))});if(!hits.length)return;let result;change(()=>{result=selectLamps(draft.lightAssignments,hits.map(a=>a.id),id,allowShared)});if(result)msg((result.remove?'已解除 ':'已分配 ')+result.changed+' 盞燈具'+(result.skipped?'；略過 '+result.skipped+' 盞已鎖定燈具':''))}
function draw(){if(!draft)return;syncLightingTools();syncRegions();syncGround();syncDepartments();$("#ceiling-grid-color").value=ceilingGridColor(draft.ceilingGridColor);for(const [id,k] of [["ceiling-width","x"],["ceiling-depth","z"]]){const el=$("#"+id);if(document.activeElement!==el)el.value=Number((((draft.ceilingRegions||[]).find(r=>r.id===regionId)?.size?.[k]??draft.ceilingSize?.[k]??2/3)*100).toFixed(2));}syncMode();if(patternMode()){const p=patternPos();$("#pattern-offset").value=`X ${(p.x*100).toFixed(1)} / Z ${(p.z*100).toFixed(1)} cm`}syncFloorTools();const splitEdge=layer==="floor"?draft.edges?.find(e=>e.id===selected&&["window","panelWall","meetingGlass"].includes(e.type)):null;splitLabel.hidden=!splitEdge;if(splitEdge){const current=splitEdge.splitStart||(splitEdge.axis==="z"?"max":"min");for(const b of splitButtons){b.textContent=b.dataset.split==="center"?"置中":b.dataset.split==="min"?(splitEdge.axis==="z"?"上端":"左端"):(splitEdge.axis==="z"?"下端":"右端");b.setAttribute("aria-pressed",String(b.dataset.split===current))}}$("#seat-detail").hidden=!draft.objects.some(o=>o.id===selected&&o.type==="officeDesk");const w=cv.width,h=cv.height;const cp=carpetPosition(draft);const fb=bounds(grid(draft));Object.assign(limits,fb);
const doorTiles=doorTileRects(draft.edges||[]);
for(const [x,z,X,Z] of (drag?.initial?doorTileRects(drag.initial.edges||[]):doorTiles)){fb.minX=Math.min(fb.minX,x);fb.minZ=Math.min(fb.minZ,z);fb.maxX=Math.max(fb.maxX,X);fb.maxZ=Math.max(fb.maxZ,Z)}
scale=Math.min(w/(fb.maxX-fb.minX+1),h/(fb.maxZ-fb.minZ+1))*planView.zoom;if(layer==="map"){const keys=grid(draft),all=[...new Set(keys.flatMap(k=>[k,...neighbors(k)]))],b=bounds(all);scale=Math.min(w/(b.maxX-b.minX+.5),h/(b.maxZ-b.minZ+.5))*planView.zoom;ox=w/2+planView.x-(b.minX+b.maxX)/2*scale;oy=h/2+planView.y-(b.minZ+b.maxZ)/2*scale;ctx.fillStyle=ink("#eee9df");ctx.fillRect(0,0,w,h);for(const k of all){const r=floorRect(k),x=ox+r[0]*scale,y=oy+r[1]*scale,W=(r[2]-r[0])*scale,H=(r[3]-r[1])*scale;ctx.fillStyle=ink(keys.includes(k)?"#899aa7":"#dce5eb");ctx.fillRect(x+2,y+2,W-4,H-4);ctx.fillStyle=ink("#365e80");ctx.font="24px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(keys.includes(k)?"−":"＋",x+W/2,y+H/2)}return}ox=w/2+planView.x-(fb.minX+fb.maxX)/2*scale;oy=h/2+planView.y-(fb.minZ+fb.maxZ)/2*scale;ctx.fillStyle=ink('#eee9df');ctx.fillRect(0,0,w,h);ctx.fillStyle=ink('#c1c5c7');for(const k of grid(draft)){const r=floorRect(k);ctx.fillRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.save();ctx.beginPath();for(const k of grid(draft)){const r=floorRect(k);ctx.rect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.clip();if(layer==='carpet'){const t=c.carpetTile;for(let i=Math.floor((fb.minX-cp.x)/t);cp.x+i*t<fb.maxX;i++)for(let j=Math.floor((fb.minZ-cp.z)/t);cp.z+j*t<fb.maxZ;j++){ctx.fillStyle=(i+j)%2===0?(draft.palette?.a||'#505153'):(draft.palette?.b||'#626365');ctx.fillRect(ox+(cp.x+i*t)*scale,oy+(cp.z+j*t)*scale,t*scale+.3,t*scale+.3)}}ctx.strokeStyle=ink('#aab0b3');ctx.lineWidth=1;if(layer==='carpet'){for(let x=cp.x+Math.ceil((fb.minX-cp.x)/c.carpetTile)*c.carpetTile;x<=fb.maxX;x+=c.carpetTile){ctx.beginPath();ctx.moveTo(ox+x*scale,0);ctx.lineTo(ox+x*scale,h);ctx.stroke()}for(let z=cp.z+Math.ceil((fb.minZ-cp.z)/c.carpetTile)*c.carpetTile;z<=fb.maxZ;z+=c.carpetTile){ctx.beginPath();ctx.moveTo(0,oy+z*scale);ctx.lineTo(w,oy+z*scale);ctx.stroke()}}ctx.restore();for(const e of draft.edges||[]){const side=exteriorSide(e);if(!cutsFloor(e))continue;const neg=side==="negative";ctx.fillStyle=ink("#eee9dfaa");if(e.axis==="x"){const y=oy+e.z*scale;ctx.fillRect(ox+(e.x-e.length/2)*scale,neg?0:y,e.length*scale,neg?y:h-y)}else{const x=ox+e.x*scale;ctx.fillRect(neg?0:x,oy+(e.z-e.length/2)*scale,neg?x:w-x,e.length*scale)}}if(layer==='surface'&&!draft.groundRegions)drawDoorTileWatermark(w,h);if(layer==='surface'){if(draft.groundRegions)drawGround();else drawSurfaceLayer(w,h);}else if(layer==='floor'){
  // Read-only ground watermark, clipped to the same effective footprint as 3D.
  ctx.save();ctx.globalAlpha=wmFill();ctx.beginPath();
  for(const [x,z,X,Z] of effectiveFootprint(draft))ctx.rect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale);
  ctx.clip();
  if(Array.isArray(draft.groundRegions))drawGround();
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
}ctx.save();if(layer==='carpet'||layer==='surface'||layer==='department')ctx.globalAlpha=.3;drawVerticals();for(const s of draft.objects){ctx.save();ctx.translate(ox+s.x*scale,oy+s.z*scale);ctx.rotate(-s.rotation*Math.PI/180);ctx.scale(scale,scale);ctx.fillStyle=ink(chosen(s.id)?'#f8dc8b':'#eeeee5');ctx.strokeStyle=ink('#68776c');ctx.lineWidth=.025;if(s.type!=='officeDesk'){const [w,d]=equipmentSizes[s.type];ctx.fillRect(-w/2,-d/2,w,d);ctx.strokeRect(-w/2,-d/2,w,d);ctx.fillStyle=ink('#536579');ctx.fillRect(-w/3,d/4,w*2/3,.035);ctx.restore();continue}ctx.beginPath();const p=s.variant==='left'?[[-.6,0],[.6,0],[.6,.7],[-.23,.7],[-.23,1.55],[-.6,1.55]]:[[-.6,0],[.6,0],[.6,1.55],[.23,1.55],[.23,.7],[-.6,.7]];p.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=ink('#83965b');ctx.fillRect(-.6,0,1.2,.06);ctx.fillStyle=ink('#536579');ctx.font='0.10px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';const extra=Object.values(s.parts||{}).filter(p=>p.kind&&!p.hidden);const icons=[['top','▱'],['under','▤'],['chair','♧']].filter(([k])=>k==='top'?(!s.parts?.laptop?.hidden||extra.some(p=>p.surface!=='under')):k==='under'?(!s.parts?.cabinet?.hidden||extra.some(p=>p.surface==='under')):!s.parts?.chair?.hidden);icons.forEach(([,v],i)=>ctx.fillText(v,-.48+i*.15,.19));ctx.restore()}for(const e of draft.edges||[]){if(e.type==="pillar"){const a=(e.axis==="x"?e.length:e.width)*scale,b=(e.axis==="z"?e.length:e.width)*scale;ctx.fillStyle=e.color||draft.palette?.pillar||"#eee9df";ctx.fillRect(ox+e.x*scale-a/2,oy+e.z*scale-b/2,a,b);ctx.strokeStyle=ink(chosen(e.id)?"#d8a82e":"#666");ctx.lineWidth=2;ctx.strokeRect(ox+e.x*scale-a/2,oy+e.z*scale-b/2,a,b);if(e.id===selected)for(const [u,v] of handles(e)){ctx.fillStyle=ink("#fff");ctx.fillRect(ox+u*scale-4,oy+v*scale-4,8,8);ctx.strokeRect(ox+u*scale-4,oy+v*scale-4,8,8)}continue}ctx.strokeStyle=chosen(e.id)?ink('#d8a82e'):['window','meetingGlass'].includes(e.type)?ink('#498da9'):['door','meetingDoor'].includes(e.type)?ink('#38363c'):e.color||draft.wallColor||'#eee9df';ctx.lineWidth=chosen(e.id)?9:5;ctx.beginPath();ctx.moveTo(ox+(e.x-(e.axis==='x'?e.length/2:0))*scale,oy+(e.z-(e.axis==='z'?e.length/2:0))*scale);ctx.lineTo(ox+(e.x+(e.axis==='x'?e.length/2:0))*scale,oy+(e.z+(e.axis==='z'?e.length/2:0))*scale);ctx.stroke();if(['window','panelWall','meetingGlass'].includes(e.type)){const parts=windowParts(e.length,e.splitStart||(e.axis==='z'?'max':'min'),e.panelWidth||1);let offset=-e.length/2;ctx.lineWidth=1;ctx.strokeStyle=ink('#315f73');for(const part of parts.slice(0,-1)){offset+=part;const px=ox+(e.x+(e.axis==='x'?offset:0))*scale,pz=oy+(e.z+(e.axis==='z'?offset:0))*scale;ctx.beginPath();ctx.moveTo(px-(e.axis==='z'?5:0),pz-(e.axis==='x'?5:0));ctx.lineTo(px+(e.axis==='z'?5:0),pz+(e.axis==='x'?5:0));ctx.stroke()}}if(e.type==='meetingDoor'){const p=meetingDoorPose(e);ctx.save();ctx.translate(ox+e.x*scale,oy+e.z*scale);if(e.axis==='z')ctx.rotate(-Math.PI/2);ctx.fillStyle=ink('#f5f5f3');for(const side of [-1,1])ctx.fillRect((side<0?-e.length/2:e.length/2-p.frame)*scale,-.06*scale,p.frame*scale,.12*scale);const r=p.radius*scale,x=p.hingeX*scale,z=p.face*(.06-.0225-p.inset)*scale,start=p.side===1?Math.PI:0,end=p.normal*Math.PI/2;ctx.strokeStyle=ink('#6d7583');ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x,z+p.normal*r);ctx.stroke();ctx.beginPath();ctx.arc(x,z,r,start,end,p.side*p.normal>0);ctx.stroke();if(e.reader!=='none'){ctx.fillStyle=ink('#263b4a');ctx.fillRect(p.readerSide*(e.length/2+.12)*scale-4,p.face*7-3,8,6)}ctx.restore()}if(e.type==='door'){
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
}if(isDirectional(e)){const sign=exteriorSide(e)==='positive'?-1:1,dx=e.axis==='z'?sign:0,dy=e.axis==='x'?sign:0,x=ox+e.x*scale,y=oy+e.z*scale;ctx.strokeStyle=ink('#2784d8');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+dx*7,y+dy*7);ctx.lineTo(x+dx*22,y+dy*22);ctx.lineTo(x+dx*15-dy*5,y+dy*15+dx*5);ctx.moveTo(x+dx*22,y+dy*22);ctx.lineTo(x+dx*15+dy*5,y+dy*15-dx*5);ctx.stroke()}if(['window','panelWall','meetingGlass'].includes(e.type)&&e.id===selected&&e.splitStart!=='center'){const [u,v]=ends(e)[(e.splitStart||(e.axis==='z'?'max':'min'))==='max'?1:0];ctx.fillStyle=ink('#2784d8');ctx.fillRect(ox+u*scale-4,oy+v*scale-15,8,8)}if(e.id===selected){for(const [x,z] of ends(e)){ctx.beginPath();ctx.arc(ox+x*scale,oy+z*scale,6,0,Math.PI*2);ctx.fillStyle=joinedEnds(e,draft.edges).some(p=>Math.hypot(p[0]-x,p[1]-z)<.001)?'#48b981':'#fff';ctx.fill();ctx.stroke()}}}ctx.restore();if(layer==='ceiling'||(layer==='lighting'||layer==='ac')){ctx.fillStyle=planWatermark(1-Number($('#watermark').value)/100,nightPlan());ctx.fillRect(0,0,w,h);for(const a of planCeilingCells()){const x=ox+a.x*scale,y=oy+a.z*scale,tw=scale*a.w,th=scale*a.h,t=Math.min(tw,th),k=a.region? (a.blocked?"tile":a.fixture):ceilingKind(a,draft.ceiling);ctx.strokeStyle=planCeilingGrid(draft.ceilingGridColor,nightPlan());ctx.lineWidth=1;for(const [l,t,r,d] of a.parts){ctx.strokeRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);}if(a.blocked)continue;if(k!=='tile'){const ids=assignmentIds(draft.lightAssignments[a.id]),own=ids.includes(circuitId),locked=ids.length&&!own;ctx.save();if((layer==='lighting'||layer==='ac')){ctx.globalAlpha=locked?(allowShared?.48:.22):1;if((layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))&&ids.length){ctx.fillStyle=circuitColor(own?circuitId:ids[0]);ctx.fillRect(x-tw*.48,y-th*.48,tw*.96,th*.96)}}ctx.fillStyle=ink(k==='lamp'?'#fff4bf':'#b3bdc4');ctx.fillRect(x-tw*.36,y-th*.36,tw*.72,th*.72);ctx.fillStyle=k==='lamp'?(nightPlan()?'#705b28':'#80651f'):ink('#52616c');ctx.font=`${t*.65}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(k==='fan'?'◉':k==='vent'?'▤':k==='roundVent'?'◎':k==='smoke'?'•':k==='emergency'?'○':'▣',x,y);ctx.restore();if((layer==='lighting'||layer==='ac')&&(layer==='ac'?k==='roundVent':['lamp','emergency'].includes(k))){ctx.save();if(locked&&!allowShared){ctx.strokeStyle='#aab8c4';ctx.fillStyle='#aab8c4';ctx.lineWidth=1;const r=Math.max(2,t*.10);ctx.strokeRect(x-r*.65,y-r*1.3,r*1.3,r*1.4);ctx.fillRect(x-r,y-r*.2,r*2,r*1.5)}if(ids.length>1){ctx.fillStyle='#263b4b';ctx.beginPath();ctx.arc(x+t*.32,y-t*.32,Math.max(5,t*.15),0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font=`${Math.max(8,t*.23)}px sans-serif`;ctx.fillText(String(ids.length),x+t*.32,y-t*.32)}ctx.restore()}}}
// Draw exact physical footprints above the watermark and clipped grid.
ctx.save();ctx.fillStyle='rgba(190,65,65,.38)';ctx.strokeStyle='rgba(220,100,100,.85)';ctx.lineWidth=1;
for(const [l,t,r,d] of ceilingObstacleRects(draft.edges)){ctx.fillRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);ctx.strokeRect(ox+l*scale,oy+t*scale,(r-l)*scale,(d-t)*scale);}ctx.restore();
}const sideEdge=draft.edges?.find(e=>e.id===selected&&e.type!=="pillar");$("#boundary-side-label").hidden=!sideEdge;$("#window-floor-label").hidden=sideEdge?.type!=="window";if(sideEdge?.type==="window")$("#window-floor").value=sideEdge.keepFloor?"keep":"none";$("#flip-boundary").hidden=!isDirectional(sideEdge);
$("#door-tile-depth-label").hidden=sideEdge?.type!=="door";
if(sideEdge?.type==="door") $("#door-tile-depth").value=doorTileDepth(sideEdge);if(sideEdge){$("#boundary-side").value=exteriorSide(sideEdge);$("#boundary-side").options[0].disabled=isDirectional(sideEdge)}const me=sideEdge;$('#meeting-options').hidden=me?.type!=='meetingDoor';$('#meeting-fans-label').hidden=me?.type!=='meetingGlass';$('#panel-width-label').hidden=!['window','panelWall','meetingGlass'].includes(me?.type);if(me?.type==='meetingDoor'){$('#meeting-number').value=me.number||'';$('#meeting-leafInset').value=Math.round(meetingDoorPose(me).inset*100);$('#meeting-frameWidth').value=Math.round(meetingFrameWidth(me)*100);$('#meeting-frameWidth').max=Math.max(1,Math.floor(Math.min(.5,(me.length-.24)/2)*100));for(const [k,v] of Object.entries({hinge:'left',swing:'in',reader:'right',roomFace:'normal'}))$('#meeting-'+k).value=me[k]||v}if(me?.type==='meetingGlass')$('#meeting-fans').value=me.fans??1;if(['window','panelWall','meetingGlass'].includes(me?.type))$('#panel-width').value=Math.round((me.panelWidth||1)*100);const pillar=draft.edges?.find(e=>e.id===selected&&e.type==='pillar');$('#pillar-size').hidden=!pillar;if(pillar){$('#pillar-length').value=Math.round(pillar.length*100);$('#pillar-width').value=Math.round(pillar.width*100)}$('#wall-color').value=draft.wallColor||'#eee9df';for(const [id,[k,v]] of Object.entries(paletteFields))$('#'+id).value=draft.palette?.[k]||v;$('#sky').value=draft.sky||'day';$('#scenery').value=normalizeScenery(draft.scenery);if(drag?.box){ctx.strokeStyle=ink('#548fcb');ctx.fillStyle=ink('#548fcb22');const a=drag.box;ctx.fillRect(ox+a[0]*scale,oy+a[1]*scale,(a[2]-a[0])*scale,(a[3]-a[1])*scale);ctx.strokeRect(ox+a[0]*scale,oy+a[1]*scale,(a[2]-a[0])*scale,(a[3]-a[1])*scale)}$('#count').textContent=`${draft.objects.length} 件`;$('#paste').disabled=!clipboard;$('#duplicate').disabled=![...draft.objects,...draft.edges].some(o=>chosen(o.id));if(layer==='floor'||(layer==='lighting'||layer==='ac'))for(const p of draft.lightPanels){const e=draft.edges.find(e=>e.id===p.edge);if(!e)continue;const q=panelPosition(p,e);ctx.fillStyle=p.id===panelId?'#009cff':'#f5e4b0';ctx.fillRect(ox+q.x*scale-5,oy+q.z*scale-5,10,10);ctx.strokeRect(ox+q.x*scale-5,oy+q.z*scale-5,10,10);if((layer==='lighting'||layer==='ac')&&p.id===panelId){const x=ox+q.x*scale,y=oy+q.z*scale,dx=e.axis==='z'?p.side:0,dy=e.axis==='x'?p.side:0;ctx.strokeStyle='#009cff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+dx*8,y+dy*8);ctx.lineTo(x+dx*27,y+dy*27);ctx.lineTo(x+dx*19-dy*5,y+dy*19+dx*5);ctx.moveTo(x+dx*27,y+dy*27);ctx.lineTo(x+dx*19+dy*5,y+dy*19-dx*5);ctx.stroke()}}drawPaste();drawAlignment();if(layer==="department")drawDepartments();if(regionDrag){const [x,z]=regionDrag.start,[X,Z]=regionDrag.end;ctx.strokeStyle="#e6a023";ctx.strokeRect(ox+x*scale,oy+z*scale,(X-x)*scale,(Z-z)*scale)}}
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
  const preview=surfaceDrag;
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
  if(tileShift){const p=patternPos(),step=surfaceSize*scale;ctx.save();ctx.beginPath();for(const k of grid(draft)){const r=floorRect(k);ctx.rect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}ctx.clip();ctx.strokeStyle=ink('#267caa');ctx.lineWidth=1;ctx.beginPath();for(let x=((ox+p.x*scale)%step+step)%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=((oy+p.z*scale)%step+step)%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();ctx.restore();return}
  if($("#surface-shape").value.startsWith("quarter")){
    ctx.strokeStyle=ink("#405c6833");ctx.lineWidth=.6;ctx.beginPath();
    for(let i=firstX;i<=lastX;i++){const x=originX+(i+.5)*size;ctx.moveTo(x,0);ctx.lineTo(x,h)}
    for(let j=firstZ;j<=lastZ;j++){const z=originZ+(j+.5)*size;ctx.moveTo(0,z);ctx.lineTo(w,z)}
    ctx.stroke();
  }
  ctx.strokeStyle=ink("#405c6855");ctx.lineWidth=.65;ctx.beginPath();
  for(let i=firstX;i<=lastX+1;i++){const x=originX+i*size;ctx.moveTo(x,0);ctx.lineTo(x,h)}
  for(let j=firstZ;j<=lastZ+1;j++){const z=originZ+j*size;ctx.moveTo(0,z);ctx.lineTo(w,z)}
  ctx.stroke();
  if(preview){
    const x=Math.min(preview.from[0],preview.to[0]),z=Math.min(preview.from[1],preview.to[1]);
    const X=Math.max(preview.from[0],preview.to[0]),Z=Math.max(preview.from[1],preview.to[1]);
    ctx.strokeStyle=ink("#257c60");ctx.lineWidth=2;
    const step=size/preview.subdivisions;
    ctx.strokeRect(originX+x*step,originZ+z*step,(X-x+1)*step,(Z-z+1)*step);
  }
}
function setVerticalTool(type){
  verticalTool=type;
  for(const [id,value] of [['add-elevator','elevator'],['add-stairs','stairs']])
    $('#'+id).setAttribute('aria-pressed',String(value===type));
}
function syncFloorTools(){
  const floor=$('#editor-floor'),count=draft.otherFloors.length+1;
  const first=draft.buildingSettings?.first??1;
  const indices0=[draft.level,...draft.otherFloors.map(f=>f.level)].sort((a,b)=>a-b);floor.replaceChildren(...indices0.map(i=>new Option(`${i+first}F`,i)));
  $('#building-first').value=first;$('#building-total').value=draft.buildingSettings?.total??count;
  floor.value=draft.level;
  $('#add-floor').disabled=false;
  $('#remove-floor').hidden=!floorSelected;$('#remove-floor').disabled=count===1||draft.level!==indices0.at(-1);
  const nav=$('#editor-floor-buttons');nav.replaceChildren();const indices=[...indices0];if(floorReverse)indices.reverse();for(const i of indices){const b=document.createElement('button');b.textContent=`${i+first}F`;b.setAttribute('aria-pressed',String(floorSelected&&i===draft.level));b.onclick=()=>{if(i===draft.level&&floorSelected)return;floorSelected=true;floor.value=i;floor.onchange()};nav.append(b)}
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
$('#building-first').onchange=$('#building-total').onchange=()=>{try{const value=buildingSettings({first:Number($('#building-first').value),total:Number($('#building-total').value)},Math.max(draft.level,...draft.otherFloors.map(f=>f.level))+1);change(()=>{draft.buildingSettings=value;});msg('樓層編號已更新，請套用配置儲存');}catch(e){msg(e.message);}};
$('#editor-floor').onchange=()=>{
  const layout=packFloors(draft);
  switchDraftFloor(layout,Number($('#editor-floor').value));
  draw();
};
async function editFloorDialog(initial=false){
 const layout=initial?copy(current):packFloors(draft),floors=floorsOf(layout),first=layout.buildingSettings?.first??1,targets=newFloorTargets(layout);
 const d=document.createElement('dialog');d.className='department-picker floor-copy-dialog';
 const groups=[['areas','自訂區域','region'],['ceiling','天花板配置','ceiling'],['ground','地面配置','ground'],['plan','平面配置','floor'],['floor','樓地板','map']];
 d.innerHTML=`<h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 21V8l8-4v17m0-12h7v12M1 21h22M6 11v2m0 3v2m8-5v2"/></svg><span>編輯樓層</span><button type="button" class="floor-picker-close" aria-label="關閉" data-cancel>×</button></h3><form><div class="floor-copy-flow"><section><label><input type="checkbox" name="use" checked>使用現有樓層</label><div class="copy-source"></div></section><span class="copy-arrow">→</span><section><div class="copy-mode"><button type="button" data-mode="new">新增</button><button type="button" data-mode="overwrite">覆寫</button></div><div class="copy-target"></div></section></div><h4>複製內容 <span class="copy-summary"></span></h4><div class="floor-copy-parts">${groups.map(([k,v,ic])=>`<label><span class="copy-icon" data-icon="${ic}"></span><span>${v}</span><input type="checkbox" name="${k}" checked></label>`).join('')}</div><div class="copy-all"><button type="button" data-all="1">全部開啟</button><button type="button" data-all="0">全部關閉</button></div><p role="status"></p><footer><button type="button" data-cancel>取消</button><button type="submit">建立樓層</button></footer></form>`;
 for(const [k,v,ic] of groups){const key=ic==='ground'?'surface':ic==='region'?'department':ic;const svg=document.querySelector(`#edit-layer [data-layer="${key}"] svg`);if(svg)d.querySelector(`[data-icon="${ic}"]`).append(svg.cloneNode(true));} const form=d.querySelector('form'),e=form.elements;let mode='new',source=initial?(floors.find(f=>f.level===activeFloor)?.level??floors[0]?.level):draft.level,target=targets[0];
 const card=(n,active,disabled,caption,fn)=>{const b=document.createElement('button');b.type='button';b.disabled=disabled;b.setAttribute('aria-pressed',String(active));b.textContent=n+'F';if(caption){const t=document.createElement('small');t.textContent=caption;b.append(t)}b.onclick=fn;return b};
 function render(){const allowed=mode==='new'?targets:floors.map(f=>f.level+first).filter(n=>!e.use.checked||n!==source+first);if(!allowed.includes(target))target=allowed[0];d.querySelector('.copy-source').replaceChildren(...floors.map(f=>card(f.level+first,source===f.level,!e.use.checked,'',()=>{source=f.level;render()})));const total=Math.min(30,(layout.buildingSettings?.total??floors.length)+1);d.querySelector('.copy-target').replaceChildren(...Array.from({length:total},(_,i)=>total-i).map(n=>card(n,target===n,!allowed.includes(n),target===n?'已選取':floors.some(f=>f.level+first===n)?'已配置':'未配置',()=>{target=n;render()})));for(const b of d.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));for(const [k] of groups)e[k].disabled=!e.use.checked;for(const b of d.querySelectorAll('[data-all]'))b.disabled=!e.use.checked;d.querySelector('.copy-summary').textContent=`${e.use.checked?source+first+'F':'空白'} → ${target??'—'}F`;const submit=d.querySelector('[type=submit]');submit.disabled=target===undefined;submit.textContent=(mode==='new'?'建立 ':'覆寫 ')+(target??'')+'F';}
 e.use.onchange=render;for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;render()};for(const b of d.querySelectorAll('[data-all]'))b.onclick=()=>{for(const [k] of groups)e[k].checked=b.dataset.all==='1'};
 document.body.append(d);for(const b of d.querySelectorAll('[data-cancel]'))b.onclick=()=>d.close();let completed=false;const finished=new Promise(resolve=>{d.onclose=()=>{d.remove();resolve(completed)}});
 form.onsubmit=async ev=>{ev.preventDefault();try{if(mode==='overwrite'&&!await projectDialog({title:'覆寫樓層',message:`確定覆寫 ${target}F？${e.use.checked?'只取代已選板面。':'將重建為空白樓層。'}`,confirmText:'覆寫',danger:true}))return;const result=addConfiguredFloor(layout,target,e.use.checked?source:null,Object.fromEntries(groups.map(([k])=>[k,e[k].checked])),mode==='overwrite');const checked=validate(result.layout);if(initial){prepareEditor(activeFloor);change(()=>{floorSelected=true;switchDraftFloor(checked,result.level)});dlg.showModal();draw()}else change(()=>{floorSelected=true;switchDraftFloor(checked,result.level)});completed=true;d.close()}catch(err){d.querySelector('[role=status]').textContent=err.message}};render();d.showModal();d.querySelector("h3").tabIndex=-1;d.querySelector("h3").focus();return finished;
}
$('#add-floor').onclick=()=>editFloorDialog();
$('#remove-floor').onclick=async()=>{if(!await projectDialog({title:'刪除頂層',name:`${draft.level+1} 樓`,message:'此樓層的配置將被移除，可在套用前復原。',confirmText:'刪除樓層',danger:true}))return;change(()=>{
  const layout=packFloors(draft);
  if(draft.level!==Math.max(...draft.otherFloors.map(f=>f.level),draft.level)||draft.level===0)return;
  layout.upperFloors.pop();
  switchDraftFloor(layout,layout.upperFloors.at(-1)?.level??0);
});};
for(const [id,type] of [['add-elevator','elevator'],['add-stairs','stairs']])
  $('#'+id).onclick=()=>{setTool('none');setVerticalTool(verticalTool===type?'':type);msg('');draw()};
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
    ctx.fillStyle=ink(v===proposal&&!verticalDrag.valid?'#e8b9aa':v.type==='stairs'?'#c8dfda':'#caddec');
    ctx.fillRect(p,q,w,h);
    ctx.strokeStyle=ink(active?'#217557':'#3b6372');ctx.lineWidth=active?2:1;
    ctx.strokeRect(p,q,w,h);
    if(v.type==='stairs'){
      ctx.beginPath();
      for(let row=1;row<7;row++){ctx.moveTo(p+4,q+h*row/7);ctx.lineTo(p+w-4,q+h*row/7)}
      ctx.stroke();
    } else {
      ctx.beginPath();ctx.moveTo(p+w*.5,q+h*.63);ctx.lineTo(p+w*.5,q+h*.20);ctx.stroke();
    }
    ctx.fillStyle=ink('#234c52');ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(verticalTypes[v.type],p+w/2,q+h/2);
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
$('#meeting-leafInset').onchange=()=>{const e=edgeSelected(),v=$('#meeting-leafInset').valueAsNumber;if(e?.type==='meetingDoor'&&Number.isFinite(v))change(()=>{e.leafInset=Math.max(0,Math.min(.12,v/100))})};$('#meeting-frameWidth').onchange=()=>{const e=edgeSelected(),input=$('#meeting-frameWidth');if(e?.type!=='meetingDoor')return;const v=input.valueAsNumber;if(Number.isFinite(v))change(()=>{e.frameWidth=meetingFrameWidth({...e,frameWidth:v/100})});input.value=Math.round(meetingFrameWidth(e)*100)};for(const k of ['hinge','swing','reader','fans','roomFace','number'])$('#meeting-'+k).onchange=()=>{const e=edgeSelected();if(e)change(()=>{e[k]=k==='fans'?Number($('#meeting-'+k).value):$('#meeting-'+k).value})};$('#panel-width').oninput=()=>{const e=edgeSelected(),input=$('#panel-width'),v=input.valueAsNumber;if(!e||!['window','panelWall','meetingGlass'].includes(e.type)||!Number.isFinite(v)||v<10||v>500)return;if(e.panelWidth===v/100)return;const focused=document.activeElement===input;change(()=>{e.panelWidth=v/100});if(focused)input.value=String(v)};$('#panel-width').onchange=()=>{const e=edgeSelected();if(e)$('#panel-width').value=Math.round((e.panelWidth||1)*100)};function checkpoint(){undo.push(copy(draft));redo=[];if(undo.length>100)undo.shift()}function change(fn){checkpoint();fn();draw()}async function open(){const pick=document.createElement("dialog");pick.className="department-picker";const title=document.createElement("h3");title.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V8l8-4v17m0-12h7v12M1 21h22M6 11v2m0 3v2m8-5v2"/></svg><span>選擇樓層</span><button type="button" class="floor-picker-close" aria-label="關閉">×</button>';pick.append(title);const row=document.createElement("div");row.className="floor-picker-grid";pick.append(row);document.body.append(pick);const level=await new Promise(resolve=>{for(const f of floorsOf(current)){const b=document.createElement("button");b.textContent=`${f.level+(current.buildingSettings?.first??1)}F`;b.onclick=()=>{resolve(f.level);pick.close()};row.append(b)}const add=document.createElement("button");add.className="floor-picker-add";add.innerHTML="<strong>＋</strong><span>編輯樓層</span>";add.onclick=()=>{resolve("new");pick.close()};row.append(add);const cancel=document.createElement("button");cancel.textContent="取消";cancel.onclick=()=>{resolve(null);pick.close()};const footer=document.createElement("footer");footer.append(cancel);pick.append(footer);title.querySelector("button").onclick=cancel.onclick;title.tabIndex=-1;title.setAttribute("autofocus","");pick.oncancel=()=>resolve(null);pick.showModal();title.focus({preventScroll:true})});pick.remove();if(level===null)return;if(level==="new"){if(!await editFloorDialog(true))return open();return}prepareEditor(level);dlg.showModal();draw()}function prepareEditor(level){floorSelected=true;draft=editFloor(copy(current),level);draft.edges??=[];draft.edges.forEach(e=>e.id??=uid());selected=null;multi.clear();undo=[];redo=[];setVerticalTool('');document.querySelector('[data-layer="floor"]').click();setTool("none");}$('#layout-open').onclick=open;async function closeEditor(){if(!undo.length&&draft.name===current.name&&draft.id===current.id){dlg.close();return}const answer=await projectDialog({title:'離開配置器',name:draft.name,message:'目前有尚未套用的修改，是否先儲存？',confirmText:'儲存並離開',discard:true});if(answer==='discard')dlg.close();else if(answer===true)await commit(false)}$('#cancel-layout').onclick=closeEditor;dlg.addEventListener('cancel',e=>{e.preventDefault();closeEditor()});$('#undo').onclick=()=>{if(undo.length){redo.push(copy(draft));draft=undo.pop();draw()}};$('#redo').onclick=()=>{if(redo.length){undo.push(copy(draft));draft=redo.pop();draw()}};
function add(variant,source,type=source?.type||'officeDesk'){for(let z=limits.minZ;z<limits.maxZ;z+=.1)for(let x=limits.minX+.6;x<limits.maxX;x+=.1){const s={id:uid(),type,variant,x:Math.round(x*100)/100,z:Math.round(z*100)/100,rotation:source?.rotation||0,...(type==="officeDesk"&&source?{parts:copy(source.parts),wiring:copy(source.wiring),extendedDivider:source.extendedDivider===true,outletTypes:copy(source.outletTypes)}:{})};if(valid(s,draft.objects)&&!overlapsVertical(s,draft.verticals)&&rects(s).every(r=>covers(grid(draft),r))){change(()=>{draft.objects.push(s);selected=s.id});return}}msg('沒有足夠空間')}
for(const type of ['copier','shredder','paperCarton'])$('#add-'+type).onclick=()=>add(undefined,undefined,type);$('#add-left').onclick=()=>add('left');$('#add-right').onclick=()=>add('right');function edit(fn){const s=draft.objects.find(s=>s.id===selected);if(!s)return;const n=fn({...s});if(!valid(n,draft.objects)||overlapsVertical(n,draft.verticals)||!rects(n).every(r=>covers(grid(draft),r))){msg('位置重疊或超出範圍');return}change(()=>Object.assign(s,n))}const edgeSelected=()=>draft.edges?.find(e=>e.id===selected);
$("#door-tile-depth").onchange=()=>{
  const edge=edgeSelected(), value=$("#door-tile-depth").valueAsNumber;
  if(edge?.type==="door"&&Number.isFinite(value)) change(()=>{edge.tileDepth=doorTileDepth({tileDepth:value})});
  else draw();
};$("#window-floor").onchange=()=>{const e=edgeSelected();if(e?.type==="window")change(()=>{e.keepFloor=$("#window-floor").value==="keep"})};$("#boundary-side").onchange=()=>{const e=edgeSelected();if(e)change(()=>{e.floorSide=$("#boundary-side").value})};for(const field of ["length","width"])$("#pillar-"+field).onchange=()=>{const e=edgeSelected();if(e?.type==="pillar")edgeEdit({...e,[field]:Math.max(.2,Math.min(5,Number($("#pillar-"+field).value)/100||.8))})};function edgeEdit(n){if(overlap(n,draft.edges)){msg('邊界重疊');return}change(()=>Object.assign(edgeSelected(),n))}$('#rotate').onclick=()=>{const e=edgeSelected();if(e)edgeEdit(snapEdge(rotateBoundary(e),draft.edges));else edit(s=>({...s,rotation:(s.rotation+90)%360}))};$('#mirror').onclick=()=>{const e=edgeSelected();if(e){if(e.type!=='pillar')edgeEdit(flipBoundary(e));return}edit(s=>s.type!=='officeDesk'?s:({...s,variant:s.variant==='left'?'right':'left'}))};$('#flip-boundary').onclick=()=>{const e=edgeSelected();if(isDirectional(e))edgeEdit(flipBoundary(e))};
function copySelection(){const objects=draft.objects.filter(o=>chosen(o.id)),edges=draft.edges.filter(o=>chosen(o.id));const all=[...objects,...edges];if(!all.length)return;clipboard=copy({objects,edges,x:all.reduce((n,o)=>n+o.x,0)/all.length,z:all.reduce((n,o)=>n+o.z,0)/all.length});pastePreview=null;alignment=null;draw();msg(`已複製 ${all.length} 個物件`)}
function pasteAt(x,z){const shift=o=>({...copy(o),id:uid(),x:o.x+x-clipboard.x,z:o.z+z-clipboard.z});const objects=clipboard.objects.map(shift),edges=clipboard.edges.map(shift);const all=[...draft.objects,...objects],walls=[...draft.edges,...edges];const fits=objects.every(o=>valid(o,all)&&!overlapsVertical(o,draft.verticals)&&rects(o).every(r=>covers(grid(draft),r)))&&edges.every(o=>!overlap(o,walls)&& (o.type==='pillar'?covers(grid(draft),[o.x-(o.axis==='x'?o.length:o.width)/2,o.z-(o.axis==='z'?o.length:o.width)/2,o.x+(o.axis==='x'?o.length:o.width)/2,o.z+(o.axis==='z'?o.length:o.width)/2]):ends(o).every(([x,z])=>grid(draft).some(k=>{const r=floorRect(k);return x>=r[0]-.001&&x<=r[2]+.001&&z>=r[1]-.001&&z<=r[3]+.001}))));return {objects,edges,fits}}
function startPaste(){if(!clipboard||layer!=='floor')return;setTool('none');setVerticalTool('');selected=null;multi.clear();pastePreview={x:clipboard.x,z:clipboard.z};draw();msg('移動滑鼠後點擊貼上，Esc 取消')}
function finishPaste(){const p=pasteAt(pastePreview.x,pastePreview.z);if(!p.fits){msg('位置重疊或超出範圍');return}pastePreview=null;alignment=null;change(()=>{draft.objects.push(...p.objects);draft.edges.push(...p.edges);selected=null;multi=new Set([...p.objects,...p.edges].map(o=>o.id))});msg('已貼上，可再次貼上')}
function drawPaste(){if(!pastePreview)return;const p=pasteAt(pastePreview.x,pastePreview.z);ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=ink(p.fits?'#e8f4ff':'#f18b80');ctx.strokeStyle=ink(p.fits?'#1685d9':'#c0392b');ctx.lineWidth=2;for(const o of p.objects)for(const r of rects(o)){ctx.fillRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale);ctx.strokeRect(ox+r[0]*scale,oy+r[1]*scale,(r[2]-r[0])*scale,(r[3]-r[1])*scale)}for(const o of p.edges){if(o.type==='pillar'){const w=(o.axis==='x'?o.length:o.width)*scale,h=(o.axis==='z'?o.length:o.width)*scale;ctx.fillRect(ox+o.x*scale-w/2,oy+o.z*scale-h/2,w,h)}else{const [a,b]=ends(o);ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ox+a[0]*scale,oy+a[1]*scale);ctx.lineTo(ox+b[0]*scale,oy+b[1]*scale);ctx.stroke()}}ctx.restore()}
$('#duplicate').onclick=copySelection;$('#paste').onclick=startPaste;
dlg.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable=true]')||layer!=='floor')return;const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&['c','v'].includes(k)){e.preventDefault();e.stopImmediatePropagation();if(k==='c')copySelection();else startPaste()}},true);
dlg.addEventListener('keydown',e=>{if(!pastePreview||e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();pastePreview=null;alignment=null;draw();msg('已取消貼上')}else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();finishPaste()}else if(directions[e.key]){e.preventDefault();e.stopImmediatePropagation();const [x,z]=directions[e.key],step=e.shiftKey?.1:e.ctrlKey?.001:.01;alignment=null;pastePreview.x+=x*step;pastePreview.z+=z*step;draw()}},true);
dlg.addEventListener('close',()=>{pastePreview=null;alignment=null;clipboard=null});
$('#delete-desk').onclick=async()=>{const affected=(draft.lightPanels||[]).filter(p=>draft.edges.some(e=>e.id===p.edge&&chosen(e.id)));if(affected.length&&!await projectDialog({title:'刪除牆壁',message:'以下開關將轉為未安裝，照明迴路與燈具關聯會保留。\n'+affected.map(p=>p.name+'（'+p.keys.length+' 組迴路）').join('\n'),confirmText:'確認刪除',danger:true}))return;change(()=>{draft.objects=draft.objects.filter(s=>!chosen(s.id));draft.edges=(draft.edges||[]).filter(e=>!chosen(e.id));if(selected!=="all")draft.verticals=draft.verticals.filter(v=>!chosen(v.id));selected=null;multi.clear()})};$('#restore').onclick=async()=>{if(!await projectDialog({title:'恢復基本桌椅',message:'將取代目前樓層的家具配置，可在套用前復原。',confirmText:'恢復'}))return;change(()=>{const [a,b,A,B]=floorRect(grid(draft)[0]);const o={...basicProject(uid()).objects[0],x:(a+A)/2,z:(b+B)/2-.8};if(overlapsVertical(o,draft.verticals))return;draft.objects=[o];selected=null});};$('#empty').onclick=async()=>{if(await projectDialog({title:'清空家具',message:'將移除目前樓層的所有家具，可在套用前復原。',confirmText:'清空',danger:true}))change(()=>{draft.objects=[];selected=null});};
function handles(e){const a=(e.axis==="x"?e.length:e.width)/2,b=(e.axis==="z"?e.length:e.width)/2;return [-1,0,1].flatMap(i=>[-1,0,1].filter(j=>i||j).map(j=>[e.x+i*a,e.z+j*b,i,j]))}$("#seat-detail").onclick=()=>{const s=draft.objects.find(o=>o.id===selected&&o.type==="officeDesk");if(!s){msg("請先選取座位");return}openSeat(s,(parts,wiring,extendedDivider,outletTypes)=>change(()=>{s.parts=parts;s.wiring=wiring;s.extendedDivider=extendedDivider;s.outletTypes=outletTypes}))};$("#select-all").onclick=()=>{multi.clear();selected="all";draw()};dlg.addEventListener("keydown",e=>{if(e.key==="Escape"&&(selected||multi.size)){e.preventDefault();selected=null;multi.clear();draw();return}if(layer==="floor"&&e.ctrlKey&&e.key.toLowerCase()==="a"&&!e.target.closest("input,textarea")){e.preventDefault();multi.clear();selected="all";draw()}});function pos(e){const r=cv.getBoundingClientRect();return [( (e.clientX-r.left)*cv.width/r.width-ox)/scale,((e.clientY-r.top)*cv.height/r.height-oy)/scale]}cv.onpointerdown=e=>{
  if(e.button===0)cv.focus({preventScroll:true});
  if(e.button===1||(panning&&e.button===0)){
    e.preventDefault();panDrag={id:e.pointerId,last:planPixel(e)};
    cv.setPointerCapture(e.pointerId);return;
  }
  if(e.button!==0)return;
  if(pastePreview){const [x,z]=pos(e);pastePreview=alignPaste(x,z,e.altKey);finishPaste();return}
  if((layer==='lighting'||layer==='ac')){const [x,z]=pos(e),active=draft.lightPanels.find(p=>p.id===panelId);const p=draft.lightPanels.find(p=>{if(isACPanel(p)!==(layer==='ac'))return false;const w=draft.edges.find(w=>w.id===p.edge);if(!w)return false;const q=panelPosition(p,w);return Math.hypot(q.x-x,q.z-z)<12/scale});if(p){panelId=p.id;if(!p.keys.includes(circuitId))circuitId=keyMemory.get(p.id)||p.keys[0];panelDrag={id:e.pointerId,initial:copy(draft),start:[x,z]};cv.setPointerCapture(e.pointerId);draw();return}if(active&&!draft.edges.some(w=>w.id===active.edge)){const wall=wallAt(x,z);if(wall){change(()=>attachSwitch(active,wall,x,z));return}}regionDrag={id:e.pointerId,start:[x,z],end:[x,z]};cv.setPointerCapture(e.pointerId);return}
  if(layer==='department'&&startDeptDrag(e))return;
  if(layer==="department"||(layer==="surface"&&draft.groundRegions)||(layer==="ceiling"&&$("#region-action").value!=="paint")){regionDrag={id:e.pointerId,start:pos(e),end:pos(e)};cv.setPointerCapture(e.pointerId);return}if(patternMode()){patternDrag={id:e.pointerId,start:pos(e),base:patternPos(),initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}
  if(layer==="surface"){
    const shape=$("#surface-shape").value,subdivisions=shape==="quarter"?2:1;
    const cell=surfaceCell(...pos(e),subdivisions);
    if(cell.some(i=>i<0||i>=surfaceGrid*subdivisions))return;
    surfaceDrag={id:e.pointerId,from:cell,to:cell,shape,subdivisions,material:Number($("#surface-material").value)};
    cv.setPointerCapture(e.pointerId);draw();return;
  }
  if(layer==="map"){const [x,z]=pos(e),keys=grid(draft),all=[...new Set(keys.flatMap(k=>[k,...neighbors(k)]))],k=all.find(k=>{const r=floorRect(k);return x>=r[0]&&x<r[2]&&z>=r[1]&&z<r[3]});if(!k)return;const next=keys.includes(k)?keys.filter(v=>v!==k):[...keys,k];if(next.length>100||!connected(next)||draft.verticals.some(v=>!covers(next,verticalRect(v)))||draft.objects.some(o=>rects(o).some(r=>!covers(next,r)))){msg('不可移除占用或造成斷開的地板');return}change(()=>{draft.floorCells=next;draft.floorBounds=bounds(next)});return}const [x,z]=pos(e);if(layer==="floor"&&verticalPointer(e,x,z))return;if(layer==='ceiling'){const a=planCeilingCells().find(a=>a.parts.some(([l,t,r,d])=>x>=l&&x<r&&z>=t&&z<d));if(a&&!a.blocked)change(()=>{draft.ceiling??={};if(a.region)draft.ceilingRegions.find(r=>r.id===a.region).fixtures[a.localId]=kind;else draft.ceiling[a.id]=kind});else if(a)msg('牆壁衝突區');return}const tool=boundaryTool;draft.edges??=[];const active=edgeSelected();if(selected==="all"&&tool==="none"&&!e.ctrlKey&&!e.shiftKey){drag={all:true,x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}const handle=active?.type==="pillar"&&handles(active).find(p=>Math.hypot(p[0]-x,p[1]-z)<.14);if(handle&&tool==="none"){drag={pillar:true,s:active,handle,initial:copy(draft),base:{...active}};cv.setPointerCapture(e.pointerId);return}let endpoint=active&&active.type!=="pillar"?ends(active).findIndex(p=>Math.hypot(p[0]-x,p[1]-z)<.16):-1;const edge=endpoint>=0?active:[...draft.edges].reverse().find(a=>hitEdge(a,x,z));if(tool!=='none'){const n=snapEdge({id:uid(),x:Math.round(x*20)/20,z:Math.round(z*20)/20,axis:$('#boundary-axis').value,length:tool==='meetingDoor'?.9:tool==='pillar'?.8:tool==='window'?1:tool==='door'?4*c.carpetTile:1.6,width:tool==='meetingDoor'?.9:tool==='pillar'?.8:undefined,type:tool},draft.edges,e.altKey||!snapSwitch.checked);if(overlap(n,draft.edges)){msg('邊界重疊');return}change(()=>{draft.edges.push(n);selected=n.id});setTool('none');return}const obj=[...draft.objects].reverse().find(o=>rects(o).some(a=>x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]));const target=edge||obj;if(e.ctrlKey||e.metaKey){if(selected&&selected!=="all")multi.add(selected);if(selected==="all")multi=new Set([...draft.objects,...draft.edges].map(o=>o.id));selected=null;if(target){if(multi.has(target.id))multi.delete(target.id);else multi.add(target.id);draw();return}}if(!target){if(!e.shiftKey&&!e.ctrlKey)multi.clear();else if(selected&&selected!=="all")multi.add(selected);selected=null;drag={box:[x,z,x,z],x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);draw();return}if(multi.has(target.id)){drag={all:true,ids:new Set(multi),x,z,initial:copy(draft)};cv.setPointerCapture(e.pointerId);return}multi.clear();if(edge){selected=edge.id;drag={edge:true,s:edge,x,z,initial:copy(draft),ox:edge.x,oz:edge.z,endpoint,fixed:endpoint>=0?ends(edge)[1-endpoint]:null};cv.setPointerCapture(e.pointerId);draw();return}const s=[...draft.objects].reverse().find(s=>rects(s).some(a=>x>=a[0]&&x<=a[2]&&z>=a[1]&&z<=a[3]));selected=s?.id;if(s){drag={s,x,z,initial:copy(draft),ox:s.x,oz:s.z};cv.setPointerCapture(e.pointerId)}draw()};cv.onpointermove=e=>{if(deptDrag?.id===e.pointerId){moveDept(e);return}if(regionDrag?.id===e.pointerId){regionDrag.end=pos(e);draw();return}
  if(pastePreview&&!panDrag){const [x,z]=pos(e);pastePreview=alignPaste(x,z,e.altKey);draw();return}
 if(patternDrag?.id===e.pointerId){const [x,z]=pos(e),p=patternDrag;draft[patternKey()]={x:p.base.x+x-p.start[0],z:p.base.z+z-p.start[1]};draw();return}
  if(panDrag?.id===e.pointerId){
    const p=planPixel(e);
    planView.x+=p.x-panDrag.last.x;planView.y+=p.y-panDrag.last.y;
    panDrag.last=p;draw();return;
  }
  if(surfaceDrag?.id===e.pointerId){
    const cell=surfaceCell(...pos(e),surfaceDrag.subdivisions).map(i=>Math.max(0,Math.min(surfaceGrid*surfaceDrag.subdivisions-1,i)));
    if(cell[0]!==surfaceDrag.to[0]||cell[1]!==surfaceDrag.to[1]){surfaceDrag.to=cell;draw()}
    return;
  }
  if(verticalDrag?.id===e.pointerId){dragVertical(...pos(e));return}
  if(panelDrag){const p=draft.lightPanels.find(p=>p.id===panelId),[x,z]=pos(e);if(p&&Math.hypot(x-panelDrag.start[0],z-panelDrag.start[1])>.025){const w=wallAt(x,z);if(w){attachSwitch(p,w,x,z);draw()}}return}if(!drag)return;const [x,z]=pos(e),s=drag.s;if(drag.box){drag.box=[Math.min(x,drag.x),Math.min(z,drag.z),Math.max(x,drag.x),Math.max(z,drag.z)];draw();return}if(drag.all){let dx=x-drag.x,dz=z-drag.z;const n=copy(drag.initial);for(const o of [...n.objects,...n.edges]){if(!drag.ids||drag.ids.has(o.id)){o.x+=dx;o.z+=dz}}const moved=[...n.objects,...n.edges].filter(o=>!drag.ids||drag.ids.has(o.id)),fixed=[...n.objects,...n.edges].filter(o=>drag.ids&&!drag.ids.has(o.id));const a=alignMove(moved,fixed,e.altKey);for(const o of moved){o.x+=a.dx;o.z+=a.dz}if(n.edges.every(o=>!overlap(o,n.edges))&&n.objects.every(o=>valid(o,n.objects)&&!overlapsVertical(o,n.verticals)&&rects(o).every(r=>covers(grid(n),r)))){draft=n;draw()}else{alignment=null;draw()}return}if(drag.pillar){const b=drag.base,[,,i,j]=drag.handle;let w=b.axis==="x"?b.length:b.width,h=b.axis==="z"?b.length:b.width;const fx=b.x-i*w/2,fz=b.z-j*h/2;let nx=b.x,nz=b.z;if(i){w=Math.max(.2,Math.min(5,i*(Math.round(x*20)/20-fx)));nx=fx+i*w/2}if(j){h=Math.max(.2,Math.min(5,j*(Math.round(z*20)/20-fz)));nz=fz+j*h/2}Object.assign(s,{x:nx,z:nz,length:b.axis==="x"?w:h,width:b.axis==="x"?h:w});draw();return}if(drag.edge){let n;if(drag.fixed){const f=drag.fixed,v=s.axis==='x'?x:z,k=s.axis==='x'?0:1;const end=Math.round(v*20)/20;const len=Math.abs(end-f[k]);if(len<.1||len>20)return;n={...s,length:len,x:s.axis==='x'?(end+f[0])/2:f[0],z:s.axis==='z'?(end+f[1])/2:f[1]};if(snapSwitch.checked&&!e.altKey){let best=.28;for(const o of draft.edges)if(o.id!==s.id&&o.type!=="pillar")for(const q of ends(o)){const d=Math.hypot(q[0]-(s.axis==='x'?end:f[0]),q[1]-(s.axis==='z'?end:f[1]));if(d<best&&Math.abs(q[1-k]-f[1-k])<.001){best=d;n={...n,length:Math.abs(q[k]-f[k]),x:(q[0]+f[0])/2,z:(q[1]+f[1])/2}}}}}else {n={...s,x:drag.ox+x-drag.x,z:drag.oz+z-drag.z};const a=alignMove([n],[...draft.objects,...draft.edges].filter(o=>o.id!==s.id),e.altKey);n.x+=a.dx;n.z+=a.dz;}if(n.length>=.1&&!overlap(n,draft.edges)){Object.assign(s,n);draw()}return}const n={...s,x:drag.ox+x-drag.x,z:drag.oz+z-drag.z};const a=alignMove([n],[...draft.objects,...draft.edges].filter(o=>o.id!==s.id),e.altKey);n.x+=a.dx;n.z+=a.dz;if(valid(n,draft.objects)&&!overlapsVertical(n,draft.verticals)&&rects(n).every(r=>covers(grid(draft),r))){Object.assign(s,n);draw()}else{alignment=null;draw()}};cv.onpointerup=cv.onpointercancel=e=>{if(panelDrag){if(e.type==='pointercancel')draft=panelDrag.initial;else if(JSON.stringify(draft.lightPanels)!==JSON.stringify(panelDrag.initial.lightPanels)){undo.push(panelDrag.initial);redo=[]}panelDrag=null;draw();return}if(deptDrag?.id===e.pointerId){if(e.type==='pointercancel')draft=deptDrag.initial;else if(JSON.stringify(draft.departments)!==JSON.stringify(deptDrag.initial.departments)){undo.push(deptDrag.initial);redo=[]}deptDrag=null;draw();return}if(regionDrag?.id===e.pointerId){const d=regionDrag;regionDrag=null;if(e.type!=="pointercancel"){if(layer==="surface"){const [x,z]=d.start,[X,Z]=d.end,q=[Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z)].map(v=>Math.round(v*100)/100);if(q[2]-q[0]>.01&&q[3]-q[1]>.01)change(()=>{groundId=editGround(draft,groundId,$("#ground-action").value,q,$("#ground-material").value)});}else if(layer==="department")finishDepartment(d);else if((layer==="lighting"||layer==="ac"))assignLights(d);else finishRegion(d);}draw();return}if(patternDrag?.id===e.pointerId){if(e.type==='pointercancel')draft=patternDrag.initial;else{undo.push(patternDrag.initial);redo=[]}patternDrag=null;draw();return}if(panDrag?.id===e.pointerId){panDrag=null;return}
if(surfaceDrag?.id===e.pointerId){
  const stroke=surfaceDrag;surfaceDrag=null;
  if(e.type==="pointercancel"){draw();return}
  change(()=>{draft.floorSurface=paintSurface(draft.floorSurface,stroke.from,stroke.to,stroke.shape,stroke.material)});
  return;
}
if(verticalDrag?.id===e.pointerId){
  const {proposal,valid}=verticalDrag;
  verticalDrag=null;
  if(e.type!=='pointercancel'&&proposal&&valid){
    change(()=>{draft.verticals=[...draft.verticals.filter(v=>v.id!==proposal.id),proposal];selected=proposal.id});
    setVerticalTool('');msg('');
  }else{
    if(proposal)msg('模組需至少寬 0.8 × 深 1 公尺，且每層須有地板淨空。');
    draw();
  }
  return;
}
if(drag?.box){const [x,z,X,Z]=drag.box;for(const o of [...draft.objects,...draft.edges]){const rs=o.type==='officeDesk'||equipmentSizes[o.type]?rects(o):[[o.x-(o.axis==='x'?o.length:o.width||.12)/2,o.z-(o.axis==='z'?o.length:o.width||.12)/2,o.x+(o.axis==='x'?o.length:o.width||.12)/2,o.z+(o.axis==='z'?o.length:o.width||.12)/2]];if(rs.some(a=>a[0]<=X&&a[2]>=x&&a[1]<=Z&&a[3]>=z))multi.add(o.id)}drag=null;alignment=null;draw();return}if(drag){undo.push(drag.initial);redo=[];drag=null;alignment=null;draw()}};
async function commit(asNew){try{if(asNew||draft.id==='default')draft.id=uid();const level=draft.level;const d=validate(packFloors(draft));await save(d);current=copy(d);localStorage.setItem('office-layout',d.id);showFloor(level);dlg.close();await refresh()}catch(e){msg(e.message)}}$('#apply-layout').onclick=()=>commit(false);$('#save-as').onclick=()=>commit(true);const fileMsg=t=>$('#settings-file-msg').textContent=t;
let pendingFile=null;
$('#view-options').addEventListener('settings-open',()=>{pendingFile=null;$('#layouts').value=current.id;$('#layout-name').value=current.name;fileMsg('');});
$('#layouts').onchange=()=>{pendingFile=null;const r=records.find(r=>r.id===$('#layouts').value);$('#layout-name').value=r?.name??'';};
$('#new-layout').onclick=async()=>{const name=await projectDialog({title:'新增配置',value:'新辦公室',confirmText:'建立'});if(name){pendingFile={...basicProject(uid()),name};$('#layout-name').value=name;fileMsg('按儲存後建立並開啟新配置。');}};
$('#remove-layout').onclick=async()=>{const id=$('#layouts').value;if(id==='default'||id===current.id){fileMsg('不能刪除預設或目前使用中的配置');return}if(await projectDialog({title:'刪除配置',name:records.find(r=>r.id===id)?.name,message:'刪除後無法復原。',confirmText:'刪除存檔',danger:true})){try{await remove(id);pendingFile=null;await refresh();fileMsg('已刪除配置。')}catch(e){fileMsg(e.message)}}};
$('#view-options').saveFileSettings=async()=>{const r=pendingFile??records.find(r=>r.id===$('#layouts').value)??current;const name=$('#layout-name').value.trim()||'未命名';if(r.id===current.id&&name===current.name)return;const d=validate({...copy(r),name});await save(d);const level=r.id===current.id?activeFloor:0;current=d;localStorage.setItem('office-layout',d.id);showFloor(level);pendingFile=null;await refresh();};
$('#export-json').onclick=()=>{try{const d=validate(packFloors(draft));download(d.name+'.json',new Blob([JSON.stringify(exportProject(d),null,2)],{type:'application/json'}))}catch(e){msg(e.message)}};$('#import-json').onchange=async e=>{try{const d=validate(JSON.parse(await e.target.files[0].text()));change(()=>{draft=editFloor({...d,id:uid()},0);draft.edges??=[];draft.edges.forEach(e=>e.id??=uid());selected=null});msg('已匯入預覽，套用後才儲存')}catch(err){msg(err.message);await projectDialog({title:'匯入失敗',message:err.message,confirmText:'關閉'})}e.target.value=''};$('#export-plan').onclick=()=>cv.toBlob(b=>download('office-plan.png',b));
}
