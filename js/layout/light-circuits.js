export const defaultCircuit='default';
export const emergencyCircuit='default-emergency';
export const circuitType=c=>c?.type==='ac'?'ac':c?.id===emergencyCircuit||c?.type==='emergency'?'emergency':'normal';
export function groupState(circuits,value){return circuits.length>0&&circuits.every(c=>c.on===value);}
export function assignmentIds(value){return [...new Set((Array.isArray(value)?value:[value]).filter(v=>typeof v==='string'&&v!==defaultCircuit&&v!==emergencyCircuit))];}
export function selectLamps(assignments, hits, id, shared=false){
 const eligible=hits.filter(k=>{const a=assignmentIds(assignments[k]);return a.includes(id)||!a.length||shared});
 const remove=eligible.length>0&&eligible.every(k=>assignmentIds(assignments[k]).includes(id));
 let changed=0;for(const k of eligible){const a=assignmentIds(assignments[k]);const next=remove?a.filter(v=>v!==id):[...new Set([...a,id])];if(next.length!==a.length)changed++;if(next.length)assignments[k]=next;else delete assignments[k];}
 return {changed,skipped:hits.length-eligible.length,remove};
}
export function normalizeLighting(f){const circuits=(Array.isArray(f.lightCircuits)?f.lightCircuits:[]).filter(c=>c&&typeof c.id==='string').map(c=>({id:c.id,name:String(c.name||'照明').slice(0,60),on:c.on!==false,type:circuitType(c),paperColor:/^#[0-9a-f]{6}$/i.test(c.paperColor||'')?c.paperColor:'#ffffff'}));if(!circuits.some(c=>c.id===defaultCircuit))circuits.unshift({id:defaultCircuit,name:'一般照明',on:!f.lightsOff,type:'normal'});if(!circuits.some(c=>c.id===emergencyCircuit))circuits.push({id:emergencyCircuit,name:'其他緊急照明',on:false,type:'emergency'});const ids=new Set(circuits.map(c=>c.id));return {lightCircuits:circuits,lightAssignments:Object.fromEntries(Object.entries(f.lightAssignments||{}).map(([k,v])=>[k,assignmentIds(v).filter(id=>ids.has(id))]).filter(([k,v])=>v.length)),lightPanels:(Array.isArray(f.lightPanels)?f.lightPanels:[]).filter(p=>p&&typeof p.edge==='string').map(p=>({id:String(p.id),name:String(p.name||"電燈開關"),edge:p.edge,offset:Math.max(-1,Math.min(1,Number(p.offset)||0)),side:p.side===-1?-1:1,height:Math.max(.3,Math.min(2.2,Number(p.height)||1.2)),orientation:p.orientation==='vertical'?'vertical':'horizontal',full:p.full!==false,keys:(Array.isArray(p.keys)?p.keys:[]).slice(0,4).filter(k=>ids.has(k))})).filter(p=>p.keys.length)};}
export function lampOn(f,id,kind){const a=assignmentIds(f.lightAssignments?.[id]);if(kind==='roundVent')return a.some(id=>f.lightCircuits?.some(c=>c.id===id&&c.type==='ac'&&c.on));return (a.length?a:[kind==='emergency'?emergencyCircuit:defaultCircuit]).some(id=>f.lightCircuits?.find(c=>c.id===id)?.on??!f.lightsOff);}
export function allOff(f){return f.lightCircuits?.length?f.lightCircuits.every(c=>!c.on):!!f.lightsOff;}
export function panelPosition(p,e){const t=p.offset*e.length/2;return {x:e.x+(e.axis==='x'?t:p.side*.075),z:e.z+(e.axis==='z'?t:p.side*.075),angle:e.axis==='x'?(p.side===1?0:Math.PI):(p.side===1?Math.PI/2:-Math.PI/2)};}
