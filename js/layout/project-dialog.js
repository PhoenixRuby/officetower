// Shared themed modal; null means cancelled, true means confirmed.
export function projectDialog({title,message='',name='',value,confirmText='確認',danger=false,discard=false,template=false,fieldLabel="專案名稱",history="",infoOnly=false}) {
  const dialog=document.querySelector('#project-dialog');
  const form=dialog.querySelector('form'), field=dialog.querySelector('input');
  dialog.querySelector('h3').textContent=title;
  const messageEl=dialog.querySelector('.project-dialog-message');messageEl.textContent=message;messageEl.hidden=!message;
  dialog.querySelector('.project-dialog-template').hidden=!template;
  dialog.querySelector('.project-dialog-field-label').textContent=fieldLabel;
  const info=dialog.querySelector('.project-dialog-name');info.textContent=name;info.hidden=!name;
  const historyEl=dialog.querySelector('.version-history');historyEl.hidden=!history;historyEl.open=false;historyEl.querySelector('pre').textContent=history;dialog.querySelector('footer [data-cancel]').hidden=infoOnly;
  const editing=value!==undefined;field.parentElement.hidden=!editing;field.disabled=!editing;field.required=editing;field.value=value??'';
  const ok=dialog.querySelector('[data-ok]');ok.textContent=confirmText;ok.classList.toggle('danger',danger);
  dialog.querySelector('[data-discard]').hidden=!discard;
  return new Promise(resolve=>{
    let result=null;
    form.onsubmit=e=>{e.preventDefault();if(editing&&!field.value.trim()){field.focus();return}result=editing?field.value.trim():true;dialog.close()};
    dialog.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>dialog.close());
    dialog.querySelector('[data-discard]').onclick=()=>{result='discard';dialog.close()};
    dialog.addEventListener('close',()=>resolve(result),{once:true});
    dialog.showModal();if(editing){field.focus();field.select()}else (infoOnly?ok:dialog.querySelector('[data-cancel]')).focus();
  });
}
