// Runtime routing and migration inventory. IDs are stable; never change saved object types.
const entries = [
 ['officeDesk','辦公桌','scene','procedural','desk',['self','cross-object']],
 ['copier','影印機','scene','procedural','equipment',['self','cross-object']],
 ['shredder','碎紙機','scene','procedural','equipment',['self','cross-object']],
 ['paperCarton','A4 紙箱','scene','procedural','equipment',['self','cross-object']],
 ['laptop','筆電（獨立）','scene','procedural','equipment',['self','cross-object']],
 ['character','人物','avatar','external','avatar',['self','cross-object']],
 ...['cabinet','chair','fileSorter','keypad','laptop','mechanical','membrane','monitor24','monitor27','monitor32','mouse','stripIndividual','stripMaster','trayStack'].map(id=>['seat:'+id,id,'embedded','procedural',null,['self','cross-object']]),
 ...['wall','window','door','pillar','floor','ceiling'].map(id=>[id,id,'environment','procedural',null,[]]),
 ['paper','A4 紙張','planned','procedural',null,['cross-object']]
];
export const modelRegistry=Object.freeze(Object.fromEntries(entries.map(([id,label,scope,modelType,adapter,interactions])=>[id,Object.freeze({id,label,scope,modelType:['seat:fileSorter','seat:cabinet','seat:chair','seat:membrane','seat:keypad','seat:mechanical','seat:mouse','seat:trayStack','paperCarton'].includes(id)?'glb':modelType,adapter,architecture:['seat:fileSorter','seat:cabinet','seat:chair'].includes(id)?'v6':scope==='planned'?'planned':'legacy',interactions:Object.freeze(id==='seat:fileSorter'?[]:interactions),interactionStatus:id==='seat:chair'?'height/headrest/casters; seat anchor; sit planned; browser-pending':id==='seat:cabinet'?'drawer behavior; browser-pending':id==='seat:fileSorter'?'no-specific-behavior; browser-pending':'review-required'})])));
export const getModel=id=>Object.hasOwn(modelRegistry,id)?modelRegistry[id]:undefined;
