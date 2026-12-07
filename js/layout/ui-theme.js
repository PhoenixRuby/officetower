export function themeMode(){try{const m=localStorage.getItem('office-ui-theme');return m==='night'?'dark':m==='day'?'light':['auto','dark','light'].includes(m)?m:'auto'}catch{return 'auto'}}
export function applyTheme(mode=themeMode()){const h=new Date().getHours()+new Date().getMinutes()/60;const dark=mode==='dark'||(mode==='auto'&&(h<6||h>=18));document.body.classList.toggle('night-theme',dark);document.body.classList.add('theme-ready');document.documentElement.style.colorScheme=dark?'dark':'light';document.querySelectorAll('[data-ui-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.uiTheme===mode)));}
export function setTheme(mode){if(!['auto','dark','light'].includes(mode))return;try{localStorage.setItem('office-ui-theme',mode)}catch{}applyTheme(mode);window.dispatchEvent(new CustomEvent('office-theme-change',{detail:mode}))}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ui-theme]');if(b){e.preventDefault();setTheme(b.dataset.uiTheme)}});
window.addEventListener('storage',e=>{if(e.key==='office-ui-theme'){applyTheme();window.dispatchEvent(new CustomEvent('office-theme-change',{detail:themeMode()}))}});
function syncRange(el){if(el?.matches?.('input[type=range]')){const min=Number(el.min||0),max=Number(el.max||100);el.style.setProperty('--range-fill',`${100*(Number(el.value)-min)/(max-min||1)}%`)}}
document.addEventListener('input',e=>syncRange(e.target));document.addEventListener('pointerover',e=>syncRange(e.target));const updateRanges=()=>document.querySelectorAll('input[type=range]').forEach(syncRange);new MutationObserver(updateRanges).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','hidden','value']});updateRanges();

import "./sliding-choice.js";
