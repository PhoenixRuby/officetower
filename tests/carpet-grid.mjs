import assert from 'node:assert/strict';
import {config as c} from '../js/config.js';
import {bounds,initial} from '../js/layout/floor-grid.js';
assert.equal(c.carpetTile,.5);
assert.equal(1.25/c.carpetTile,2.5);
assert.equal(c.tile,2/3);
for(const keys of [initial(),[...initial(),'-1,0','0,-1']]){
 const b=bounds(keys);
 for(const [min,origin] of [[b.minX,c.carpetOrigin.x],[b.minZ,c.carpetOrigin.z]]){
  const first=origin+Math.ceil((min-origin)/c.carpetTile)*c.carpetTile;
  assert.ok(first>=min-1e-9&&first<min+c.carpetTile);
  assert.equal((first-origin)/c.carpetTile,Math.round((first-origin)/c.carpetTile));
 }
}
console.log('carpet grid passed');
