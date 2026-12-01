import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {equipmentFactory} from '../js/models/equipment.js';

const {root}=equipmentFactory(T).create({type:'copier',x:0,z:0,rotation:0});
const drawers=root.children.filter(o=>o.name.startsWith('copier cassette'));
assert.equal(drawers.length,4);
for (const drawer of drawers) {
  drawer.children[0].userData.action();
  drawer.userData.tick();
  assert.ok(drawer.position.z>0);
  drawer.children[0].userData.action();
  drawer.userData.tick();
}
const lid=root.getObjectByName('automatic document feeder');
lid.children[0].userData.action();
lid.userData.tick();
assert.ok(lid.rotation.x<0);
const start=root.getObjectByName('copier start');
start.userData.action();
assert.equal(root.getObjectByName('copier output sheet'),undefined);
root.getObjectByName('copier card reader').userData.action();
start.userData.action();
const sheet=root.getObjectByName('copier output sheet');
const z=sheet.position.z;
sheet.userData.tick();
assert.ok(sheet.position.z>z);
sheet.userData.action();
assert.equal(root.getObjectByName('copier output sheet'),undefined);
root.userData.disposeModel();
console.log('C3376 four drawers, feeder, card reader and output passed');
