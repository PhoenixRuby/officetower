import assert from 'node:assert/strict';
import {anchorCarpet,carpetPosition} from '../js/layout/carpet-position.js';
import {windowParts,overlap,cutsFloor} from '../js/layout/edges.js';
const d={};assert.deepEqual(anchorCarpet(d,'top-right',-25,25),{x:5.75,z:-3.75});assert.deepEqual(carpetPosition({carpetPosition:{x:5.75,z:-3.75},floorCells:['0,0']}),{x:5.75,z:-3.75});assert.deepEqual(windowParts(2.5,'max',.8),[.1,.8,.8,.8]);assert.equal(overlap({id:'a',type:'meetingDoor',axis:'x',x:1.5,z:0,length:1},[{id:'b',type:'meetingGlass',axis:'x',x:0,z:0,length:2}]),false);assert.equal(cutsFloor({type:'meetingDoor'}),false);console.log('carpet position and meeting joins passed');
