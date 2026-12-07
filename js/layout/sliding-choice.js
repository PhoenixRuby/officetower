// One moving indicator; existing buttons retain their event handlers and state.
const selector='.segmented,.adaptive-bar,.avatar-actions';
const groups=new Set();
const resize=new ResizeObserver(entries=>{for(const e of entries) update(e.target)});
function update(group){
 const buttons=[...group.children].filter(b=>b.matches('button')&&!b.hidden);
 const active=buttons.filter(b=>b.getAttribute('aria-pressed')==='true');
 if(buttons.length<2||active.length!==1){group.classList.remove('sliding-choice');return;}
 const b=active[0],r=b.getBoundingClientRect(),g=group.getBoundingClientRect();
 if(!r.width||!g.width)return;
 group.style.setProperty('--slide-x',`${r.left-g.left-group.clientLeft+group.scrollLeft}px`);
 group.style.setProperty('--slide-y',`${r.top-g.top-group.clientTop+group.scrollTop}px`);
 group.style.setProperty('--slide-w',`${r.width}px`);group.style.setProperty('--slide-h',`${r.height}px`);
 group.classList.add('sliding-choice');
}
let queued=false;
function refresh(){queued=false;for(const g of groups)if(!g.isConnected){resize.unobserve(g);groups.delete(g)};for(const g of document.querySelectorAll(selector)){if(!groups.has(g)){groups.add(g);resize.observe(g)}update(g)}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh)}}
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'?r.target.matches?.('button,dialog,[hidden],.segmented'): [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector+',button')||n.querySelector?.(selector)))))schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','hidden','open']});
schedule();
