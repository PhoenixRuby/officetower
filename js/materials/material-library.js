export const patterns=['single','checker','stripe','random'];
export const kinds=['carpet','tile','wood'];
const hex=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():f;
export function normalizeMaterial(m){return {id:m.id,name:String(m.name||'自訂地材').slice(0,60),kind:kinds.includes(m.kind)?m.kind:'tile',a:hex(m.a,'#c6baa3'),b:hex(m.b,'#928675'),joint:hex(m.joint,'#77736d'),width:Math.max(10,Math.min(120,Number(m.width)||50)),depth:Math.max(10,Math.min(120,Number(m.depth)||50)),gap:Math.max(0,Math.min(10,Number(m.gap)||0)),pattern:patterns.includes(m.pattern)?m.pattern:'single'};}
export function normalizeLibrary(list){return Array.isArray(list)?[...new Map(list.filter(m=>m&&/^custom-[\w-]{1,80}$/.test(m.id)).slice(0,100).map(m=>[m.id,normalizeMaterial(m)])).values()]:[];}
export function getMaterial(d,id){return d.materialLibrary?.find(m=>m.id===id);}
export function saveMaterial(d,m){const list=normalizeLibrary(d.materialLibrary),v=normalizeMaterial(m),i=list.findIndex(a=>a.id===v.id);if(i<0){if(list.length>=100)throw Error('地材庫已滿');list.push(v)}else list[i]=v;d.materialLibrary=list;for(const r of d.groundRegions||[])if(r.material===v.id)r.size={x:v.width/100,z:v.depth/100};return v;}
export function cellColor(m,x,z){const mod=(n,k)=>((n%k)+k)%k;return (m.pattern==='checker'?mod(x+z,2):m.pattern==='stripe'?mod(x,2):m.pattern==='random'?mod(x*7+z*13+x*z,5)<2:0)?m.b:m.a;}
export function packMaterial(T,m){const rgb=c=>new T.Color(c).toArray();return [5,patterns.indexOf(m.pattern),m.gap/1000,kinds.indexOf(m.kind),...rgb(m.a),0,...rgb(m.b),0,...rgb(m.joint),0];}
