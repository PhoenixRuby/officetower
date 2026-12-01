import assert from 'node:assert/strict';
import {defaultLayout} from '../js/layout/default-layout.js';
import {accessoryTypes} from '../js/models/seat-accessories.js';
globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
const objects=defaultLayout();const desk=objects.find(o=>o.type==='officeDesk');
const parts={laptop:{lidAngle:72,x:.1},chair:{hidden:true},cabinet:{rotation:15}};
for(const kind of Object.keys(accessoryTypes))for(let i=0;i<2;i++)parts[`${kind}-${i}`]={kind,x:.12,z:.3,rotation:37,surface:kind.startsWith('strip')&&i===1?'under':'top',hidden:i===1};
Object.assign(parts["monitor32-0"],{orientation:"portrait",stand:"arm",height:.14});desk.parts=parts;const d={schemaVersion:1,id:'test',objects};const a=validate(d);const b=validate(JSON.parse(JSON.stringify(a)));assert.deepEqual(a,b);const p=b.objects.find(o=>o.id===desk.id).parts;assert.equal(Object.keys(p).length,Object.keys(parts).length);for(const [k,v] of Object.entries(parts))for(const [field,value] of Object.entries(v))assert.equal(p[k][field],value,`${k}.${field}`);console.log('Accessory validation and JSON round-trip passed');
