import assert from 'node:assert/strict';
import {ceilingGridColor} from '../js/environment/ceiling.js';
import {basicProject} from '../js/layout/project-template.js';
globalThis.indexedDB={open:()=>({})};
const {validate}=await import('../js/storage/layouts.js');
assert.equal(ceilingGridColor(), '#e5e5e2');
assert.equal(ceilingGridColor('bad'), '#e5e5e2');
assert.equal(validate({...basicProject('test'),ceilingGridColor:'#ABCDEF'}).ceilingGridColor,'#abcdef');
console.log('ceiling color tests passed');

const {ceilingDayPalette}=await import('../js/environment/ceiling.js');
assert.deepEqual(ceilingDayPalette(true),{tile:0xb8b8b8,railScale:1});
assert.deepEqual(ceilingDayPalette(false),{tile:0xffffff,railScale:.82});
