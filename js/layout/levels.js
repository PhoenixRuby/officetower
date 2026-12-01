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
  const {upperFloors,verticals,id,name,schemaVersion,otherFloors,...floor}=record;
  return floor;
}

export function floorsOf(layout) {
  return [{...floorData(layout),level:0},...(layout.upperFloors??[])];
}

export function editFloor(layout,level) {
  const floors=floorsOf(layout);
  const floor=floors.find(f=>f.level===level)??floors[0];
  return {...floor,schemaVersion:layout.schemaVersion,id:layout.id,name:layout.name,
    verticals:layout.verticals??[],otherFloors:floors.filter(f=>f!==floor)};
}

export function packFloors(draft) {
  const floors=[...draft.otherFloors,floorData(draft)].sort((a,b)=>a.level-b.level);
  const [first,...upperFloors]=floors;
  const {level,...ground}=first;
  return {...ground,schemaVersion:draft.schemaVersion,id:draft.id,name:draft.name,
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
