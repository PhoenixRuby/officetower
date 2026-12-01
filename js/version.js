export const APP_VERSION = Object.freeze({major:5,preview:8,fix:'63.2.22',date:'2026-12-01'});
export const versionLabel = `v${APP_VERSION.major} · Preview ${APP_VERSION.preview} · fix ${APP_VERSION.fix}`;
export const versionTitle = `3D 辦公室配置器 · ${versionLabel}`;
export const exportProject = project => ({...project,appVersion:{...APP_VERSION}});
export function splitChangelog(source){
  const heading = `## Preview ${APP_VERSION.preview} fix ${APP_VERSION.fix}`;
  const lines=source.split(/\r?\n/), start=lines.findIndex(line=>line.startsWith(heading));
  if(start<0)return {current:'',history:source.trim()};
  let end=start+1;while(end<lines.length&&!/^#{1,2}\s/.test(lines[end]))end++;
  return {current:lines.slice(start+1,end).join('\n').trim(),history:[...lines.slice(0,start),...lines.slice(end)].join('\n').trim()};
}
