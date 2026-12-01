import assert from 'node:assert/strict';
import {snapEdge,joinedEnds} from '../js/layout/edges.js';
const a={id:'a',type:'window',axis:'x',x:-2,z:0,length:4};
const b={id:'b',type:'window',axis:'z',x:.04,z:2.03,length:4};
const n=snapEdge(b,[a]);assert.equal(joinedEnds(n,[a]).length,1);assert.equal(joinedEnds(b,[a]).length,0);assert.deepEqual(snapEdge(b,[a],true),b);console.log('endpoint snap: passed');
