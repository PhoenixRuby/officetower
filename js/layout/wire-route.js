// Rectilinear visibility grid: shortest Manhattan path with a small bend penalty.
export function wireRoute(a,b,rects,w,h){
 const xs=[...new Set([a.x,b.x,2,w-2,...rects.flatMap(r=>[r.l,r.r])])].filter(x=>x>=0&&x<=w).sort((a,b)=>a-b),ys=[...new Set([a.y,b.y,2,h-2,...rects.flatMap(r=>[r.t,r.b])])].filter(y=>y>=0&&y<=h).sort((a,b)=>a-b);
 const inside=(x,y)=>rects.some(r=>x>r.l&&x<r.r&&y>r.t&&y<r.b);
 const clear=(x,y,X,Y)=>!rects.some(r=>x===X?x>r.l&&x<r.r&&Math.max(y,Y)>r.t&&Math.min(y,Y)<r.b:y>r.t&&y<r.b&&Math.max(x,X)>r.l&&Math.min(x,X)<r.r);
 const start=[xs.indexOf(a.x),ys.indexOf(a.y),0], goal=[xs.indexOf(b.x),ys.indexOf(b.y)];if(start[0]<0||start[1]<0||goal.some(v=>v<0)||inside(a.x,a.y)||inside(b.x,b.y))return [];
 const key=n=>n.join(','),dist=new Map([[key(start),0]]),prev=new Map(),queue=[[0,start]];let end;
 while(queue.length){queue.sort((a,b)=>b[0]-a[0]);const [cost,n]=queue.pop(),k=key(n);if(cost!==dist.get(k))continue;const [i,j,d]=n;if(i===goal[0]&&j===goal[1]){end=k;break}for(const [di,dj,nd] of [[1,0,1],[-1,0,1],[0,1,2],[0,-1,2]]){const I=i+di,J=j+dj,X=xs[I],Y=ys[J];if(X===undefined||Y===undefined||inside(X,Y)||!clear(xs[i],ys[j],X,Y))continue;const next=[I,J,nd],nk=key(next),c=cost+Math.abs(X-xs[i])+Math.abs(Y-ys[j])+(d&&d!==nd?8:0);if(c<(dist.get(nk)??Infinity)){dist.set(nk,c);prev.set(nk,k);queue.push([c,next])}}}
 if(!end)return [];const out=[];for(let k=end;k;k=prev.get(k)){const [i,j]=k.split(',').map(Number);out.unshift({x:xs[i],y:ys[j]})}return out.filter((p,i)=>!i||i===out.length-1||!((out[i-1].x===p.x&&p.x===out[i+1].x)||(out[i-1].y===p.y&&p.y===out[i+1].y)));
}
