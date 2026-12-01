// Local +Z is the corridor side; viewed from there, local -X is left.
export function meetingDoorPose(e){
 const face=e.roomFace==='reverse'?-1:1;
 const side=(e.hinge==='right'?1:-1)*face;
 const normal=(e.swing==='out'?1:-1)*face;
 const radius=Math.max(.01,e.length-.06);
 return {face,side,normal,radius,hingeX:side*(e.length/2-.025),angle:side*normal*Math.PI/2,readerSide:(e.reader==='left'?-1:1)*face};
}
