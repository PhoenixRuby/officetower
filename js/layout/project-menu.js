const paths={
 '開啟':'<path d="M3 7V5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v2M3 7h17l-3 13H3z"/>',
 '重新命名':'<path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/>',
 '建立副本':'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 '匯出':'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 '刪除':'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'
};
let active=null;
document.addEventListener('click',e=>{if(active&&!active.contains(e.target)){active.open=false;active=null}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active?.open){const menu=active;menu.open=false;active=null;menu.querySelector('summary').focus();e.preventDefault()}});
export function createProjectMenu(){
 const element=document.createElement('details');element.className='home-menu';
 const summary=document.createElement('summary');summary.textContent='⋮';summary.setAttribute('aria-label','存檔操作');
 const actions=document.createElement('div');actions.className='home-menu-items';element.append(summary,actions);
 element.addEventListener('toggle',()=>{if(element.open){if(active&&active!==element)active.open=false;active=element;const r=summary.getBoundingClientRect();const h=actions.offsetHeight;element.classList.toggle('opens-up',r.bottom+h+8>window.innerHeight&&r.top>h)}else if(active===element)active=null});
 function addAction(label,fn){const b=document.createElement('button');b.type='button';b.className='home-menu-action';if(label==='刪除'){b.classList.add('danger');const divider=document.createElement('div');divider.className='home-menu-divider';divider.setAttribute('role','separator');actions.append(divider);}b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[label]||''}</svg>`;const text=document.createElement('span');text.textContent=label;b.append(text);b.onclick=async()=>{element.open=false;try{await fn()}catch(e){document.querySelector('#project-message').textContent=e.message}};actions.append(b)}
 return {element,addAction};
}
