import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {stabilizeFootWeights} from '../js/models/avatar-foot.js';
const g=new T.BufferGeometry();
g.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,1,2,3,0,1,2,3,0,1,2,3],4));
g.setAttribute('skinWeight',new T.Float32BufferAttribute([.85,.15,0,0,.65,.35,0,0,.2,.8,0,0],4));
const mesh={geometry:g,skeleton:{bones:[{name:'FootL'},{name:'LowerLegL'},{name:'Body'},{name:'Head'}]}};
assert.equal(stabilizeFootWeights(mesh),2);const w=g.getAttribute('skinWeight');assert.equal(w.getX(0),1);assert.equal(w.getY(0),0);assert.ok(w.getX(1)>.65&&w.getX(1)<1);assert.ok(Math.abs(w.getX(1)+w.getY(1)-1)<1e-6);assert.ok(Math.abs(w.getX(2)-.2)<1e-6);console.log('foot weights passed');
