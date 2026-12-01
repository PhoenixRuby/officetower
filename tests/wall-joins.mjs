import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {boundaries} from '../js/environment/windows.js';
import {snapEdge} from '../js/layout/edges.js';

for (const xSign of [-1, 1]) for (const zSign of [-1, 1]) {
  const horizontal = {id:'h', type:'wall', axis:'x', x:xSign, z:0, length:2};
  const looseVertical = {id:'v', type:'wall', axis:'z', x:.1, z:zSign, length:2};
  const vertical = snapEdge(looseVertical,[horizontal]);
  assert.equal(vertical.x, 0);
  const joined = boundaries(T,[horizontal,vertical]);
  const infills = joined.root.children.filter(child => child.isMesh);
  assert.equal(infills.length,1);
  const [horizontalMesh, verticalMesh] = joined.root.children.filter(child => child.isGroup)
    .map(group => group.children[0]);
  assert.ok(horizontalMesh.material[4].color.r > verticalMesh.material[4].color.r);
  assert.ok(infills[0].material[0].color.equals(verticalMesh.material[4].color));
  assert.ok(infills[0].material[4].color.equals(horizontalMesh.material[4].color));
  const [fill] = infills;
  assert.equal(fill.position.x,-xSign*.03);
  assert.equal(fill.position.z,-zSign*.03);
  assert.ok(joined.obstacles.some(([x,z,X,Z]) =>
    fill.position.x > x && fill.position.x < X && fill.position.z > z && fill.position.z < Z));
  assert.equal(boundaries(T,[horizontal,looseVertical]).root.children.filter(child=>child.isMesh).length, 0);
  assert.equal(boundaries(T,[horizontal,{...vertical,type:'door'}]).root.children.filter(child=>child.isMesh).length, 0);
}
console.log('Snapped perpendicular wall corners passed');
