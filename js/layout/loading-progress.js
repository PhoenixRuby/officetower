const el=()=>document.querySelector('#office-loading');
export const loadingProgress={
 show(){el().hidden=false;this.step(null,'準備載入引擎')},
 label(label){el().querySelector('p').textContent=label},
 step(n,label){const p=el().querySelector('progress');if(n==null)p.removeAttribute('value');else p.value=n;el().querySelector('output').textContent=n==null?'…':Math.floor(n)+'%';this.label(label)},
 paint(){return document.hidden?Promise.resolve():new Promise(resolve=>{requestAnimationFrame(()=>setTimeout(resolve,0))})},
 hide(){el().hidden=true}
};
