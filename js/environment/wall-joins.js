import {ends} from '../layout/edges.js';

export const wallDepth = .12;

export function wallCornerFills(edges) {
  const walls = edges.filter(edge => edge.type === 'wall');
  const half = wallDepth / 2;
  const quarter = half / 2;
  const fills = new Map();
  for (const horizontal of walls.filter(edge => edge.axis === 'x')) {
    for (const vertical of walls.filter(edge => edge.axis === 'z')) {
      for (const [i, a] of ends(horizontal).entries()) {
        for (const [j, b] of ends(vertical).entries()) {
          if (Math.hypot(a[0]-b[0], a[1]-b[1]) > .001) continue;
          const x = vertical.x + (i ? 1 : -1) * quarter;
          const z = horizontal.z + (j ? 1 : -1) * quarter;
          const covered = walls.some(edge => edge !== horizontal && edge !== vertical &&
            Math.abs(x-edge.x) < (edge.axis === 'x' ? edge.length/2 : half) &&
            Math.abs(z-edge.z) < (edge.axis === 'z' ? edge.length/2 : half));
          if (!covered) fills.set(`${x.toFixed(6)},${z.toFixed(6)}`, {x,z,size:half,color:horizontal.color});
        }
      }
    }
  }
  return [...fills.values()];
}
