import assert from 'node:assert/strict';
import {ceilingTileParts} from '../js/environment/ceiling.js';
assert.deepEqual(ceilingTileParts(0,0,2,2,[[0,-1,1,1]]),[[0,-1,1,1]]);
assert.deepEqual(ceilingTileParts(0,0,2,2,[[2,2,3,3]]),[]);
assert.deepEqual(ceilingTileParts(0,0,2,2,[[-1,-1,0,1],[0,0,1,1]]),[[-1,-1,0,1],[0,0,1,1]]);
console.log('ceiling footprint tests passed');
