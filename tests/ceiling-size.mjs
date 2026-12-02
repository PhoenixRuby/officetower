import assert from 'node:assert/strict';
import {cells,ceilingSize} from '../js/environment/ceiling.js';
import {basicProject} from '../js/layout/project-template.js';
assert.deepEqual(ceilingSize(),{x:2/3,z:2/3});
assert.deepEqual(basicProject('test').ceilingSize,{x:.64,z:.64});
const a=cells([],{x:0,z:0},null,{x:.64,z:.8});
const p=a.find(v=>v.id==='0,0');assert.equal(p.x,.32);assert.equal(p.z,.4);
console.log('ceiling size tests passed');

assert.deepEqual(ceilingSize({x:.1,z:.5}),{x:.1,z:.5});
assert.deepEqual(ceilingSize({x:.09,z:1.21}),{x:2/3,z:2/3});
globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
assert.deepEqual(validate({...basicProject('test'),ceilingSize:{x:.3,z:.5}}).ceilingSize,{x:.3,z:.5});
