import assert from 'node:assert/strict';
import {basicProject} from '../js/layout/project-template.js';
import {covers} from '../js/layout/floor-grid.js';
import {rects} from '../js/layout/geometry.js';
const d=basicProject('test');assert.equal(d.floorCells.length,1);assert.equal(d.objects.length,1);assert.equal(d.edges.length,0);assert.equal(d.objects[0].parts.laptop.hidden,true);assert.equal(d.objects[0].parts.cabinet.hidden,true);assert.ok(Object.values(d.ceiling).every(v=>v==='tile'));assert.ok(rects(d.objects[0]).every(r=>covers(d.floorCells,r)));console.log('basic project OK');
