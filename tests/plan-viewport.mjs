import assert from 'node:assert/strict';
import {zoomPlan} from '../js/layout/plan-viewport.js';

const center={x:490,y:350}, pointer={x:620,y:251};
const view={zoom:1.3,x:72,y:-43};
const worldUnderPointer=(v,axis)=>(pointer[axis]-center[axis]-v[axis])/v.zoom;
const zoomed=zoomPlan(view,1.8,pointer,center);
assert.ok(Math.abs(zoomed.zoom-2.34)<1e-8);
for(const axis of ['x','y']) assert.ok(Math.abs(worldUnderPointer(view,axis)-worldUnderPointer(zoomed,axis))<1e-8);
assert.equal(zoomPlan(view,100,pointer,center).zoom,5);
assert.equal(zoomPlan(view,.001,pointer,center).zoom,.65);
assert.deepEqual(zoomPlan({zoom:1,x:0,y:0},2,center,center),{zoom:2,x:0,y:0});
console.log('Plan zoom preserves the pointer anchor and respects limits');
