import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {deskFactory} from '../js/models/office-desk.js';
import {applyAdjacency} from '../js/layout/adjacency.js';
const f=deskFactory(T);
for(const rotation of [0,90,180,270])for(const aOn of [false,true])for(const bOn of [false,true]){
 const r=rotation*Math.PI/180;
 const a=f.create({id:'a',type:'officeDesk',variant:'left',x:0,z:0,rotation,extendedDivider:aOn},{wiring:false});
 const b=f.create({id:'b',type:'officeDesk',variant:'right',x:1.2*Math.cos(r),z:-1.2*Math.sin(r),rotation,extendedDivider:bOn},{wiring:false});
 for(const d of [a,b]){const g=d.edges.extension.g;assert.ok(g.children.some(m=>m.isMesh&&Math.abs(m.scale.y-.674)<1e-6));assert.ok(g.children.some(m=>m.geometry?.type==='LatheGeometry'));}
 applyAdjacency([a,b]);assert.equal(+a.edges.extension.g.visible + +b.edges.extension.g.visible,+(aOn||bOn));
 applyAdjacency([a]);assert.equal(a.edges.extension.g.visible,aOn);
}
console.log('desk extension: passed');
