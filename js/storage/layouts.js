import {geography} from '../environment/astronomy.js';
import {normalizeLibrary} from '../materials/material-library.js';
import {normalizeLighting} from '../layout/light-circuits.js';
import {normalizeDepartments} from "../layout/departments.js";
import {normalizeRegions} from "../layout/regions.js";
import {ceilingGridColor} from "../environment/ceiling.js?v=63.2.65";
import {buildingSettings,floorLimit,floorsOf,verticalFits,verticalLimit} from '../layout/levels.js?v=63.2.65';
import {chairSettings} from '../models/chair/index.js';
import {monitorSettings} from '../models/seat-monitor.js';
import {isMonitor} from '../layout/seat-wiring.js';
import {normalizeScenery} from "../environment/scenery.js";
import {surfaceEntries} from "../layout/floor-surface.js";
import {doorTileDepth} from "../layout/door-tiles.js";
import {normalizeWiring} from "../layout/seat-wiring.js";
import {accessoryTypes} from "../models/seat-accessories.js";
import {grid,bounds,connected,covers} from "../layout/floor-grid.js";import {limits,rects} from "../layout/geometry.js";
import {valid} from '../layout/geometry.js';
export const uid=()=>crypto.randomUUID();
export function validateParts(parts){
 if(!parts||typeof parts!=="object"||Array.isArray(parts))return undefined;
 const legacy=new Set(["laptop","cabinet","chair"]);
 return Object.fromEntries(Object.entries(parts).filter(([k,p])=>legacy.has(k)||(p&&Object.hasOwn(accessoryTypes,p.kind))).map(([k,p])=>{
 const result={...Object.fromEntries(["x","z","rotation"].map(a=>[a,Number.isFinite(p?.[a])?Math.max(-360,Math.min(360,p[a])):0])),hidden:p?.hidden===true};
 if(typeof p?.name==="string"&&p.name.trim())result.name=p.name.trim().slice(0,60);
 if(k==="laptop"){const allowed=["DC","HDMI","USB-A","USB-C","RJ45","音源"];if(p?.ports)result.ports=Object.fromEntries(["left","right"].map(side=>[side,Array.isArray(p.ports[side])?p.ports[side].filter(x=>allowed.includes(x)).slice(0,12):[]]));} if(p?.connectionMode&&["mouse","mechanical","membrane","keypad"].includes(p?.kind)){result.connectionMode=["wired","bluetooth","single","shared"].includes(p.connectionMode)?p.connectionMode:"wired";}
 if(k==="chair") Object.assign(result,chairSettings(p??{}));
 if(k==="laptop")result.lidAngle=Number.isFinite(p?.lidAngle)?Math.max(0,Math.min(150,p.lidAngle)):105;
 if(isMonitor(p?.kind)) Object.assign(result,monitorSettings(p));
 if(!legacy.has(k)){result.kind=p.kind;result.surface=p.kind.startsWith("strip")&&p.surface==="under"?"under":"top";}
 if(p?.kind?.startsWith("strip"))result.wireColor=["white","gray","black"].includes(p.wireColor)?p.wireColor:"white";
 return [k,result];
 }));
}
function validateFloor(d){if(d?.schemaVersion!==1||!Array.isArray(d.objects)||d.objects.length>200)throw Error('不支援的配置格式');const ids=new Set();const objects=d.objects.map(s=>{if(!['officeDesk','copier','shredder','paperCarton','laptop'].includes(s.type)||(s.type==='officeDesk'&&!['left','right'].includes(s.variant))||![0,90,180,270].includes(s.rotation)||!Number.isFinite(s.x)||!Number.isFinite(s.z)||typeof s.id!=='string'||ids.has(s.id))throw Error('物件資料錯誤');ids.add(s.id);const parts=validateParts(s.parts);return {id:s.id,type:s.type,variant:s.variant,x:s.x,z:s.z,rotation:s.rotation,parts,...(s.type==="officeDesk"?{extendedDivider:s.extendedDivider===true,outletTypes:Array.from({length:4},(_,i)=>["blank","power","network","phone"].includes(s.outletTypes?.[i])?s.outletTypes[i]:i===1?"power":"blank")}:{}),...(s.type==="officeDesk"&&s.wiring?{wiring:normalizeWiring(s.wiring,parts,s.outletTypes)}:{})}});const floorCells=grid(d);if(!Array.isArray(floorCells)||floorCells.length>100||floorCells.some(k=>typeof k!=="string"||!/^[-]?\d+,[-]?\d+$/.test(k))||new Set(floorCells).size!==floorCells.length||!connected(floorCells))throw Error("地板資料錯誤");Object.assign(limits,bounds(floorCells));if(objects.some(s=>!valid(s,objects)||rects(s).some(r=>!covers(floorCells,r))))throw Error('物件重疊或超出範圍');return {schemaVersion:1,id:typeof d.id==='string'?d.id:uid(),name:String(d.name||'未命名').slice(0,80),floorName:typeof d.floorName==='string'?d.floorName.trim().slice(0,80):'',objects,floorCells,...([d.spawn?.x,d.spawn?.z,d.spawn?.yaw].every(Number.isFinite)?{spawn:{x:d.spawn.x,z:d.spawn.z,yaw:d.spawn.yaw}}:{}),...normalizeLighting(d),lightsOff:!!d.lightsOff,ceilingRegions:normalizeRegions(d.ceilingRegions),groundRegions:normalizeRegions(d.groundRegions),...(d.materialLibrary?{materialLibrary:normalizeLibrary(d.materialLibrary)}:{}),departments:normalizeDepartments(d.departments),tilePosition:{x:Number.isFinite(d.tilePosition?.x)?d.tilePosition.x:0,z:Number.isFinite(d.tilePosition?.z)?d.tilePosition.z:0},ceilingGridColor:ceilingGridColor(d.ceilingGridColor),ceilingSize:{x:Number.isFinite(d.ceilingSize?.x)&&d.ceilingSize.x>=.10&&d.ceilingSize.x<=1.2?d.ceilingSize.x:2/3,z:Number.isFinite(d.ceilingSize?.z)&&d.ceilingSize.z>=.10&&d.ceilingSize.z<=1.2?d.ceilingSize.z:2/3},ceilingPosition:{x:Number.isFinite(d.ceilingPosition?.x)?d.ceilingPosition.x:-5/3,z:Number.isFinite(d.ceilingPosition?.z)?d.ceilingPosition.z:-5/3},carpetPosition: {x:Number.isFinite(d.carpetPosition?.x)?d.carpetPosition.x:-7.5,z:Number.isFinite(d.carpetPosition?.z)?d.carpetPosition.z:-4},...(d.floorSurface?{floorSurface:Object.fromEntries(surfaceEntries(d.floorSurface).map(([x,z,code])=>[`${x},${z}`,code]))}:{}),floorBounds:d.floorBounds&&Object.fromEntries(Object.entries({minX:-7.5,maxX:6,minZ:-4,maxZ:5.5}).map(([k,v])=>[k,Number.isFinite(d.floorBounds[k])?Math.max(-25,Math.min(25,k.startsWith("min")?Math.min(v,d.floorBounds[k]):Math.max(v,d.floorBounds[k]))):v])),palette:Object.fromEntries(Object.entries(d.palette||{}).filter(([k,v])=>["pillar","blind","a","b","tileA","tileB","wood"].includes(k)&&/^#[0-9a-f]{6}$/i.test(v))),wallColor:/^#[0-9a-f]{6}$/i.test(d.wallColor)?d.wallColor:"#eee9df",sky:d.sky==="night"?"night":"day",scenery:normalizeScenery(d.scenery),ceiling:Object.fromEntries(Object.entries(d.ceiling||{}).filter(([k,v])=>(k==="__empty"?v==="tile":/^-?\d+,-?\d+$/.test(k))&&["lamp","fan","vent","roundVent","smoke","emergency","tile"].includes(v))),edges:Array.isArray(d.edges)?d.edges.filter(e=>["wall","window","pillar","door","panelWall","meetingGlass","meetingDoor"].includes(e.type)&&["x","z"].includes(e.axis)&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&Number.isFinite(e.length)&&e.length>0&&e.length<=20&&(e.type!=="door"||e.length>=.1)).map(e=>({...e,panelWidth:Math.max(.1,Math.min(5,Number(e.panelWidth)||1)),fans:Math.max(0,Math.min(2,Math.round(Number(e.fans??1)||0))),splitStart:["min","max","center"].includes(e.splitStart)?e.splitStart:(e.axis==="z"?"max":"min"),...(e.type==="door"?{tileDepth:doorTileDepth(e)}:{}),keepFloor:e.type==="window"&&e.keepFloor===true,width:e.type==="pillar"?Math.max(.2,Math.min(5,Number(e.width)||.8)):undefined,id:typeof e.id==='string'?e.id:uid(),blinds:Array.isArray(e.blinds)?e.blinds.map(v=>Math.max(0,Math.min(1,Number(v)||0))):undefined})):[]}}
export function validate(d){
 const ground=validateFloor(d);ground.geography=geography(d.geography);
 if(d.upperFloors!==undefined&&(!Array.isArray(d.upperFloors)||d.upperFloors.length>=floorLimit))
   throw Error("樓層資料錯誤");
 const upperFloors=(d.upperFloors??[]).map((f,i)=>{
   if(!Number.isInteger(f?.level)||f.level<= (i?d.upperFloors[i-1].level:0)||(!d.buildingSettings&&f.level!==i+1))throw Error("樓層順序錯誤");
   const {id,name,schemaVersion,...floor}=validateFloor({...f,schemaVersion:1,id:ground.id,name:ground.name});
   return {...floor,level:f.level};
 });
 if(upperFloors.length)ground.upperFloors=upperFloors;
 if(d.buildingSettings)ground.buildingSettings=buildingSettings(d.buildingSettings,(upperFloors.at(-1)?.level??0)+1);
 if(d.verticals!==undefined){
   if(!Array.isArray(d.verticals)||d.verticals.length>verticalLimit)throw Error("電梯井或樓梯間資料錯誤");
   const ids=new Set();
   const verticals=d.verticals.map(v=>{
     if(!v||typeof v.id!=="string"||ids.has(v.id))throw Error("井道或樓梯間識別錯誤");
     ids.add(v.id);
     return {id:v.id,type:v.type,x:v.x,z:v.z,width:v.width,depth:v.depth};
   });
   if(verticals.some(v=>!verticalFits(v,floorsOf(ground),verticals)))
     throw Error("井道或樓梯間超出地板、太小，或與設備重疊");
   if(verticals.length)ground.verticals=verticals;
 }
 Object.assign(limits,bounds(grid(ground)));
 if(Number.isFinite(d.updatedAt))ground.updatedAt=d.updatedAt;return ground;
}
const db=new Promise((resolve,reject)=>{const r=indexedDB.open('office-3d-v5',1);r.onupgradeneeded=()=>r.result.createObjectStore('layouts',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function op(mode,fn){const d=await db;return new Promise((resolve,reject)=>{const t=d.transaction('layouts',mode),r=fn(t.objectStore('layouts'));t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
export const all=()=>op('readonly',s=>s.getAll());
export function floorSignature(f){const {sky,...data}=f;return JSON.stringify(data)}
export function validThumbnails(d){const out={};for(const f of floorsOf(d)){const image=d.floorThumbnails?.[f.level]??(d.thumbnailLevel===f.level?d.thumbnail:null);if(typeof image==='string'&&image.length<8*1024*1024&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(image))out[f.level]=image;}return out;}
export const save=(d,editedLevel,{imported=false}={})=>op('readwrite',s=>{const r=s.get(d.id);r.onsuccess=()=>{const old=r.result,next=validate(d),thumbs=imported?validThumbnails({...next,floorThumbnails:d.floorThumbnails,thumbnail:d.thumbnail,thumbnailLevel:d.thumbnailLevel}):old?validThumbnails(old):validThumbnails(d);const previous=new Map(old?floorsOf(old).map(f=>[f.level,floorSignature(f)]):[]);const levels=new Set(floorsOf(next).map(f=>String(f.level)));for(const k of Object.keys(thumbs))if(!levels.has(k))delete thumbs[k];if(old&&!imported)for(const f of floorsOf(next))if(previous.get(f.level)!==floorSignature(f))delete thumbs[f.level];const level=editedLevel??old?.lastEditedLevel??d.lastEditedLevel??0;s.put({...next,updatedAt:Date.now(),lastEditedLevel:level,floorThumbnails:thumbs});};return r;});export const remove=id=>op('readwrite',s=>s.delete(id));
export function download(name,data){const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

// Thumbnail metadata is local-only; normal layout saves invalidate the image.
export async function saveThumbnail(id,image,revision,level){const d=await db;return new Promise((resolve,reject)=>{const t=d.transaction("layouts","readwrite"),store=t.objectStore("layouts"),r=store.get(id);r.onsuccess=()=>{const row=r.result;if(row&&row.updatedAt===revision)store.put({...row,floorThumbnails:{...row.floorThumbnails,[level]:image}});};t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}
