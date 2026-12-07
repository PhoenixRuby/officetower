import {rect} from './floor-grid.js';
export function basicProject(id){
 const floorCells=['2,1'],[a,b,A,B]=rect(floorCells[0]);
 const ceiling={};for(let row=-40;row<45;row++)for(let col=-40;col<45;col++){const x=-5/3+.64*(col+.5),z=-5/3+.64*(row+.5);if(x>=a&&x<=A&&z>=b&&z<=B)ceiling[`${col},${row}`]='tile';}
 return {schemaVersion:1,id,name:'基本辦公室',floorCells,objects:[{id:'desk-001',type:'officeDesk',variant:'right',x:(a+A)/2,z:(b+B)/2-.8,rotation:0,parts:{laptop:{hidden:true},cabinet:{hidden:true}}}],edges:[],ceiling,ceilingGridColor:"#e5e5e2",ceilingSize:{x:.64,z:.64},carpetPosition:{x:a,z:b}};
}

export function namedProject(template,id,makeId){
 if(!template)return basicProject(id);
 const n=template.startsWith('30')?30:template.startsWith('10')||template==='標準開放式樓層'?10:5;
 const cols=n===5?3:n===10?4:6, rows=n===5?2:n===10?3:5;
 const r=basicProject(id);r.name=template;r.floorCells=Array.from({length:cols*rows},(_,i)=>`${i%cols},${Math.floor(i/cols)}`);r.objects=[];r.edges=[];r.ceiling={};
 const [a,b]=rect('0,0'),[,,A,B]=rect(`${cols-1},${rows-1}`);
 const edge=(type,axis,lo,hi,at,extra={})=>{if(hi-lo>20){const mid=(lo+hi)/2;edge(type,axis,lo,mid,at,extra);edge(type,axis,mid,hi,at,extra);return;}r.edges.push({id:makeId(),type,axis,length:hi-lo,x:axis==='x'?(lo+hi)/2:at,z:axis==='z'?(lo+hi)/2:at,...extra});};
 edge('window','x',a,A,b,{floorSide:'negative'});edge('wall','z',b,B,a);edge('window','z',b,B,A,{floorSide:'positive'});
 edge('wall','x',a,a+1,B);edge('door','x',a+1,a+2.4,B,{floorSide:'positive'});edge('wall','x',a+2.4,A,B);
 const per=n===5?5:n===10?5:10;
 for(let i=0;i<n;i++){const row=Math.floor(i/per),col=i%per;r.objects.push({id:makeId(),type:'officeDesk',variant:col%2?'left':'right',x:a+1.1+col*1.45+(n===30&&col>=5?1.1:0),z:b+.8+row*3.3,rotation:0});}
 for(const [type,x,z] of [['copier',a+.55,B-1.1],['shredder',a+3.1,B-.65]])r.objects.push({id:makeId(),type,x,z,rotation:0});
 if(n>5){const x=A-(n===30?5:4),z=B-(n===30?4.5:3.5);edge('meetingGlass','x',x,A,z);edge('meetingGlass','z',z,z+.5,x);edge('meetingDoor','z',z+.5,z+1.5,x,{hinge:'left',swing:'in',label:'會議室'});edge('meetingGlass','z',z+1.5,B,x);}
 for(let j=-40;j<60;j++)for(let i=-40;i<60;i++){const x=-5/3+.64*(i+.5),z=-5/3+.64*(j+.5);if(x>a&&x<A&&z>b&&z<B)r.ceiling[`${i},${j}`]=i%4===0&&j%4===0?'lamp':'tile';}
 r.carpetPosition={x:a,z:b};return r;
}
