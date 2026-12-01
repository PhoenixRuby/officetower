import assert from 'node:assert/strict';
import {smartAlign} from '../js/layout/smart-align.js';
const fixed=[[0,0,4,1],[0,2.2,4,3.2]],moving=[[.04,4.35,4.04,5.35]];
const a=smartAlign(moving,fixed,.1);assert.ok(Math.abs(a.dx+.04)<1e-8);assert.ok(Math.abs(a.dz-.05)<1e-8);assert.ok(a.gaps.some(g=>g.equal));
const b=smartAlign(moving,fixed,.1,false);assert.equal(b.dx,0);assert.equal(b.dz,0);assert.ok(b.gaps.some(g=>!g.equal));
console.log('smart alignment OK');
