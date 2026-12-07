const icons={settings:'M10 3h4l.6 2.4 2 .9 2.2-1.2 2.1 3.6-1.7 1.7v2.3l1.7 1.7-2.1 3.6-2.2-1.2-2 .9L14 21h-4l-.6-2.3-2-.9-2.2 1.2-2.1-3.6 1.7-1.7v-2.3L3.1 8.7l2.1-3.6 2.2 1.2 2-.9Z M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',layers:'M3 7l9-4 9 4-9 4-9-4zm0 5 9 4 9-4M3 17l9 4 9-4',office:'M4 21V3h12v18M16 9h4v12M2 21h20M8 7h4m-4 4h4m-4 4h4',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 8v6m0-10v1',seat:'M5 4h14v10H5zM8 14v6m8-6v6M3 20h18',upload:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',warning:'M12 3 2 21h20L12 3zm0 6v5m0 3v1'};
export function standardDialog(d){
 const floor=d.matches('.floor-v6'),imp=d.matches('.import-confirm');
 const h=floor?d.querySelector('h3'):imp?d.querySelector('h3'):d.querySelector('header');if(!h)return;
 const title=floor||imp?h:h.querySelector('h2,h3,strong');if(!title)return;
 const close=h.querySelector('button[aria-label*="關閉"],button[data-close],button[data-cancel],button[data-seat-cancel]');
 if(close){close.classList.add('common-dialog-close');close.title='關閉';close.setAttribute('aria-label','關閉');}
 
 if(h.classList.contains('common-dialog-header')){if(d.id==='project-dialog'){const label=title.textContent;h.querySelector('.common-dialog-subtitle').textContent=/建立/.test(label)?'設定辦公室名稱與配置':'請確認以下資訊後繼續操作';h.querySelector('.common-dialog-icon path').setAttribute('d',icons[/刪除|離開|覆寫/.test(label)?'warning':'office']);}return;}
 const label=title.textContent.replace(/×/g,'').trim();let kind='office',desc='請確認以下資訊後繼續操作';
 if(floor){kind='layers';desc=d.querySelector('h3 + p')?.textContent||'管理樓層配置';d.querySelector('h3 + p')?.remove();}
 else if(d.id==='view-options'){kind='settings';desc='調整介面、視角與環境效果';}
 else if(d.id==='editor'){kind='layers';desc='編輯樓層與各板面配置';}
 else if(d.id==='seat-panel'){kind='seat';desc='查看座位及調整設備';}
 else if(d.id==='version-info-dialog'){kind='info';desc='查看版本、更新紀錄及開發資訊';}
 else if(imp){kind='upload';desc='確認匯入內容及儲存方式';}
 else if(d.matches('.material-designer')){kind='settings';desc='設計與管理地材樣式';}
 else if(d.id==='project-dialog'){kind=/刪除|離開|覆寫/.test(label)?'warning':'office';desc=/建立/.test(label)?'設定辦公室名稱與配置': '請確認以下資訊後繼續操作';}
 const wrap=document.createElement('div');wrap.className='common-dialog-heading';const icon=document.createElement('span');icon.className='common-dialog-icon';icon.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[kind]}"/></svg>`;const copy=document.createElement('div');copy.className='common-dialog-copy';const sub=document.createElement('small');sub.className='common-dialog-subtitle';sub.textContent=desc;
 if(floor||imp){const text=document.createElement('span');text.className='common-dialog-title';text.textContent=label;h.replaceChildren();copy.append(text,sub);wrap.append(icon,copy);h.append(wrap);if(close)h.append(close);else if(imp){const b=document.createElement('button');b.type='button';b.className='common-dialog-close';b.textContent='×';b.title='關閉';b.setAttribute('aria-label','關閉');b.onclick=()=>d.close('cancel');h.append(b);}}
 else {if(d.id!=='editor')title.querySelectorAll('svg,img').forEach(n=>n.remove());title.before(wrap);copy.append(title,sub);wrap.append(icon,copy);}
 h.classList.add('common-dialog-header');
}
let installed=false;export function installDialogStandard(){if(installed)return;installed=true;const original=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){standardDialog(this);return original.call(this);};}
