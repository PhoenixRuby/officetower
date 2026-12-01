export function meetingFrameWidth(e){ const v=Number(e.frameWidth ?? .2); return Math.min(Math.max(.01,(e.length-.24)/2),Math.max(.01,Math.min(.5,Number.isFinite(v)?v:.2))); }
// Local +Z is the corridor side; viewed from there, local -X is left.
export function meetingDoorPose(e){
 const face=e.roomFace==='reverse'?-1:1;
 const side=(e.hinge==='right'?1:-1)*face;
 const normal=(e.swing==='out'?1:-1)*face;
 const frame=.04, radius=Math.max(.01,e.length-2*frame-.01);
 return {inset:Math.max(0,Math.min(.12,Number(e.leafInset ?? .04)||0)),leafFrame:meetingFrameWidth(e),face,side,normal,radius,frame,hingeX:side*(e.length/2-frame-.005),angle:side*normal*Math.PI/2,readerSide:(e.reader==='left'?-1:1)*face};
}
