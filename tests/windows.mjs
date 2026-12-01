import assert from 'node:assert/strict';
import {windowParts} from '../js/layout/edges.js';
for(const [n,p] of [[.8,[.8]],[1,[1]],[1.5,[1,.5]],[2.3,[1,1,.3]],[5.5,[1,1,1,1,1,.5]],[8,Array(8).fill(1)],[3.00000000004,[1,1,1]]])assert.deepEqual(windowParts(n),p);
console.log('Window partition tests passed');
import {exteriorSide,flipBoundary,rotateBoundary,interiorLocalSign} from '../js/layout/edges.js';
const e={type:'window',axis:'x'};
assert.equal(exteriorSide(e),'negative');
assert.equal(interiorLocalSign(e),1);
assert.equal(interiorLocalSign(flipBoundary(e)),-1);
const r=rotateBoundary(e);assert.equal(r.axis,'z');assert.equal(exteriorSide(r),'negative');
const r2=rotateBoundary(r);assert.equal(r2.axis,'x');assert.equal(exteriorSide(r2),'positive');
assert.equal(exteriorSide(rotateBoundary(rotateBoundary(r2))),'negative');
assert.equal(exteriorSide(rotateBoundary({type:'wall',axis:'z'})),'both');
console.log('Boundary direction tests passed');
import {modelWindowParts} from '../js/layout/edges.js';
assert.deepEqual(windowParts(5.3,'max'),[.3,1,1,1,1,1]);
assert.deepEqual(windowParts(5.3,'center'),[.15,1,1,1,1,1,.15]);
assert.deepEqual(windowParts(.8,'center'),[.8]);
assert.deepEqual(modelWindowParts({axis:'z',length:2.3,splitStart:'max'}),[1,1,.3]);
assert.deepEqual(modelWindowParts({axis:'z',length:2.3,splitStart:'min'}),[.3,1,1]);
console.log('Split origin tests passed');
for(const type of ['window','panelWall','meetingGlass']){
 const e={type,axis:'x',length:5.5,panelWidth:1.2,splitStart:'max'};
 assert.deepEqual(modelWindowParts(e),[.7,1.2,1.2,1.2,1.2]);
 assert.deepEqual(modelWindowParts({...e,axis:'z'}),[1.2,1.2,1.2,1.2,.7]);
 assert.deepEqual(modelWindowParts({...e,panelWidth:undefined}),[.5,1,1,1,1,1]);
}
console.log('Custom panel spacing tests passed');
