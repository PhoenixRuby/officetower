export const surfaceSize = .25;
export const surfaceGrid = 256;
export const surfaceOrigin = -32;
export const woodFallback = '#9b714b';
export const surfaceShapes = {
  full:[0,1,2,3,4,5,6,7],
  nw:[0,1,6,7], se:[2,3,4,5], ne:[0,1,2,3], sw:[4,5,6,7],
  top:[0,1,2,7], bottom:[3,4,5,6],
  left:[0,5,6,7], right:[1,2,3,4],
  quarterNW:[0,7], quarterNE:[1,2], quarterSE:[3,4], quarterSW:[5,6]
};

export function surfaceCell(x,z, subdivisions=1) {
  const size=surfaceSize/subdivisions;
  return [Math.floor((x-surfaceOrigin)/size),Math.floor((z-surfaceOrigin)/size)];
}

const inGrid = i => Number.isInteger(i) && i>=0 && i<surfaceGrid;
const emptyCell = '00000000';

function normalizeCell(code) {
  if(typeof code!=='string')return emptyCell;
  if(/^[0123]{8}$/.test(code))return code;
  if(/^[0123]{4}$/.test(code))return Array.from(code,c=>c+c).join('');
  return emptyCell;
}

export function surfaceEntries(value) {
  if(!value || typeof value!=='object' || Array.isArray(value))return [];
  return Object.entries(value).flatMap(([key,codes])=>{
    const [x,z]=key.split(',').map(Number);
    const normalized=normalizeCell(codes);
    return inGrid(x)&&inGrid(z)&&key===`${x},${z}`&&normalized!==emptyCell
      ? [[x,z,normalized]] : [];
  });
}

export function paintSurface(existing, from, to, shape, material) {
  const result={...existing};
  const direct=shape==='quarter';
  const sectors=surfaceShapes[shape];
  if((!direct&&!sectors)||!Number.isInteger(material)||material<0||material>3)return result;
  const limit=surfaceGrid*(direct?2:1)-1;
  const lowX=Math.max(0,Math.min(from[0],to[0])),highX=Math.min(limit,Math.max(from[0],to[0]));
  const lowZ=Math.max(0,Math.min(from[1],to[1])),highZ=Math.min(limit,Math.max(from[1],to[1]));
  const quadrants=['quarterNW','quarterNE','quarterSW','quarterSE'];
  for(let z=lowZ;z<=highZ;z++) for(let x=lowX;x<=highX;x++){
    const key=direct?`${Math.floor(x/2)},${Math.floor(z/2)}`:`${x},${z}`;
    const values=normalizeCell(result[key]).split('');
    for(const i of direct?surfaceShapes[quadrants[(z%2)*2+x%2]]:sectors)values[i]=String(material);
    const code=values.join('');
    if(code===emptyCell)delete result[key];
    else result[key]=code;
  }
  return result;
}

export function surfaceAt(surfaces,x,z) {
  const [col,row]=surfaceCell(x,z);
  const code=surfaces?.[`${col},${row}`];
  if(!code)return 0;
  const u=(x-surfaceOrigin)/surfaceSize-col-.5,v=(z-surfaceOrigin)/surfaceSize-row-.5;
  const sector=Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?2:0);
  if(code.length===4)return Number(code[sector]);
  const second=sector===0?u>0:sector===1?v>0:sector===2?u<0:v<0;
  return Number(code[sector*2+Number(second)])||0;
}
