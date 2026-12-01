export function autoCeiling(cells,objects=[],options={}){
 const result=Object.fromEntries(cells.map(c=>[c.id,'tile']));
 const free=cells.filter(c=>!c.blocked).map(c=>({...c,ij:c.id.split(',').map(Number)}));
 const nearDesk=c=>objects.some(o=>o.type==='officeDesk'&&Math.hypot(o.x-c.x,o.z-c.z)<1.5);
 const lamps=[]; const mod=(n,m)=>(n%m+m)%m;
 for(const c of [...free].sort((a,b)=>Number(nearDesk(b))-Number(nearDesk(a)))){const [x,z]=c.ij;if(mod(x+Math.floor(z/2),3)!==0||mod(z,2)!==0)continue;if(lamps.some(a=>Math.abs(a.ij[0]-x)<=1&&Math.abs(a.ij[1]-z)<=1))continue;result[c.id]='lamp';lamps.push(c)}
 for(const c of free){if(result[c.id]!=='tile')continue;const [x,z]=c.ij;if(mod(x,5)===1&&mod(z,5)===1)result[c.id]='fan';else if(mod(x,5)===3&&mod(z,5)===3)result[c.id]=options.vent==='roundVent'||(options.vent==='mixed'&&mod(Math.floor(x/5)+Math.floor(z/5),2)===0)?'roundVent':'vent';else if(options.smoke&&mod(x,7)===2&&mod(z,7)===2)result[c.id]='smoke';else if(options.emergency&&mod(x,7)===4&&mod(z,7)===4)result[c.id]='emergency'}return result;
}
