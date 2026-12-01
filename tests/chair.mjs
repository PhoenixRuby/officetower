import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {deskFactory} from '../js/models/office-desk.js';
import {partMover} from '../js/core/part-collision.js';
import {applyChairSettings} from '../js/models/chair.js';

const factory = deskFactory(T);
const spec = {id:'test',variant:'left',x:0,z:0,rotation:0};
const chair = parts => factory.create({...spec,parts}).root.children.find(o=>o.userData.movablePart==='chair');
const model = chair();
assert.notEqual(model,chair());
assert.equal(model.children[0].geometry,chair().children[0].geometry);
const casters=model.children.filter(o=>o.name==='swivel caster');
assert.equal(casters.length,5);
assert.equal(casters.flatMap(c=>c.getObjectByName('rolling axle').children).filter(o=>o.name==='black twin caster').length,10);
assert.equal(model.children.filter(o=>o.name==='curved lumbar slat').length,4);
const arms = model.children.filter(o=>o.name==='rounded black arm pad');
assert.equal(arms.length,2);
for(const arm of arms) assert.ok(new T.Box3().setFromObject(arm).max.y < .67);
const bounds = new T.Box3().setFromObject(model);
assert.ok(Math.abs(bounds.min.y)<1e-6 && bounds.max.y>1.29 && bounds.max.y<1.32);
assert.ok(model.getObjectByName('tensioned mesh back').material.transparent);
model.traverse(part => {
  if(!part.isMesh) return;
  assert.ok(part.geometry.attributes.position.array.every(Number.isFinite));
  if(part.material.map) assert.ok(part.geometry.attributes.uv);
});
const frame=model.getObjectByName('closed white back frame');
const edges=new Map(), triangles=frame.geometry.index.array;
for(let i=0;i<triangles.length;i+=3) {
  const [a,b,c]=triangles.slice(i,i+3);
  for(const [x,y] of [[a,b],[b,c],[c,a]]) {
    const key=x<y?`${x}:${y}`:`${y}:${x}`;
    edges.set(key,(edges.get(key)??0)+1);
  }
}
assert.ok([...edges.values()].every(count=>count===2),'back frame forms a continuous closed surface');
assert.ok(model.getObjectByName('polished base spoke').material.isMeshMatcapMaterial);
const move=partMover(T,[model]);
move(model,model.position.clone().add(new T.Vector3(.2,0,0)));
assert.ok(casters.every(c=>Math.abs(c.rotation.y-Math.PI/2)<1e-8));
assert.ok(casters.every(c=>Math.abs(c.getObjectByName('rolling axle').rotation.x)>0));
move(model,model.position.clone(),Math.PI/4);
assert.equal(new Set(casters.map(c=>c.rotation.y.toFixed(2))).size,5);
assert.equal(chair({chair:{hidden:true}}),undefined);
const low=chair({chair:{headrest:false,seatHeight:.42}});
const high=chair({chair:{headrest:true,seatHeight:.55}});
assert.equal(low.getObjectByName('curved padded headrest'),undefined);
assert.ok(high.getObjectByName('curved padded headrest'));
assert.ok(Math.abs(high.getObjectByName('seat cushion').position.y-low.getObjectByName('seat cushion').position.y-.13)<1e-8);
assert.equal(low.getObjectByName('swivel caster').position.y,high.getObjectByName('swivel caster').position.y);
assert.ok(high.getObjectByName('telescoping piston').scale.y>low.getObjectByName('telescoping piston').scale.y);
applyChairSettings(low,{headrest:true,seatHeight:.49});
assert.ok(low.getObjectByName('curved padded headrest'));
const slab=new T.Mesh(new T.BoxGeometry(.16,.025,.4));
slab.position.set(.29,.701,1.02);
const moveInTightSpace=partMover(T,[low,slab]);
assert.ok(!moveInTightSpace.adjust(low,()=>applyChairSettings(low,{seatHeight:.55}),()=>applyChairSettings(low,{seatHeight:.49})));
assert.equal(low.getObjectByName('seat cushion').position.y,model.getObjectByName('seat cushion').position.y);

globalThis.indexedDB={open:()=>({})};
const {validateParts}=await import('../js/storage/layouts.js');
const saved=validateParts({chair:{headrest:false,seatHeight:.53}});
assert.equal(saved.chair.headrest,false);
assert.equal(saved.chair.seatHeight,.53);
console.log('Chair geometry, floor contact, arm clearance and layout passed');
