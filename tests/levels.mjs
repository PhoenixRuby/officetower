import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {editFloor,floorsOf,packFloors,storyHeight,verticalFits,verticalInRect} from '../js/layout/levels.js';
import {floorStack,verticalModules} from '../js/environment/vertical-modules.js';

globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
const box={id:'box',type:'paperCarton',x:-3,z:0,rotation:0};
const legacy={id:'levels',name:'Levels',schemaVersion:1,objects:[box]};
assert.equal(floorsOf(validate(legacy)).length,1);

const elevator=verticalInRect('elevator','lift',[-1,-1,1,1]);
const stairs=verticalInRect('stairs','stairs',[2,-1,4,1]);
const draft=editFloor({...legacy,upperFloors:[{level:1,objects:[box]}],verticals:[elevator,stairs]},1);
const project=validate(packFloors(draft));
assert.deepEqual(validate(JSON.parse(JSON.stringify(project))),project);
assert.equal(floorsOf(project)[1].objects[0].id,box.id);
assert.deepEqual(floorsOf(project).map(floor=>floor.level),[0,1]);
assert.equal(verticalFits({...elevator,x:-3},floorsOf(project),project.verticals),false);
assert.equal(verticalFits({...elevator,x:3},floorsOf(project),project.verticals),false);
assert.throws(()=>validate({...project,upperFloors:[{...project.upperFloors[0],level:2}]}));

const visits=[];
for(const level of [0,1]){
  const modules=verticalModules(T,project.verticals,level,2,(target,source)=>visits.push([target,source.id]));
  assert.deepEqual(modules.obstacles,[[-1,-1,1,1],[2,-1,4,1]]);
  for(const module of modules.root.children)module.children.find(item=>item.userData.action).userData.action();
  modules.dispose();
}
assert.deepEqual(visits,[[1,'lift'],[1,'stairs'],[0,'lift'],[0,'stairs']]);
const stack=floorStack(T,floorsOf(project),1);
const positions=stack.root.geometry.getAttribute('position');
assert.ok(positions.count>0);
assert.ok(Array.from({length:positions.count},(_,i)=>positions.getY(i)).every(y=>Math.abs(y+storyHeight)<1e-6));
stack.dispose();
console.log('Multi-floor JSON, shaft fit, adjacent-floor actions and overview outlines passed');

// Independent floor footprints may differ, provided the shared core fits.
const {facilityCoverage,floorElevation}=await import('../js/layout/levels.js');
const different=structuredClone(project);
different.upperFloors[0].floorCells=different.upperFloors[0].floorCells.filter(k=>k!=='0,2');
assert.notDeepEqual(different.floorCells,different.upperFloors[0].floorCells);
assert.doesNotThrow(()=>validate(different));
assert.ok(facilityCoverage(elevator,floorsOf(different)).every(f=>f.covered&&f.clear));
assert.equal(floorElevation(2),6.4);
console.log('Independent footprints and shared coordinate coverage passed');
