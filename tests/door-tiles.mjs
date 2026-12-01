import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {doorTileRects,doorTileDepth,doorTileColors} from '../js/layout/door-tiles.js';
import {flipBoundary,rotateBoundary} from '../js/layout/edges.js';
import {carpet} from '../js/environment/carpet.js';

const door={id:'entrance',type:'door',axis:'x',x:1,z:2,length:2};
assert.deepEqual(doorTileRects([door]),[[0,-1,2,2]]);
assert.deepEqual(doorTileRects([flipBoundary(door)]),[[0,2,2,5]]);
assert.deepEqual(doorTileRects([rotateBoundary(door)]),[[-2,1,1,3]]);
assert.deepEqual(doorTileRects([rotateBoundary(flipBoundary(door))]),[[1,1,4,3]]);
assert.deepEqual(doorTileRects([{...door,tileDepth:0},{...door,type:'window'}]),[]);
assert.equal(doorTileDepth({tileDepth:80}),20);
const floor=carpet(T);
assert.notEqual(floor.material.uniforms.tileColorA.value.getHex(),floor.material.uniforms.tileColorB.value.getHex());
assert.ok(!floor.material.fragmentShader.includes('mod(tileCell.x+tileCell.y,2.)'));
globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
const data=validate({schemaVersion:1,id:'tile',objects:[],edges:[door],
  palette:{...doorTileColors,tileA:'#aabbcc'}});
assert.equal(data.edges[0].tileDepth,3);
assert.equal(data.palette.tileA,'#aabbcc');
assert.deepEqual(validate(JSON.parse(JSON.stringify(data))),data);
console.log('Door tile sides, palette and JSON round-trip passed');
