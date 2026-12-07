import {viewSettings} from '../core/view-settings.js';
export function initHomeViewSettings(){
 const dialog=document.querySelector('#view-options');
 const get=(key,fallback)=>localStorage.getItem('office-'+key)??fallback;
 const num=(key,fallback)=>Number(get(key,fallback));
 const defaults={height:170,sensitivity:1000/75,bob:20,runBob:40,doubleMs:300,runMode:'double'};
 let draft={};
 const camera={getSettings:()=>({...defaults,height:num('height',170),sensitivity:num('sensitivity',1000/75),bob:num('bob',20),runBob:num('run-bob',40),doubleMs:num('double-ms',300),runMode:get('run-mode','double'),...draft}),setSettings:()=>{draft={}},hasPreset:k=>!!localStorage.getItem('office-camera-preset-v1-'+k),clearPreset:k=>{localStorage.removeItem('office-camera-preset-v1-'+k);return true},savePreset:()=>false,reset:()=>{draft={...defaults};for(const [id,key] of Object.entries({'height-setting':'height','sensitivity':'sensitivity','bob-setting':'bob','run-bob-setting':'runBob','double-ms-setting':'doubleMs'})){const el=document.getElementById(id);el.value=defaults[key];el.dispatchEvent(new Event('input',{bubbles:true}))}}};
 viewSettings(camera,()=>({distance:num('distance',10),floorStyle:get('floor-style','fade'),avatarStyle:get('avatar-style','male'),avatarQuality:get('avatar-quality','fine')}),()=>{},null);
 const open=document.querySelector('#view-settings');const handler=open.onclick;
 // Scene-only actions remain visible but unavailable until a project is open.
 open.onclick=()=>{if(document.body.classList.contains('project-pending')){dialog.classList.add('home-context');draft={};handler();}else handler()};
 dialog.addEventListener('close',()=>dialog.classList.remove('home-context'));
}
