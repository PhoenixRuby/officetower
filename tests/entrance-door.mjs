import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {boundaries} from '../js/environment/windows.js';
import {ends, exteriorSide, flipBoundary, rotateBoundary, snapEdge} from '../js/layout/edges.js';
import {config} from '../js/config.js';

const door = {id:'entrance', type:'door', axis:'x', x:0, z:0, length:4*config.carpetTile};
assert.equal(door.length, 2);
assert.equal(exteriorSide(door), 'negative');
assert.equal(exteriorSide(rotateBoundary(flipBoundary(door))), 'positive');

for (const edge of [door, flipBoundary(door), rotateBoundary(door), rotateBoundary(flipBoundary(door))]) {
  let updates = 0;
  const walls = ends(edge).map(([x,z], i) =>
    ({id:'return-'+i, type:'wall', axis:edge.axis === 'x' ? 'z' : 'x', x,z,length:2}));
  const scene = boundaries(T,[edge,...walls],undefined,undefined,()=>updates++);
  const headerWall = scene.root.children[0].children.find(part => part.isMesh && part.position.y > 2.35);
  assert.ok(headerWall);
  assert.ok(Math.abs(headerWall.position.y + headerWall.geometry.parameters.height / 2 - config.ceiling) < 1e-8);
  const leaves = scene.root.children[0].children.filter(part => part.isGroup);
  assert.equal(leaves.length, 2);
  const frameDepth = leaves[0].children[0].geometry.parameters.depth;
  const glassDepth = leaves[0].children.find(part => part.material.transparent).geometry.parameters.depth;
  assert.equal(frameDepth, .10);
  assert.ok(glassDepth < frameDepth / 2);
  const closed = scene.obstacles;
  leaves[0].children[0].userData.action();
  assert.deepEqual(scene.obstacles,closed);
  scene.tick(.24);
  assert.equal(leaves[1].rotation.y, 0);
  assert.ok(Math.abs(leaves[0].rotation.y)<Math.PI/2);
  assert.notDeepEqual(scene.obstacles, closed);
  leaves[1].children[0].userData.action();
  scene.tick(1.15);
  const [firstWall,secondWall,...doorBounds] = scene.obstacles;
  for (const [x0,z0,x1,z1] of doorBounds) {
    const [low,high] = edge.axis === 'x' ? [x0,x1] : [z0,z1];
    assert.ok(low > .7 || high < -.7, 'both open leaves clear the center of the doorway');
  }
  for (const leaf of doorBounds.slice(2)) for (const wall of [firstWall,secondWall]) {
    const overlapX = Math.min(leaf[2],wall[2]) - Math.max(leaf[0],wall[0]);
    const overlapZ = Math.min(leaf[3],wall[3]) - Math.max(leaf[1],wall[1]);
    assert.ok(overlapX <= 0 || overlapZ <= 0, 'open door leaf clears the perpendicular wall');
  }
  const normal = edge.axis === 'x' ? 2 : 1;
  const oppositeNormal = normal - 2;
  const openLeaf = doorBounds[2];
  assert.ok(exteriorSide(edge) === 'negative' ? openLeaf[normal+1] > .8 : openLeaf[oppositeNormal+1] < -.8);
  for (const leaf of leaves) leaf.children[0].userData.action();
  scene.tick(.24);
  assert.notDeepEqual(scene.obstacles,closed);
  scene.tick(1.00);
  assert.equal(updates,4);
  assert.deepEqual(scene.obstacles,closed);
  const toggle = leaves[0].children[0].userData.action;
  toggle();
  scene.tick(.50);
  const angle = leaves[0].rotation.y;
  assert.ok(Math.abs(angle) > .2 && Math.abs(angle) < 1.2);
  toggle();
  assert.equal(leaves[0].rotation.y, angle);
  scene.tick(.10);
  assert.ok(Math.abs(leaves[0].rotation.y) < Math.abs(angle));
  scene.tick(1);
  assert.deepEqual(scene.obstacles,closed);
}

const returnWall = {id:'return', type:'wall', axis:'z', x:-1, z:1, length:2};
const nearWall = {...door, x:.05};
assert.equal(snapEdge(nearWall,[returnWall]).x,0);
assert.equal(snapEdge(nearWall,[returnWall],true).x,.05);

const windowEdge = {...door, type:'window'};
const window = boundaries(T,[windowEdge]).root.children[0];
assert.equal(window.children.filter(mesh => mesh.material.isMeshBasicMaterial).length, 0);
assert.ok(window.children.some(mesh => mesh.material.transparent && mesh.material.opacity < .2));
globalThis.indexedDB = {open:() => ({})};
const {validate} = await import('../js/storage/layouts.js');
const layout = validate({schemaVersion:1,id:'test',objects:[],edges:[{...flipBoundary(door),length:2.5},windowEdge]});
assert.deepEqual(validate(JSON.parse(JSON.stringify(layout))),layout);
assert.equal(layout.edges[0].length,2.5);
assert.equal(exteriorSide(layout.edges[0]),'positive');
console.log('Entrance door direction, passage, JSON and transparent window passed');
