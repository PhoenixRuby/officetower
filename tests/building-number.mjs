import assert from 'node:assert/strict';
import {buildingSettings,exteriorFloors,editFloor,packFloors} from '../js/layout/levels.js';
const p={schemaVersion:1,id:'x',name:'x',objects:[],floorCells:['0,0'],buildingSettings:{first:8,total:10}};
const d=editFloor(p,0);assert.deepEqual(packFloors(d).buildingSettings,p.buildingSettings);
const f=exteriorFloors([{level:0,objects:[{id:'desk'}],floorCells:['0,0']}],p.buildingSettings);
assert.equal(f.length,10);assert.equal(f[7].level,0);assert.equal(f[7].objects.length,1);assert.equal(f[0].objects.length,0);assert.equal(f[9].level,2);assert.throws(()=>buildingSettings({first:8,total:8},2));
const {displayBuildingSettings,storyHeight}=await import('../js/layout/levels.js');
const legacy=[{level:0,objects:[],floorCells:['0,0'],edges:[]}];
const settings=displayBuildingSettings(legacy,null,true);assert.deepEqual(settings,{first:1,total:1});
const stories=exteriorFloors(legacy,settings);assert.equal(stories.length,1);assert.equal(stories[0].level,0);assert.equal(stories.at(-1).level,0);for(let i=1;i<stories.length;i++)assert.ok(Math.abs((stories[i].level-stories[i-1].level)*storyHeight-3.2)<1e-8);

assert.equal(exteriorFloors(legacy,displayBuildingSettings(legacy,{first:1,total:7},true)).length,7);
assert.equal(exteriorFloors(legacy,{first:7,total:7})[6].level,0);
assert.deepEqual(displayBuildingSettings(legacy,null,false),{first:1,total:1});
