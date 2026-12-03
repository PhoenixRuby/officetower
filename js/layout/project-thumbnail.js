import {effectiveFootprint} from './building-footprint.js';
import {equipmentSizes} from './geometry.js';
import {floorsOf,verticalRect} from './levels.js?v=63.2.65';
import {carpetPosition} from './carpet-position.js';
export function projectThumbnail(record, canvas=document.createElement('canvas')) {
 const f=floorsOf(record)[0], regions=effectiveFootprint(f), edges=f.edges??[];
 canvas.width=288;canvas.height=216;const g=canvas.getContext('2d');
 g.fillStyle='#e7e5dd';g.fillRect(0,0,288,216);
 if(!regions.length)return canvas;
 const minX=Math.min(...regions.map(r=>r[0])),minZ=Math.min(...regions.map(r=>r[1])),maxX=Math.max(...regions.map(r=>r[2])),maxZ=Math.max(...regions.map(r=>r[3]));
 const s=Math.min(264/Math.max(.01,maxX-minX),192/Math.max(.01,maxZ-minZ));
 g.translate(144-(minX+maxX)*s/2,108-(minZ+maxZ)*s/2);g.scale(s,s);
 g.save();g.beginPath();for(const [x,z,X,Z] of regions)g.rect(x,z,X-x,Z-z);g.clip();
 g.fillStyle='#b9c0c1';g.fillRect(minX,minZ,maxX-minX,maxZ-minZ);
 const p=carpetPosition(f), step=.5;
 if(s*step>=3){g.lineWidth=.65/s;g.strokeStyle='#9da6a8';g.beginPath();for(let x=p.x+Math.floor((minX-p.x)/step)*step;x<=maxX;x+=step){g.moveTo(x,minZ);g.lineTo(x,maxZ)}for(let z=p.z+Math.floor((minZ-p.z)/step)*step;z<=maxZ;z+=step){g.moveTo(minX,z);g.lineTo(maxX,z)}g.stroke()}
 g.restore();
 for(const v of record.verticals??[]){const [x,z,X,Z]=verticalRect(v);g.fillStyle='#a3a9ad';g.fillRect(x,z,X-x,Z-z)}
 for(const o of f.objects??[]){g.save();g.translate(o.x,o.z);g.rotate(-(o.rotation||0)*Math.PI/180);g.fillStyle='#eeeee5';g.strokeStyle='#68776c';g.lineWidth=Math.max(.025,.8/s);if(o.type==='officeDesk'){const pts=o.variant==='left'?[[-.6,0],[.6,0],[.6,.7],[-.23,.7],[-.23,1.55],[-.6,1.55]]:[[-.6,0],[.6,0],[.6,1.55],[.23,1.55],[.23,.7],[-.6,.7]];g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.closePath();g.fill();g.stroke();g.fillStyle='#83965b';g.fillRect(-.6,0,1.2,.06)}else if(equipmentSizes[o.type]){const [w,d]=equipmentSizes[o.type];g.fillRect(-w/2,-d/2,w,d);g.strokeRect(-w/2,-d/2,w,d)}g.restore()}
 for(const e of edges){g.strokeStyle=['window','meetingGlass'].includes(e.type)?'#498da9':['door','meetingDoor'].includes(e.type)?'#38363c':'#8b887f';g.lineWidth=Math.max(.045,1.5/s);if(e.type==='pillar'){const w=e.axis==='x'?e.length:e.width,d=e.axis==='z'?e.length:e.width;g.fillStyle=e.color||'#eee9df';g.fillRect(e.x-w/2,e.z-d/2,w,d);g.strokeRect(e.x-w/2,e.z-d/2,w,d)}else{const x=e.axis==='x'?e.length/2:0,z=e.axis==='z'?e.length/2:0;g.beginPath();g.moveTo(e.x-x,e.z-z);g.lineTo(e.x+x,e.z+z);g.stroke()}}
 return canvas;
}
