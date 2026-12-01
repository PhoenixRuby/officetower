export function zoomPlan(view, factor, anchor, center) {
  const zoom = Math.min(5,Math.max(.65,view.zoom*factor));
  const ratio = zoom/view.zoom;
  return {
    zoom,
    x:anchor.x-center.x-(anchor.x-center.x-view.x)*ratio,
    y:anchor.y-center.y-(anchor.y-center.y-view.y)*ratio
  };
}
