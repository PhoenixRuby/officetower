import assert from 'node:assert/strict';
import {floorCorners} from '../js/layout/floor-corners.js';
for(const sx of [-1,1])for(const sz of [-1,1]){
 const a={type:'window',axis:'x',x:-sx*2,z:0,length:4,floorSide:sz>0?'positive':'negative'};
 const b={type:'wall',axis:'z',x:0,z:-sz*2,length:4,floorSide:sx>0?'positive':'negative'};
 assert.deepEqual(floorCorners([a,b]),[[0,0,sx,sz]]);
 assert.deepEqual(floorCorners([a]),[]);
 assert.deepEqual(floorCorners([{...a,keepFloor:true},b]),[]);
 assert.deepEqual(floorCorners([a,{...b,z:b.z+10}]),[]);
 assert.deepEqual(floorCorners([a,{...b,floorSide:sx>0?'negative':'positive'}]),[]);
}
console.log('floor corners: 20 assertions passed');
