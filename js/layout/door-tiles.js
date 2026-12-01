import {exteriorSide} from './edges.js';

export const defaultTileDepth = 3;
export const doorTileSize = .5;
export const doorTileColors = {tileA:'#c6baa3',tileB:'#928675'};
export const doorTileLimit = 24;

export function doorTileDepth(edge) {
  return Number.isFinite(edge.tileDepth) ? Math.max(0,Math.min(20,edge.tileDepth)) : defaultTileDepth;
}

export function doorTileRects(edges) {
  return edges.filter(edge=>edge.type==='door' && doorTileDepth(edge)>0).slice(0,doorTileLimit).map(edge=>{
    const {x,z,length,axis}=edge;
    const depth=doorTileDepth(edge)*(exteriorSide(edge)==='positive'?1:-1);
    return axis==='x' ? [x-length/2,Math.min(z,z+depth),x+length/2,Math.max(z,z+depth)] :
      [Math.min(x,x+depth),z-length/2,Math.max(x,x+depth),z+length/2];
  });
}
