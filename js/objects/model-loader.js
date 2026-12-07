import versions from './model-versions.js';
// Loader for our static exporter subset only. External character assets retain their loaders.
const templates=new WeakMap();
export function parseStaticGLB(T,buffer){
 const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength||v.getUint32(16,true)!==0x4e4f534a)throw Error('Invalid static GLB');
 const end=20+v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,end-20)));if(v.getUint32(end+4,true)!==0x004e4942||end+8+v.getUint32(end,true)!==buffer.byteLength||j.asset.generator!=='Office static exporter 1')throw Error('Unsupported static GLB');
 const bin=end+8,geometries=new Map(),materials=new Map();
 function attr(i){const a=j.accessors[i],b=j.bufferViews[a.bufferView],C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType],size=({SCALAR:1,VEC2:2,VEC3:3})[a.type];if(!C||!size||b.buffer!==0||b.byteStride||a.sparse||a.normalized)throw Error('Unsupported accessor');return new T.BufferAttribute(new C(buffer,bin+(b.byteOffset||0)+(a.byteOffset||0),a.count*size),size);}
 function node(i){const n=j.nodes[i];let o;if(n.mesh!==undefined){const mesh=j.meshes[n.mesh];if(mesh.primitives.length!==1)throw Error('Unsupported primitive count');const p=mesh.primitives[0];if(p.mode!==undefined&&p.mode!==4)throw Error('Unsupported primitive');const attrs=[attr(p.attributes.POSITION),p.attributes.NORMAL===undefined?null:attr(p.attributes.NORMAL),p.indices===undefined?null:attr(p.indices),p.attributes.TEXCOORD_0===undefined?null:attr(p.attributes.TEXCOORD_0)];const key=attrs.map(a=>a?Array.from(a.array).join(','):'').join('|');let g=geometries.get(key);if(!g){g=new T.BufferGeometry();g.setAttribute('position',attrs[0]);if(attrs[1])g.setAttribute('normal',attrs[1]);if(attrs[2])g.setIndex(attrs[2]);if(attrs[3])g.setAttribute('uv',attrs[3]);g.userData.sharedChair=true;geometries.set(key,g);}const m=j.materials[p.material],k=JSON.stringify(m);let mat=materials.get(k);if(!mat){const f=m.pbrMetallicRoughness;mat=new T.MeshStandardMaterial({color:new T.Color().fromArray(f.baseColorFactor),roughness:f.roughnessFactor,metalness:f.metallicFactor,side:m.doubleSided?T.DoubleSide:T.FrontSide});materials.set(k,mat);}o=new T.Mesh(g,mat);}else o=new T.Group();o.name=n.name||'';if(n.extras)Object.assign(o.userData,n.extras);new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);for(const c of n.children||[])o.add(node(c));return o;}
 const roots=j.scenes[j.scene].nodes;if(roots.length!==1)throw Error('Unsupported roots');return node(roots[0]);
}
export async function prepareStaticModel(T,id,url){let cache=templates.get(T);if(!cache){cache=new Map();templates.set(T,cache);}if(!cache.has(id)){const pending=(async()=>{const version=versions[id.replace(/^seat:/,'')];if(version){url=new URL(url);url.searchParams.set('v',version);}const r=await fetch(url);if(!r.ok)throw Error(`Model ${id}: HTTP ${r.status}`);return parseStaticGLB(T,await r.arrayBuffer());})();cache.set(id,pending);try{cache.set(id,await pending);}catch(e){cache.delete(id);throw e;}}return await cache.get(id);}
export function instantiateStaticModel(T,id){const t=templates.get(T)?.get(id);if(!t||typeof t.clone!=='function')throw Error(`Model not prepared: ${id}`);return t.clone(true);}

// Optional prebuilt tiers; existing adapters continue using their near model.
import {validateResource,resolveTier} from './model-resources.js';
const resourceKey=(r,t)=>t==='near'?r.id:`${r.id}@${t}`;
export async function prepareModelResource(T,resource,tier='near'){
 validateResource(resource);const actual=resolveTier(resource,tier);
 await prepareStaticModel(T,resourceKey(resource,actual),resource.urls[actual]);return actual;
}
export function instantiateModelResource(T,resource,tier='near'){
 const actual=resolveTier(resource,tier);return instantiateStaticModel(T,resourceKey(resource,actual));
}
