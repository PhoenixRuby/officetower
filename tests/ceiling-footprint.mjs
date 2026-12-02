import assert from 'node:assert/strict';
import {ceilingTileParts} from '../js/environment/ceiling.js';
assert.deepEqual(ceilingTileParts(0,0,2,2,[[0,-1,1,1]]),[[0,-1,1,1]]);
assert.deepEqual(ceilingTileParts(0,0,2,2,[[2,2,3,3]]),[]);
assert.deepEqual(ceilingTileParts(0,0,2,2,[[-1,-1,0,1],[0,0,1,1]]),[[-1,-1,0,1],[0,0,1,1]]);
console.log('ceiling footprint tests passed');
const {clippedCeilingCells}=await import('../js/environment/ceiling.js');
const wall={axis:'z',x:.5,z:.5,length:1,type:'wall'};
const cells=clippedCeilingCells([wall],{x:0,z:0},{x:1,z:1},[[0,0,.5,1]]);
assert.equal(cells.length,1);assert.equal(cells[0].w,.44);assert.equal(cells[0].blocked,false);assert.equal(cells[0].id,'0,0');
assert.equal(clippedCeilingCells([],{x:0,z:0},{x:1,z:1},[[0,0,1,1]],[[0,0,1,1]]).length,0);

const {ceilingObstacleRects}=await import('../js/environment/ceiling.js');
assert.deepEqual(ceilingObstacleRects([{type:'pillar',axis:'z',x:0,z:0,length:2,width:.4}]),[[-.2,-1,.2,1]]);
const split=clippedCeilingCells([wall],{x:0,z:0},{x:1,z:1},[[0,0,1,1]]);
assert.equal(split[0].parts.length,2);assert.equal(split[0].blocked,true);
assert.ok(split[0].parts.every(r=>r[2]<=.44||r[0]>=.56));
