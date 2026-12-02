import {APP_VERSION,versionLabel,versionTitle,splitChangelog} from '../version.js?v=63.2.63';
import {projectDialog} from './project-dialog.js?v=63.1';
export function initVersionInfo(){
  document.title=versionTitle;
  const button=document.querySelector('#project-version');
  button.querySelector('span').textContent=versionLabel;
  button.onclick=async()=>{
    if(button.disabled||document.querySelector('dialog[open]'))return;
    button.disabled=true;
    try{
      let current='',history='';
      try{
        const response=await fetch(new URL('../../CHANGELOG.md?v=63.2.63',import.meta.url));
        if(!response.ok)throw Error('HTTP '+response.status);
        ({current,history}=splitChangelog(await response.text()));
      }catch{history='目前無法讀取歷史紀錄，請查看專案內的 CHANGELOG.md。';}
      await projectDialog({title:'版本資訊',name:versionLabel,message:`${APP_VERSION.date}\n\n本次更新\n${current||'新增統一版本資訊與匯出來源版號。'}`,confirmText:'關閉',history,infoOnly:true});
    }finally{button.disabled=false;}
  };
}
