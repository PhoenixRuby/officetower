import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {cameraController} from '../js/core/camera.js';
import {carpet} from '../js/environment/carpet.js';
import {config as c} from '../js/config.js';
import {initial} from '../js/layout/floor-grid.js';

const elements = new Map();
const element = () => Object.assign(new EventTarget(), {
  focus() {}, setPointerCapture() {}, classList:{toggle() {}}
});
globalThis.window = element();
globalThis.document = Object.assign(element(), {
  body:element(),
  querySelector(selector) {
    if (selector === 'dialog[open]') return null;
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }
});
const canvas = element();
const camera = new T.PerspectiveCamera();
const controls = cameraController(T,camera,canvas);
assert.ok(camera.position.x>(c.bounds.minX+c.bounds.maxX)/2);
function drag(surface, dy) {
  for (const [type,y] of [['pointerdown',0],['pointermove',dy],['pointerup',dy]]) {
    surface.dispatchEvent(Object.assign(new Event(type), {pointerId:1, clientX:0, clientY:y}));
  }
}
const direction = () => camera.getWorldDirection(new T.Vector3());
drag(canvas,-500);
assert.ok(camera.position.y < 0 && direction().y > .9);
assert.equal(carpet(T).material.side,T.FrontSide);
controls.reset();
assert.ok(camera.position.y > 0 && direction().y < 0);
controls.setMode('third');
assert.ok(Math.abs(direction().y) < 1e-8);
const ball = document.querySelector('#ball');
const followPosition = camera.position.clone();
drag(ball,-800);
assert.ok(direction().y > .3);
assert.ok(camera.position.equals(followPosition));
drag(ball,1600);
assert.ok(direction().y < -.3);
controls.setMode('walk');
assert.ok(direction().y < -.3);
c.bounds.cells=initial();
c.bounds.doorTiles=[[-8.5,-.5,-7.5,.5]];
controls.reset();
controls.move(-2);
assert.ok(controls.player.x < -7.5 && controls.player.x > -8.5);
controls.move(-2);
assert.ok(controls.player.x >= -8.5);
controls.setMode('overview');
controls.setOverviewBuilding(true);
camera.fov=55;camera.aspect=1.5;camera.updateProjectionMatrix();camera.updateMatrixWorld();
for(const x of [-7.5,6])for(const z of [-4,5.5])for(const y of [-20,0]){
  const p=new T.Vector3(x,y,z).project(camera);
  assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,'the full building fits the initial city overview');
}
drag(canvas,-600);
assert.equal(controls.lookingBelowOffice,true);
console.log('Overview orbit and third-person look angles passed');

controls.setExteriorView(true);
assert.ok(Math.abs(direction().y)<.1);
assert.ok(camera.position.y>0 && camera.position.y< c.ceiling);
const before=camera.position.clone();
for(const [type,x,y] of [['pointerdown',0,0],['pointermove',100,60],['pointerup',100,60]])canvas.dispatchEvent(Object.assign(new Event(type),{pointerId:2,button:2,clientX:x,clientY:y}));
assert.ok(camera.position.distanceTo(before)>1);
const moved=camera.position.clone();controls.tick(.016);assert.ok(camera.position.distanceTo(moved)<1e-8);
controls.reset();assert.ok(camera.position.distanceTo(before)<1e-8);
controls.setExteriorView(false);assert.ok(direction().y<-.3);
console.log('Exterior default, persistent pan and reset passed');

// Independent persistent presets, including pan and orbit.
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
controls.setExteriorView(true);controls.move(.8,.6);drag(canvas,35);
const exteriorSaved=camera.position.clone();assert.equal(controls.savePreset('exterior'),true);
controls.setExteriorView(false);controls.move(.4,.2);const overviewSaved=camera.position.clone();assert.equal(controls.savePreset('overview'),true);
assert.equal(controls.savePreset('exterior'),false);controls.reset();assert.ok(camera.position.distanceTo(overviewSaved)<1e-8);
controls.setExteriorView(true);assert.ok(camera.position.distanceTo(exteriorSaved)<1e-8);
const reloadedCamera=new T.PerspectiveCamera();const reloaded=cameraController(T,reloadedCamera,element());reloaded.setOverviewBuilding(true);reloaded.setExteriorView(true);assert.ok(reloadedCamera.position.distanceTo(exteriorSaved)<1e-8);
assert.equal(reloaded.clearPreset('exterior'),true);assert.equal(reloaded.hasPreset('exterior'),false);assert.equal(reloaded.hasPreset('overview'),true);
console.log('Independent camera presets and reload passed');
controls.setMode('walk');controls.setObstacles([]);controls.reset();
const press=(type,code,key)=>window.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code,key}));
assert.equal(controls.getSettings().runMode,'double');press('keydown','KeyW','Process');controls.tick(.05);press('keyup','KeyW','Process');press('keydown','KeyW','Process');controls.tick(.05);assert.equal(controls.running,true);press('keyup','KeyW','Process');controls.tick(.05);assert.equal(controls.running,false);controls.setSettings({...controls.getSettings(),runMode:'shift'});
const start=controls.player;press('keydown','KeyW','w');controls.tick(.05);const walkDist=Math.hypot(controls.player.x-start.x,controls.player.z-start.z);press('keydown','ShiftLeft','Shift');const beforeRun=controls.player;controls.tick(.05);const runDist=Math.hypot(controls.player.x-beforeRun.x,controls.player.z-beforeRun.z);assert.ok(walkDist>0);assert.ok(Math.abs(runDist/walkDist-1.8)<.001);assert.equal(controls.running,true);press('keyup','ShiftLeft','Shift');controls.tick(.05);assert.equal(controls.running,false);press('keyup','KeyW','w');console.log('Shift running passed');
// Mouse look must not translate the player; modifier snapshot repairs missed Shift release.
const mouse=(shiftKey=false)=>document.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:25,movementY:0,shiftKey}));
document.pointerLockElement=canvas;document.dispatchEvent(new Event('pointerlockchange'));
const still=controls.player;mouse();controls.tick(.05);assert.equal(controls.player.x,still.x);assert.equal(controls.player.z,still.z);
press('keydown','KeyW','w');press('keydown','ShiftLeft','Shift');controls.tick(.05);assert.equal(controls.running,true);mouse(false);controls.tick(.05);assert.equal(controls.running,false);press('keyup','KeyW','w');
const stopped=controls.player;mouse();controls.tick(.05);assert.equal(controls.player.x,stopped.x);assert.equal(controls.player.z,stopped.z);
press('keydown','KeyW','w');document.pointerLockElement=null;document.dispatchEvent(new Event('pointerlockchange'));const unlocked=controls.player;controls.tick(.05);assert.equal(controls.player.x,unlocked.x);assert.equal(controls.player.z,unlocked.z);
console.log('Mouse look, missed Shift release and pointer-lock reset passed');

assert.equal(controls.paused,true);assert.equal(document.querySelector("#standby").hidden,false);
press("keydown","Escape","Escape");assert.equal(controls.paused,false);assert.equal(document.querySelector("#standby").hidden,true);
console.log("First pointer unlock enters standby; next Escape resumes passed");
