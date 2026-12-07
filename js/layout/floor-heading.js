// Inline floor name editor; changes participate in the editor undo/save flow.
export function createFloorHeading(root,onChange){
 root.innerHTML=`<small class="floor-heading-project"></small><span class="floor-heading-line"><span class="floor-heading-badge"></span><span class="floor-heading-name"></span><button type="button" class="floor-heading-edit" aria-label="編輯樓層名稱" title="編輯樓層名稱"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/></svg></button><input class="floor-heading-input" maxlength="80" aria-label="樓層名稱" hidden></span>`;
 const q=s=>root.querySelector(s),project=q('small'),badge=q('.floor-heading-badge'),name=q('.floor-heading-name'),edit=q('button'),input=q('input');let value='',key='',editing=false;
 function finish(commit){if(!editing)return;editing=false;input.hidden=true;name.hidden=false;edit.hidden=false;if(commit)onChange(input.value.trim().slice(0,80));}
 edit.onclick=()=>{editing=true;input.value=value;name.hidden=true;edit.hidden=true;input.hidden=false;input.focus();input.select()};input.onblur=()=>finish(true);input.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(e.key==='Enter');edit.focus()}};
 return {render(d){const next=d.id+':'+d.level;if(key!==next){finish(false);key=next}value=d.floorName||'';project.textContent='樓層配置 · '+d.name;badge.textContent=(d.level+(d.buildingSettings?.first??1))+'F';name.textContent=value||'未命名樓層';}};
}
