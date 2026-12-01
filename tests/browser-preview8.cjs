// Windows Edge/WebGL integration test. Run from the project root with Node 22+ and Python.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {mkdtempSync, writeFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');

const profile = mkdtempSync(join(tmpdir(), 'office8-edge-'));
const site = 'http://127.0.0.1:18864';
const server = spawn('python', ['-m', 'http.server', '18864', '--bind', '127.0.0.1'], {windowsHide:true, stdio:'ignore'});
const edge = spawn(process.env.OFFICE_EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless=new', '--remote-debugging-port=19222', '--user-data-dir=' + profile,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1280,900', 'about:blank'
], {windowsHide:true, stdio:'ignore'});
let ws;
const errors = [];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function poll(fn) {
  for (let i = 0; i < 100; i++) {
    try { const value = await fn(); if (value) return value; } catch {}
    await delay(150);
  }
  throw Error('Browser wait expired');
}

async function verify() {
  await poll(async () => (await fetch(site + '/index.htm')).ok);
  const page = await poll(async () => (await (await fetch('http://127.0.0.1:19222/json/list')).json())
    .find(item => item.type === 'page'));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  const pending = new Map();
  let sequence = 0;
  ws.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.id) {
      const [resolve, reject] = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(Error(message.error.message));
      else resolve(message.result);
    } else if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails;
      errors.push(details);
      console.error(details.exception?.description ?? details.text);
    }
  };
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      pending.set(id, [resolve, reject]);
      ws.send(JSON.stringify({id, method, params}));
    });
  }
  async function run(expression) {
    const output = await send('Runtime.evaluate', {expression, awaitPromise:true, returnByValue:true});
    if (output.exceptionDetails) throw Error(output.exceptionDetails.exception?.description);
    return output.result.value;
  }
  const click = selector => run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const read = (selector, property) => run(`document.querySelector(${JSON.stringify(selector)})[${JSON.stringify(property)}]`);
  const set = (selector, index) => run(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    el.selectedIndex = ${index}; el.dispatchEvent(new Event('change'));
  })()`);
  const status = () => read('[data-wire-status]', 'value');
  const start = () => poll(() => run("!!document.querySelector('#viewport canvas') && !document.body.classList.contains('initializing')"));
  await send('Runtime.enable');
  await send('Page.navigate', {url:site + '/index.htm'});
  await start();
  assert.equal(await read('#status', 'textContent'), '');
  await click('#layout-open');
  assert.equal(await read('#editor','open'), true);
  async function selectDesk() {
    await run("document.querySelector('#plan').scrollIntoView({block:'center'})");
    const {x,y} = await run(`(async () => {
    const {defaultLayout} = await import('/js/layout/default-layout.js');
    const {grid,bounds} = await import('/js/layout/floor-grid.js');
    const {rects} = await import('/js/layout/geometry.js');
    const c = document.querySelector('#plan'), r = c.getBoundingClientRect(), b = bounds(grid({}));
    const scale = Math.min(c.width/(b.maxX-b.minX+1), c.height/(b.maxZ-b.minZ+1));
    const [a,d,e,f] = rects(defaultLayout().find(o=>o.type==='officeDesk'))[0];
    return {x:r.left+(c.width/2+(a+e-b.minX-b.maxX)*scale/2)*r.width/c.width,
      y:r.top+(c.height/2+(d+f-b.minZ-b.maxZ)*scale/2)*r.height/c.height};
  })()`);
    for (const type of ['mousePressed','mouseReleased'])
      await send('Input.dispatchMouseEvent', {type,x,y,button:'left',clickCount:1});
    assert.equal(await read('#seat-detail','hidden'), false, JSON.stringify(await run(`({
      x:${x},y:${y},hit:document.elementFromPoint(${x},${y})?.outerHTML.slice(0,160)
    })`)));
  }
  await selectDesk();
  await click('#seat-detail');
  assert.equal(await read('#seat-panel','open'), true);
  await click('[data-seat-add="stripMaster"]');
  await click('[data-seat-add="monitor24"]');
  assert.equal(await run("document.querySelector('[data-wire-device]').options.length"), 2);
  await set('[data-wire-device]',0);
  await click('[data-wire-jack]');
  await click('[data-wire-connect]');
  assert.match(await status(), /電池供電/);
  await click('[data-wire-switches] button');
  assert.match(await status(), /充電中/);
  await set('[data-wire-device]',1);
  assert.equal(await run("document.querySelector('[data-wire-jack]').disabled"), true);
  await click('.wiring-strip:first-child .wiring-jacks button:nth-child(2)');
  await click('[data-wire-connect]');
  await set('[data-wire-hdmi]',1);
  assert.match(await status(), /有電源及 HDMI/);
  await click('[data-wire-surface]');
  assert.equal(await read('[data-wire-surface]','textContent'), '移到桌上');
  await click('[data-wire-duplicate]');
  assert.equal(await run("document.querySelector('[data-wire-strip]').options.length"), 2);
  await click('[data-seat-remove]');
  await click('[data-seat-add="stripIndividual"]');
  assert.equal(await run("document.querySelectorAll('[data-wire-switches] button').length"),4);
  await click('[data-seat-add="monitor32"]');
  assert.equal(await run("document.querySelector('[data-wire-device]').options.length"),3);
  await click('.wiring-strip:nth-child(2) .wiring-jacks button:first-child');
  await click('[data-wire-connect]');
  assert.match(await status(), /螢幕無電源/);
  await click('[data-wire-switches] button');
  assert.match(await status(), /有電源，無 HDMI/);
  await click('[data-wire-remove]');
  assert.match(await status(), /螢幕無電源/);
  await click('[data-seat-apply]');
  await click('#apply-layout');
  await poll(() => run("!document.querySelector('#editor').open"));
  const saved = () => run(`(async () => (await (await import('/js/storage/layouts.js')).all())
    .flatMap(l=>l.objects).find(o=>o.wiring?.power?.length===2))()`);
  const stored = await poll(saved);
  assert.ok(stored.wiring.hdmi);
  assert.ok(Object.values(stored.parts).some(p => p.kind === 'stripMaster' && p.surface === 'under'));
  await send('Page.reload');
  await start();
  assert.equal(await read('#status','textContent'), '');
  assert.deepEqual(await saved(), stored);
  await click('#layout-open');
  await selectDesk();
  await click('#seat-detail');
  assert.equal(await read('#seat-panel','open'), true);
  await run("document.querySelector('[data-seat-wiring] details').open = true");
  assert.equal(await run("document.querySelector('[data-wire-hdmi]').value"), stored.wiring.hdmi);
  if (process.env.OFFICE_PREVIEW_SCREENSHOT) {
    const shot = await send('Page.captureScreenshot', {format:'png'});
    writeFileSync(process.env.OFFICE_PREVIEW_SCREENSHOT, Buffer.from(shot.data,'base64'));
  }
  await click('[data-seat-cancel]');
  const exported = await run(`(async () => {
    const create = URL.createObjectURL;
    const activate = HTMLAnchorElement.prototype.click;
    let json;
    try {
      URL.createObjectURL = blob => { json = blob; return create(blob); };
      HTMLAnchorElement.prototype.click = () => {};
      document.querySelector('#export-json').click();
      return JSON.parse(await json.text());
    } finally {
      URL.createObjectURL = create;
      HTMLAnchorElement.prototype.click = activate;
    }
  })()`);
  assert.deepEqual(exported.objects.find(o => o.id === stored.id).wiring, stored.wiring);
  const imported = {...exported, name:'Preview 8 JSON import'};
  await run(`(() => {
    const input = document.querySelector('#import-json');
    const upload = new DataTransfer();
    upload.items.add(new File([JSON.stringify(${JSON.stringify(imported)})], 'preview8.json', {type:'application/json'}));
    input.files = upload.files;
    input.dispatchEvent(new Event('change'));
  })()`);
  await poll(() => run("document.querySelector('#layout-name').value === 'Preview 8 JSON import'"));
  await click('#apply-layout');
  await poll(() => run("!document.querySelector('#editor').open"));
  assert.deepEqual(await saved(), stored);
  assert.deepEqual(errors, []);
  console.log('Edge WebGL integration passed: power, HDMI, occupancy, surface, copy/remove, IndexedDB, reload and JSON');
}
const timeout = new Promise((_, reject) => setTimeout(() => reject(Error('Browser test timed out')), 55000).unref());
Promise.race([verify(), timeout])
  .catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => { ws?.close(); edge.kill(); server.kill(); });
