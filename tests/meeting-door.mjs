import assert from 'node:assert/strict';
import {meetingDoorPose} from '../js/layout/meeting-door.js';
for(const axis of ['x','z'])for(const roomFace of ['normal','reverse'])for(const hinge of ['left','right'])for(const swing of ['in','out']){
 const p=meetingDoorPose({axis,roomFace,hinge,swing,length:.9,reader:'left'});
 const face=roomFace==='reverse'?-1:1;
 assert.equal(p.side*face,hinge==='left'?-1:1);
 assert.equal(Math.sign(p.side*Math.sin(p.angle))*face,swing==='in'?-1:1);
 assert.equal(p.readerSide*face,-1);
}
console.log('meeting door: 16 combinations passed');
