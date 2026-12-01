import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {defaultLayout} from '../js/layout/default-layout.js';
import {connectPower, devicePowered, normalizeWiring, socketOn} from '../js/layout/seat-wiring.js';
import {deskFactory} from '../js/models/office-desk.js';
import {grommetXs, grommetZ, outletOffsets, outletY, outletZ} from '../js/models/seat-cables.js';

const parts = {
  master: {kind:'stripMaster', surface:'under', x:-.25, z:.35},
  independent: {kind:'stripIndividual', surface:'top', x:.30, z:.21},
  small: {kind:'monitor24', x:0, z:.2},
  large: {kind:'monitor32', x:.35, z:.99}
};
const wiring = normalizeWiring({switches:{master:true, independent:[false,true]}, hdmi:'small'}, parts);
assert.equal(connectPower(wiring, parts, 'laptop', 'master', 0), true);
assert.equal(connectPower(wiring, parts, 'small', 'master', 0), false);
assert.equal(connectPower(wiring, parts, 'small', 'master', 1), true);
assert.equal(connectPower(wiring, parts, 'large', 'independent', 0), true);
assert.equal(connectPower(wiring, parts, 'small', 'independent', 4), false);
assert.equal(devicePowered(wiring, parts, 'laptop'), true);
assert.equal(devicePowered(wiring, parts, 'small'), true);
assert.equal(devicePowered(wiring, parts, 'large'), false);
assert.equal(socketOn(wiring, parts, 'independent', 1), true);
assert.equal(normalizeWiring(wiring, {...parts, laptop:{hidden:true}}).hdmi, null);
assert.equal(normalizeWiring(wiring, {...parts, master:{...parts.master, hidden:true}}).power.length, 1);
assert.equal(normalizeWiring({...wiring, power:[...wiring.power, {device:'small',strip:'master',socket:0}]}, parts).power.length, 3);

globalThis.indexedDB = {open:() => ({})};
const {validate} = await import('../js/storage/layouts.js');
const objects = defaultLayout();
const desk = objects.find(object => object.type === 'officeDesk');
assert.equal(validate({schemaVersion:1, id:'legacy', objects}).objects[0].wiring, undefined);
Object.assign(desk, {parts,wiring});
const layout = validate({schemaVersion:1, id:'wired', objects});
assert.deepEqual(validate(JSON.parse(JSON.stringify(layout))), layout);

const {root} = deskFactory(T).create(desk);
const cables = root.children.find(child => child.userData.skipCollision);
assert.ok(!root.children.some(child => child.userData.wireTray));
const kickplate = root.children.find(child => child.userData.kickplate);
assert.ok(kickplate.children.some(mesh => mesh.position.y === outletY));
const wallPlugs = cables.children.filter(o => o.isGroup && o.position.y === outletY &&
  o.position.z === outletZ && o.rotation.x === Math.PI / 2 &&
  grommetXs.some(x => x + outletOffsets[0] === o.position.x));
assert.equal(wallPlugs.length, 2);
for (const plug of wallPlugs) {
  const slot = kickplate.children.find(o => o.isGroup && o.position.x === plug.position.x);
  const localCenter = (part, face) => part.position.clone().applyQuaternion(face.quaternion);
  const holes = slot.children.map(o => localCenter(o, slot));
  assert.ok(holes[0].x < 0 && holes[1].x < 0 && holes[0].y < holes[1].y && holes[2].x > 0);
  plug.children.slice(1).forEach((pin, i) => {
    const center = localCenter(pin, plug);
    assert.ok(Math.hypot(center.x - holes[i].x, center.y - holes[i].y) < 1e-8);
  });
}
const lids = root.children.filter(child => child.userData.grommet);
assert.ok(lids.some(lid => !lid.visible));
assert.ok(cables.children.some(mesh => mesh.isMesh && mesh.position.z === grommetZ &&
  mesh.position.y < .732 && mesh.position.y > .618), 'a cable physically crosses a desktop hole');
const before = cables.children.map(o => o.position.toArray());
root.children.find(o => o.userData.movablePart === 'laptop').position.x += .23;
root.userData.refreshWiring();
assert.notDeepEqual(cables.children.map(o => o.position.toArray()), before);
const monitor = root.children.find(o => o.userData.movablePart === 'small');
const display = monitor.getObjectByName('monitor-screen');
assert.equal(display.material.color.getHex(), 0x536c83);
wiring.switches.master = false;
root.userData.refreshWiring();
assert.equal(display.material.color.getHex(), 0x22292d);
const port = monitor.getObjectByName('monitor-hdmi').getWorldPosition(new T.Vector3());
const replacement=deskFactory(T).createAccessory('small',{...parts.small,orientation:'portrait',stand:'lift',height:.12},desk);
root.remove(monitor);
root.add(replacement);
const changedPort=replacement.getObjectByName('monitor-hdmi').getWorldPosition(new T.Vector3());
assert.ok(changedPort.distanceTo(port)>.08);
root.userData.refreshWiring();
const hdmiPlug=cables.children.find(o=>o.isGroup && o.position.distanceTo(root.worldToLocal(changedPort.clone()))<1e-8);
assert.ok(hdmiPlug,'HDMI plug follows the lifted portrait panel');
root.userData.disposeWiring();
console.log('Seat wiring, routing, power and JSON round-trip passed');
