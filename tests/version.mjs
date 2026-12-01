import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {APP_VERSION,versionLabel,versionTitle,exportProject,splitChangelog} from '../js/version.js';
const html=readFileSync(new URL('../index.htm',import.meta.url),'utf8');
assert.ok(html.includes(`<title>${versionTitle}</title>`));assert.ok(html.includes(`<span>${versionLabel}</span>`));
const p={schemaVersion:1};assert.equal(exportProject(p).schemaVersion,1);assert.deepEqual(exportProject(p).appVersion,APP_VERSION);assert.equal(p.appVersion,undefined);
const {current,history}=splitChangelog(readFileSync(new URL('../CHANGELOG.md',import.meta.url),'utf8'));assert.ok(current.includes('appVersion'));assert.ok(history.includes('fix 48'));assert.ok(!history.includes('fix 52'));
console.log('version tests passed');
