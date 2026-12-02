import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {subtractRegions,buildingStories,facadeSections,dynamicBuilding} from '../js/environment/dynamic-building.js';
const area=r=>r.reduce((s,[a,b,c,d])=>s+(c-a)*(d-b),0);
assert.equal(area(subtractRegions([[0,0,4,4]],[[1,1,3,3]])),12);
const floors=[{level:0,floorCells:['0,0','1,0']},{level:1,floorCells:['1,0','2,0']}];
const p=buildingStories(floors);assert.ok(area(p[0].roof)>0);assert.ok(area(p[1].overhang)>0);assert.ok(Math.abs(area(p[0].roof)-area(p[1].overhang))<1e-6);
assert.deepEqual(facadeSections([0,0,4,0],[{type:'window',axis:'x',x:2,z:0,length:2}]).map(s=>s.type),['wall','window','wall']);
const model=dynamicBuilding(T,floors,1);assert.equal(model.full.children.length,2);assert.equal(model.cutaway.children.length,2);model.dispose();
console.log('dynamic building tests passed');
const m=dynamicBuilding(T,floors,1);for(const group of m.full.children){const facade=group.children.find(o=>o.geometry?.attributes.panelKind);const p=facade.geometry.attributes.position,k=facade.geometry.attributes.panelKind;for(let i=0;i<p.count;i++)if([3,4,5].includes(k.getX(i)))assert.ok(p.getY(i)<=0&&p.getY(i)>=-.60001);const slab=group.children[0];assert.ok(Math.abs(slab.scale.y-.6)<1e-8);assert.ok(Math.abs(facade.position.y-slab.position.y-.3)<1e-8);}m.dispose();

const roofModel=dynamicBuilding(T,floors,1);for(const group of roofModel.full.children){const trim=group.children.at(-1).children.find(o=>o.geometry?.attributes.panelKind);assert.ok(trim);const p=trim.geometry.attributes.position,k=trim.geometry.attributes.panelKind;let min=Infinity,max=-Infinity;for(let i=0;i<p.count;i++)if(k.getX(i)===3){min=Math.min(min,p.getY(i));max=Math.max(max,p.getY(i));}assert.ok(min>=-.6&&max>=1.04&&max<=1.08); }roofModel.dispose();
// All physical floors, including legacy placeholders, use the same trim datum.
const {displayBuildingSettings,exteriorFloors,storyHeight}=await import('../js/layout/levels.js');
const legacy=[{level:0,floorCells:['0,0','1,0'],objects:[],edges:[]}];
const unified=dynamicBuilding(T,exteriorFloors(legacy,displayBuildingSettings(legacy,null,true)),0);
const datums=unified.full.children.map(g=>g.children.find(o=>o.geometry?.attributes.panelKind).position.y);
assert.equal(datums.length,1);for(let i=1;i<datums.length;i++)assert.ok(Math.abs(datums[i]-datums[i-1]-storyHeight)<1e-8);
const last=unified.full.children.at(-1),roofTrim=last.children.at(-1).children.find(o=>o.geometry?.attributes.panelKind);
assert.equal(roofTrim.position.y,storyHeight);const rp=roofTrim.geometry.attributes.position,rk=roofTrim.geometry.attributes.panelKind;
assert.ok(Array.from({length:rp.count},(_,i)=>i).some(i=>rk.getX(i)===3&&rp.getY(i)>1));unified.dispose();
const placeholderFloors=[{...floors[0],placeholder:true},floors[1]];
const windowsModel=dynamicBuilding(T,placeholderFloors,1);
const windowFace=windowsModel.full.children[0].children.find(o=>o.geometry?.attributes.panelKind);
const wp=windowFace.geometry.attributes.position,wk=windowFace.geometry.attributes.panelKind,uv=windowFace.geometry.attributes.facade;
const ys=[];for(let i=0;i<wp.count;i++)if(wk.getX(i)===10){ys.push(wp.getY(i));assert.ok(uv.getY(i)>=0&&uv.getY(i)<=1.00001);}
assert.equal(Math.min(...ys),0);assert.ok(Math.abs(Math.max(...ys)-2.6)<1e-6);
assert.ok(windowFace.material.fragmentShader.includes('floor(seed*6.)/5.'));
windowsModel.dispose();

const overview=dynamicBuilding(T,floors,1,[],true);
const activeBase=overview.cutaway.children.at(-1);
const activeTrim=activeBase.children.find(o=>o.geometry?.attributes.panelKind);
assert.ok(activeTrim);assert.equal(activeTrim.position.y,0);
assert.ok(!activeBase.children.some(o=>o.isGroup));
assert.ok(Array.from(activeTrim.geometry.attributes.panelKind.array).every(k=>k!==10));
assert.ok(activeBase.children.some(o=>Math.abs(o.scale.y-.6)<1e-8));
const nightShader=overview.full.children[0].children.find(o=>o.geometry?.attributes.panelKind).material.fragmentShader;
assert.ok(nightShader.includes('vec3(.002,.002,.001),night'));
assert.ok(nightShader.includes('color=mix(baseGlass,curtain,blind)'));
overview.dispose();
const allConfigured=dynamicBuilding(T,[{...floors[0],placeholder:false},{...floors[1],placeholder:false}],1);
for(const group of allConfigured.full.children){const facade=group.children.find(o=>o.geometry?.attributes.panelKind);assert.ok(Array.from(facade.geometry.attributes.panelKind.array).every(k=>k!==10));}
allConfigured.dispose();
