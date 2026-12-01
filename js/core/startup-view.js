const modes=['exterior','overview','last'];
const views=['exterior','overview','walk','third'];
export function startupPreference(storage){try{const v=storage.getItem('office-startup-view');return modes.includes(v)?v:'exterior'}catch{return 'exterior'}}
export function startupView(storage){const v=startupPreference(storage);if(v!=='last')return v;try{const last=storage.getItem('office-last-view');return views.includes(last)?last:'exterior'}catch{return 'exterior'}}
export function saveStartupPreference(storage,v){if(modes.includes(v))try{storage.setItem('office-startup-view',v)}catch{}}
export function rememberView(storage,v){if(views.includes(v))try{storage.setItem('office-last-view',v)}catch{}}
