import {rect} from './floor-grid.js';
export function basicProject(id){
 const floorCells=['2,1'],[a,b,A,B]=rect(floorCells[0]);
 const ceiling={};for(let row=-40;row<45;row++)for(let col=-40;col<45;col++){const x=-5/3+.64*(col+.5),z=-5/3+.64*(row+.5);if(x>=a&&x<=A&&z>=b&&z<=B)ceiling[`${col},${row}`]='tile';}
 return {schemaVersion:1,id,name:'基本辦公室',floorCells,objects:[{id:'desk-001',type:'officeDesk',variant:'right',x:(a+A)/2,z:(b+B)/2-.8,rotation:0,parts:{laptop:{hidden:true},cabinet:{hidden:true}}}],edges:[],ceiling,ceilingGridColor:"#e5e5e2",ceilingSize:{x:.64,z:.64},carpetPosition:{x:a,z:b}};
}
