import {rect} from './floor-grid.js';
export function basicProject(id){
 const floorCells=['2,1'],[a,b,A,B]=rect(floorCells[0]);
 const ceiling={};for(let row=-40;row<45;row++)for(let col=-40;col<45;col++){const x=(-5+2*(col+.5))/3,z=(-5+2*(row+.5))/3;if(x>=a&&x<=A&&z>=b&&z<=B)ceiling[`${col},${row}`]='tile';}
 return {schemaVersion:1,id,name:'基本辦公室',floorCells,objects:[{id:'desk-001',type:'officeDesk',variant:'right',x:(a+A)/2,z:(b+B)/2-.8,rotation:0,parts:{laptop:{hidden:true},cabinet:{hidden:true}}}],edges:[],ceiling,carpetPosition:{x:a,z:b}};
}
