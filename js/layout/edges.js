export function ends(e){const a=e.axis==='x'?1:0,b=1-a;return [[e.x-a*e.length/2,e.z-b*e.length/2],[e.x+a*e.length/2,e.z+b*e.length/2]]}
export function snapEdge(e,edges,free=false){if(free||e.type==="pillar")return e;let best=.28,result=e;for(const p of ends(e))for(const other of edges)if(other.id!==e.id&&other.type!=="pillar")for(const q of ends(other)){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;result={...e,x:e.x+q[0]-p[0],z:e.z+q[1]-p[1]}}}return result}
export function hitEdge(e,x,z){if(e.type==="pillar")return Math.abs(x-e.x)<=(e.axis==="x"?e.length:e.width)/2+.05&&Math.abs(z-e.z)<=(e.axis==="z"?e.length:e.width)/2+.05;return e.axis==='x'?Math.abs(z-e.z)<.14&&Math.abs(x-e.x)<=e.length/2+.08:Math.abs(x-e.x)<.14&&Math.abs(z-e.z)<=e.length/2+.08}
export function overlap(e,edges){return edges.some(o=>o.id!==e.id&&o.type!=="pillar"&&e.type!=="pillar"&&o.axis===e.axis&&Math.abs(e.axis==='x'?o.z-e.z:o.x-e.x)<.06&&Math.abs(e.axis==='x'?o.x-e.x:o.z-e.z)<(o.length+e.length)/2-.001)}

// Split in integer millimetres to avoid floating-point sliver panes.
export function windowParts(length,start='min',width=1){const mm=Math.round(length*1000);if(!Number.isFinite(mm)||mm<=0)return [];const unit=Math.max(100,Math.round(width*1000));const n=Math.floor(mm/unit),r=mm%unit,full=Array(n).fill(unit/1000);if(!r)return full;if(!n)return [r/1000];if(start==='max')return [r/1000,...full];if(start==='center')return [Math.floor(r/2)/1000,...full,Math.ceil(r/2)/1000].filter(Boolean);return [...full,r/1000]}
// Model local X runs toward negative world Z on vertical windows.
export function modelWindowParts(e){const p=windowParts(e.length,e.splitStart||(e.axis==='z'?'max':'min'),e.panelWidth||1);return e.axis==='z'?p.reverse():p}


// World-space exterior normal: x-axis edge uses Z; z-axis edge uses X.
export const isDirectional = e => e?.type === 'window' || e?.type === 'door';
export function exteriorSide(e){return e.floorSide==='positive'?'positive':e.floorSide==='negative'?'negative':isDirectional(e)?'negative':'both'}
export function flipBoundary(e){const side=exteriorSide(e);return {...e,floorSide:side==='both'?'both':side==='negative'?'positive':'negative'}}
export function rotateBoundary(e){const axis=e.axis==='x'?'z':'x';return {...(e.type!=='pillar'&&e.axis==='z'?flipBoundary(e):e),axis,...(['window','panelWall','meetingGlass'].includes(e.type)?{splitStart:e.axis==='x'?(e.splitStart==='center'?'center':e.splitStart==='max'?'min':'max'):(e.splitStart||'min')}: {})}}
export function interiorLocalSign(e){return (exteriorSide(e)==='positive'?-1:1)}

export function cutsFloor(e){return e.type!=="pillar"&&exteriorSide(e)!=="both"&&!(e.type==="window"&&e.keepFloor===true)}

export function joinedEnds(e,edges,tolerance=.001){return ends(e).filter(p=>edges.some(o=>o.id!==e.id&&o.type!=="pillar"&&ends(o).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=tolerance)))}
