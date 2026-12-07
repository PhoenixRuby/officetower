import {projectThumbnail} from './project-thumbnail.js';
import {effectiveFootprint} from './building-footprint.js';
// Shared themed modal; null means cancelled, true means confirmed.
export function projectDialog({title,message='',name='',value,confirmText='確認',danger=false,discard=false,template=false,fieldLabel="專案名稱",history="",infoOnly=false,preview=null}) {
  const dialog=document.querySelector('#project-dialog');
  const form=dialog.querySelector('form'), field=dialog.querySelector('input');
  dialog.querySelector('h3').textContent=title;
  const messageEl=dialog.querySelector('.project-dialog-message');messageEl.textContent=message;messageEl.hidden=!message;
  dialog.querySelector('.project-dialog-template').hidden=!template;
  dialog.querySelector('.project-dialog-field-label').textContent=fieldLabel;
  const info=dialog.querySelector('.project-dialog-name');info.textContent=name;info.hidden=!name;
  const historyEl=dialog.querySelector('.version-history');historyEl.hidden=!history;historyEl.open=false;historyEl.querySelector('pre').textContent=history;dialog.querySelector('footer [data-cancel]').hidden=infoOnly;
  const panel=dialog.querySelector('.project-layout-preview');panel.replaceChildren();panel.hidden=!preview;dialog.classList.toggle('has-layout-preview',!!preview);
  let themeObserver;
  if(preview){
    const {record,title}=preview, regions=effectiveFootprint(record);
    const heading=document.createElement('h4');heading.textContent=title;
    const canvas=document.createElement('canvas');const redraw=()=>projectThumbnail(record,canvas,{width:720,height:360,dark:document.body.classList.contains('night-theme')});redraw();let lastDark=document.body.classList.contains('night-theme');themeObserver=new MutationObserver(()=>{const dark=document.body.classList.contains('night-theme');if(dark!==lastDark){lastDark=dark;redraw()}});themeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});canvas.setAttribute('role','img');canvas.setAttribute('aria-label',title+' 平面配置');
    const caption=document.createElement('small');caption.textContent='平面配置預覽 · 依實際範本產生';
    const stats=document.createElement('div');stats.className='template-stats';
    const area=regions.reduce((n,[x,z,X,Z])=>n+(X-x)*(Z-z),0);
    const width=Math.max(...regions.map(r=>r[2]))-Math.min(...regions.map(r=>r[0])),depth=Math.max(...regions.map(r=>r[3]))-Math.min(...regions.map(r=>r[1]));
    for(const [label,value] of [['辦公座位',record.objects.filter(o=>o.type==='officeDesk').length+' 席'],['樓地板',area.toFixed(1)+' m²'],['空間尺寸',width.toFixed(2)+' × '+depth.toFixed(2)+' m'],['會議空間',record.edges.filter(e=>e.type==='meetingDoor').length+' 間'],['公共設備',record.objects.filter(o=>['copier','shredder'].includes(o.type)).length+' 件']]){const item=document.createElement('div'),v=document.createElement('strong'),l=document.createElement('small');v.textContent=value;l.textContent=label;item.append(v,l);stats.append(item);}
    if(preview.image){
      const img=document.createElement('img');img.className='sample-dialog-image';img.alt=title;
      const header=document.createElement('div');header.className='sample-preview-heading';
      const toggle=document.createElement('div');toggle.className='sample-preview-switch';toggle.setAttribute('role','group');toggle.setAttribute('aria-label','預覽方式');
      const frame=document.createElement('div');frame.className='sample-preview-frame';
      const buttons=['3D','2D'].map(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;toggle.append(b);return b;});
      const select=mode=>{const flat=mode==='2D';toggle.dataset.mode=mode;frame.dataset.mode=mode;canvas.setAttribute('aria-hidden',String(!flat));img.setAttribute('aria-hidden',String(flat));buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===mode)));caption.textContent=flat?'2D 平面配置圖':'3D 範本預覽';};
      buttons.forEach(b=>b.onclick=()=>select(b.textContent));header.append(heading,toggle);const track=document.createElement('div');track.className='sample-preview-track';track.append(img,canvas);frame.append(track);panel.append(header,frame,caption,stats);select('3D');
      img.onerror=()=>{select('2D');toggle.hidden=true;};img.src=preview.image;
    }else panel.append(heading,canvas,caption,stats);
  }
  const editing=value!==undefined;field.parentElement.hidden=!editing;field.disabled=!editing;field.required=editing;field.value=value??'';
  const ok=dialog.querySelector('[data-ok]');ok.textContent=confirmText;ok.classList.toggle('danger',danger);
  dialog.querySelector('[data-discard]').hidden=!discard;
  return new Promise(resolve=>{
    let result=null;
    form.onsubmit=e=>{e.preventDefault();if(editing&&!field.value.trim()){field.focus();return}result=editing?field.value.trim():true;dialog.close()};
    dialog.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>dialog.close());
    dialog.querySelector('[data-discard]').onclick=()=>{result='discard';dialog.close()};
    dialog.addEventListener('close',()=>{themeObserver?.disconnect();resolve(result)},{once:true});
    dialog.showModal();if(editing){field.focus();field.select()}else (infoOnly?ok:dialog.querySelector('[data-cancel]')).focus();
  });
}
