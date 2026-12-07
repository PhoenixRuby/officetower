export const APP_VERSION = Object.freeze({major:6,preview:5,fix:42,patch:46,semver:'6.0.0-preview.5.42.46',date:'2026-12-07'});
export const versionLabel = `v${APP_VERSION.semver}`;
export const versionTitle = `我的 3D 辦公室 · ${versionLabel}`;
export const exportProject = project => ({...project,format:"officetower-layout",appVersion:{...APP_VERSION}});
export function splitChangelog(source){
  const heading = `## v${APP_VERSION.semver}`;
  const lines=source.split(/\r?\n/), start=lines.findIndex(line=>line.replace(/^#{1,6}\s+/,'')===heading.slice(3));
  if(start<0)return {current:'',history:source.trim()};
  let end=start+1;while(end<lines.length&&!/^#{1,2}\s+v\d/.test(lines[end]))end++;
  return {current:lines.slice(start+1,end).join('\n').trim(),history:[...lines.slice(0,start),...lines.slice(end)].join('\n').trim()};
}
