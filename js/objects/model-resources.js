// Shared resource contract. Missing optional LODs fall back to the nearest finer tier.
export function validateResource(r){
 if(!r||typeof r.id!=='string'||!r.id||!r.urls?.near)throw Error('Invalid model resource');
 for(const [k,v] of Object.entries(r.urls))if(!['near','medium','far'].includes(k)||!(typeof v==='string'||v instanceof URL))throw Error('Invalid LOD resource');
 return r;
}
export function resolveTier(r,tier='near'){
 validateResource(r);if(!['near','medium','far'].includes(tier))throw Error('Invalid LOD tier');
 return tier==='far'&&r.urls.far?'far':tier!=='near'&&r.urls.medium?'medium':'near';
}
export function chooseTier(pixels,previous='near',{medium=100,far=45,hysteresis=.15}={}){
 if(!Number.isFinite(pixels)||pixels<0||!(medium>far&&far>0)||hysteresis<0||hysteresis>=1)throw Error('Invalid LOD thresholds');
 if(previous==='far'&&pixels<far*(1+hysteresis))return 'far';
 if(previous==='medium'&&pixels>=far*(1-hysteresis)&&pixels<medium*(1+hysteresis))return 'medium';
 return pixels<far?'far':pixels<medium?'medium':'near';
}
