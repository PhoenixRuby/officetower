// Dialog and resize holds compose; only the final release commits the pending size.
export function createRenderSuspension(getDialogs, applySize, invalidate, {now=()=>performance.now(), delay=150, event=()=>{}}={}) {
  let suspended=false, pendingSize=false, resizing=false, deadline=0;
  const dialogPaused=()=>Array.from(getDialogs()).some(d=>['pause','preview-only'].includes(d.dataset.sceneRender));
  const isPaused=()=>resizing||dialogPaused();
  function hold(){if(!suspended){suspended=true;event('render-suspend',{});}}
  function commit(){applySize();pendingSize=false;event('renderer-set-size',{});}
  function resize(immediate=false){pendingSize=true;if(immediate&&!isPaused()){commit();invalidate();return true;}if(!resizing){resizing=true;event('resize-start',{});}deadline=now()+delay;hold();return false;}
  function tick(){if(resizing&&now()>=deadline){resizing=false;event('resize-end',{});}if(isPaused()){hold();return false;}if(suspended||pendingSize){if(pendingSize)commit();if(suspended)event('render-resume',{});suspended=false;invalidate();}return true;}
  return {isPaused,resize,tick};
}
