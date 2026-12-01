import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {normalizeScenery,sceneryBackground,sceneryOptions,windowExposure} from '../js/environment/scenery.js';

const background=sceneryBackground(T);
const {uniforms}=background.mesh.material;
assert.deepEqual(sceneryOptions,['city','mountains']);
for(const [index,name] of sceneryOptions.entries()){
  background.configure(name,'day');
  assert.equal(uniforms.preset.value,index);
  assert.equal(uniforms.night.value,0);
}
assert.equal(normalizeScenery('unknown'),'city');
background.configure('city','night');
assert.equal(uniforms.night.value,1);
background.setOverview(false);
const full=uniforms.strength.value;
background.setOverview(true);
assert.ok(uniforms.strength.value<full);
assert.equal(background.mesh.material.depthWrite,false);
assert.equal(background.mesh.material.depthTest,false);
const camera=new T.PerspectiveCamera(52,1.8,.05,40);
camera.rotation.y=.3;
camera.position.set(.5,1.6,.6);
camera.updateMatrixWorld();
background.mesh.onBeforeRender(null,null,camera);
assert.ok(uniforms.cameraWorld.value.equals(camera.matrixWorld));
assert.ok(uniforms.inverseProjection.value.equals(camera.projectionMatrixInverse));
const windows=[{type:'window',axis:'x',x:0,z:0,length:4}];
background.configure('city','day',windows);
background.mesh.onBeforeRender(null,null,camera);
assert.equal(uniforms.cityVisibility.value,1);
background.setOverview(false);
background.mesh.onBeforeRender(null,null,camera);
assert.equal(uniforms.cityVisibility.value,1);
camera.position.z=4;
camera.updateMatrixWorld();
background.mesh.onBeforeRender(null,null,camera);
assert.equal(uniforms.cityVisibility.value,0);
background.setViewer({x:0,z:.8});
background.mesh.onBeforeRender(null,null,camera);
assert.equal(uniforms.cityVisibility.value,1);
background.setViewer(null);
assert.equal(windowExposure(windows,12,0),0);
assert.ok(windowExposure(windows,0,1.4)>0 && windowExposure(windows,0,1.4)<1);
assert.equal(normalizeScenery('park'),'city');
assert.equal(normalizeScenery('sea'),'city');

globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
for(const scenery of sceneryOptions){
  const layout=validate({schemaVersion:1,id:'sky',objects:[],scenery,sky:'night'});
  assert.equal(layout.scenery,scenery);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(layout))),layout);
}
console.log('Two scenery presets, window proximity, overview and layout round-trip passed');
