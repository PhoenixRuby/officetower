import {config as c} from '../config.js';
import {bounds,grid} from './floor-grid.js';
export function carpetPosition(d){return {x:Number.isFinite(d.carpetPosition?.x)?d.carpetPosition.x:c.carpetOrigin.x,z:Number.isFinite(d.carpetPosition?.z)?d.carpetPosition.z:c.carpetOrigin.z}}
export function anchorCarpet(d,anchor,x=0,z=0){const b=bounds(grid(d));return {x:(anchor.includes('right')?b.maxX:anchor.includes('left')?b.minX:(b.minX+b.maxX)/2)+x/100,z:(anchor.includes('bottom')?b.maxZ:anchor.includes('top')?b.minZ:(b.minZ+b.maxZ)/2)+z/100}}
