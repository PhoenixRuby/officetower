import {covers,grid} from './floor-grid.js';
import {rects} from './geometry.js';

export const storyHeight = 3.2;
export const floorLimit = 8;
export const verticalLimit = 20;
// All floors share world X/Z coordinates in metres; level zero is 1F.
// Footprints remain independent; only shared facilities require overlap.
export function floorElevation(level) { return level * storyHeight; }
export function facilityCoverage(module, floors) {
  const shape=verticalRect(module);
  return floors.map(f=>({level:f.level,covered:covers(grid(f),shape),
    clear:f.objects.every(o=>rects(o).every(r=>!interiorOverlap(r,shape)))}));
}
export const verticalTypes = {elevator:'電梯井',stairs:'樓梯間'};

function floorData(record) {
  const {upperFloors,verticals,id,name,schemaVersion,otherFloors,buildingSettings,geography,...floor}=record;
  return floor;
}

export function floorsOf(layout) {
  return [{...floorData(layout),level:0},...(layout.upperFloors??[])];
}

export function editFloor(layout,level) {
  const floors=floorsOf(layout);
  const floor=floors.find(f=>f.level===level)??floors[0];
  return {...floor,schemaVersion:layout.schemaVersion,id:layout.id,name:layout.name,
    geography:layout.geography,buildingSettings:layout.buildingSettings,verticals:layout.verticals??[],otherFloors:floors.filter(f=>f!==floor)};
}

export function packFloors(draft) {
  const floors=[...draft.otherFloors,floorData(draft)].sort((a,b)=>a.level-b.level);
  const [first,...upperFloors]=floors;
  const {level,...ground}=first;
  return {...ground,schemaVersion:draft.schemaVersion,id:draft.id,name:draft.name,geography:draft.geography,
    ...(draft.buildingSettings?{buildingSettings:draft.buildingSettings}:{}),
    ...(upperFloors.length?{upperFloors}:{}),
    ...(draft.verticals.length?{verticals:draft.verticals}:{})};
}

export const verticalRect = v => [v.x-v.width/2,v.z-v.depth/2,v.x+v.width/2,v.z+v.depth/2];

export function verticalInRect(type,id,[x,z,X,Z]) {
  return {type,id,x:(x+X)/2,z:(z+Z)/2,width:X-x,depth:Z-z};
}

const supports = v => Number.isFinite(v.width)&&Number.isFinite(v.depth)&&v.width>=.79&&v.depth>=.99&&
  v.width<=12&&v.depth<=12;
const interiorOverlap=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>.002&&
  Math.min(a[3],b[3])-Math.max(a[1],b[1])>.002;

export function overlapsVertical(object,verticals) {
  const footprint=rects(object);
  return verticals.some(v=>footprint.some(r=>interiorOverlap(r,verticalRect(v))));
}

export function verticalFits(module,floors,verticals) {
  if(!Object.hasOwn(verticalTypes,module.type)||!supports(module)||!Number.isFinite(module.x)||!Number.isFinite(module.z))return false;
  const shape=verticalRect(module);
  return !verticals.some(v=>v.id!==module.id&&interiorOverlap(shape,verticalRect(v))) &&
    facilityCoverage(module,floors).every(f=>f.covered&&f.clear);
}

export function verticalAt(verticals,x,z) {
  return verticals.find(v=>{
    const [a,b,c,d]=verticalRect(v);
    return x>=a&&x<=c&&z>=b&&z<=d;
  });
}

// Configured floors remain contiguous internally; physical numbering is independent.
export function buildingSettings(value,count){
 if(!value)return null;
 const first=Number(value.first),total=Number(value.total);
 if(!Number.isInteger(first)||!Number.isInteger(total)||first<1||total>30||total<first+count-1)throw Error('實際樓層或總樓層數不正確');
 return {first,total};
}
export function exteriorFloors(floors,settings){
 if(!settings)return floors;
 const {first,total}=buildingSettings(settings,Math.max(...floors.map(f=>f.level))+1);
 return Array.from({length:total},(_,i)=>{const level=i-first+1;const actual=floors.find(f=>f.level===level);return actual??{...floors.reduce((a,b)=>Math.abs(b.level-level)<Math.abs(a.level-level)?b:a),level,objects:[],placeholder:true};});
}

// Missing settings mean the configured floors start at 1F, without extra stories.
export function displayBuildingSettings(floors,settings,city){
 return settings??{first:1,total:floors.length};
}

// Physical floors can be sparse; the lowest configured floor remains level zero.
export function newFloorTargets(layout){
 const floors=floorsOf(layout),first=layout.buildingSettings?.first??1,total=layout.buildingSettings?.total??floors.length;
 if(floors.length>=floorLimit)return [];
 return Array.from({length:Math.min(30,total+1)},(_,i)=>i+1).filter(n=>!floors.some(f=>f.level+first===n));
}
export function addConfiguredFloor(layout,target,sourceLevel,parts,overwrite=false){
 const result=structuredClone(layout), floors=floorsOf(result), first=result.buildingSettings?.first??1;
 const existing=floors.find(f=>f.level+first===target);
 if(overwrite?!existing:!newFloorTargets(layout).includes(target))throw Error('目標樓層不可用');
 if(overwrite&&sourceLevel===existing.level)throw Error('來源與目標不可相同');
 const source=floors.find(f=>f.level===sourceLevel)??floors[0];
 const next=overwrite&&sourceLevel!==null?structuredClone(existing):{objects:[],edges:[],floorCells:[...grid(source)],sky:source.sky,scenery:source.scenery,palette:structuredClone(source.palette),wallColor:source.wallColor,ceiling:{__empty:'tile'},ceilingRegions:[],groundRegions:[],departments:[]};
 const groups={floor:['floorCells','floorBounds'],plan:['objects','edges','lightPanels'],ground:['materialLibrary','groundRegions','floorSurface','tilePosition','carpetPosition'],ceiling:['lightCircuits','lightAssignments','lightsOff','ceiling','ceilingRegions','ceilingSize','ceilingPosition','ceilingGridColor'],areas:['departments']};
 if(sourceLevel!==null)for(const [key,fields] of Object.entries(groups))if(parts[key])for(const field of fields){if(source[field]!==undefined)next[field]=structuredClone(source[field]);else delete next[field];}
 const physical=floors.filter(f=>f!==existing).map(f=>({...f,level:f.level+first}));physical.push({...next,level:target});physical.sort((a,b)=>a.level-b.level);
 const base=physical[0].level;const normalized=physical.map(f=>({...f,level:f.level-base}));
 const draft={...normalized[0],id:result.id,name:result.name,schemaVersion:result.schemaVersion,verticals:result.verticals??[],otherFloors:normalized.slice(1),buildingSettings:{first:base,total:Math.max(result.buildingSettings?.total??floors.length,target)}};
 return {layout:packFloors(draft),level:target-base};
}

// Remove only the selected configuration; preserve physical story numbers.
export function removeConfiguredFloor(layout,level){
 const floors=floorsOf(layout),first=layout.buildingSettings?.first??1;
 if(floors.length<=1||!floors.some(f=>f.level===level))throw Error('不可刪除樓層');
 const remaining=floors.filter(f=>f.level!==level).sort((a,b)=>a.level-b.level);
 const base=remaining[0].level;
 const target=remaining.find(f=>f.level>level)??remaining.at(-1);
 const normalized=remaining.map(f=>({...f,level:f.level-base}));
 return {layout:packFloors({...normalized[0],id:layout.id,name:layout.name,schemaVersion:layout.schemaVersion,verticals:layout.verticals??[],otherFloors:normalized.slice(1),buildingSettings:{first:first+base,total:layout.buildingSettings?.total??floors.length}}),level:target.level-base};
}
