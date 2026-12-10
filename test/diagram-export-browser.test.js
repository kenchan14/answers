// The diagram download in a real browser (src/runtime/diagram-export.js): the viewer's Download SVG saves a self-contained svg
// (every computed paint declaration written into a style attribute, the viewer's paper behind the drawing, well-formed XML, no
// address of the page left in it) and Download PNG saves a real PNG of the same size; the clicked button reports the save and gets
// its name back. It needs a Chromium-family browser, so it runs only with AM_E2E=1 (and AM_CHROME when the binary is not
// auto-detected), like test/export-browser.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { connect, devtoolsUrl, findChrome } from '../src/video/export.js';
import { renderDoc } from '../src/render.js';

const CHROME = findChrome();
const SKIP = process.env.AM_E2E !== '1'
  ? 'set AM_E2E=1 to run the browser diagram export test'
  : !CHROME ? 'no Chrome found (set AM_CHROME)' : typeof WebSocket === 'undefined' ? 'needs Node 22 (built-in WebSocket)' : false;

let tmp;
let file;
let chrome;
let cdp;
let session;

const send = (method, params) => cdp.send(method, params, session);
const load = async (url) => {
  const loaded = cdp.once('Page.loadEventFired');
  await send('Page.navigate', { url });
  await loaded;
};
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`page script error: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r.result.value;
};

before(async () => {
  if (SKIP) return;
  tmp = mkdtempSync(join(tmpdir(), 'am-diagram-export-'));
  file = join(tmp, 'page.html');
  writeFileSync(file, renderDoc(`---
lang: en
---
## A Order path
\`\`\`flow
[A] -> [B: label]
\`\`\`
`).html);
  chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(tmp, 'profile')}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  cdp = await connect(await devtoolsUrl(chrome));
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId: session } = await cdp.send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable');
});

after(async () => {
  cdp?.close();
  if (chrome && chrome.exitCode === null) {
    await new Promise((r) => {
      const timer = setTimeout(r, 3000);
      chrome.once('exit', () => { clearTimeout(timer); r(); });
      chrome.kill();
    });
  }
  try {
    if (tmp) rmSync(tmp, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  } catch (e) {
    console.warn(`Could not remove ${tmp}: ${e.message}`);
  }
});

// Opens the viewer, clicks one of its save buttons and reads the blob the download link pointed at. The click on the link is
// intercepted, so the run saves nothing to disk.
const CLICK_AND_CAPTURE = (action) => `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  document.querySelector('.am-diagram-expand').click();
  const button = document.querySelector('.am-lightbox [data-action="${action}"]');
  const idle = button.textContent;
  let link = null;
  let saved = null;
  const origCreate = URL.createObjectURL;
  URL.createObjectURL = (blob) => { saved = blob; return origCreate.call(URL, blob); };
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { link = { name: this.download, scheme: this.href.split(':')[0] }; };
  button.click();
  const busy = button.getAttribute('aria-busy');
  for (let i = 0; i < 200 && !link; i++) await sleep(50);
  // The SVG is saved in the click itself; its label changes one turn later.
  await sleep(50);
  const during = button.textContent;
  HTMLAnchorElement.prototype.click = orig;
  URL.createObjectURL = origCreate;
  if (!link) return { error: 'no download', label: button.textContent };
  const blob = saved;
  const buf = new Uint8Array(await blob.arrayBuffer());
  const text = blob.type === 'image/svg+xml' ? await blob.text() : '';
  const parsed = text ? new DOMParser().parseFromString(text, 'image/svg+xml') : null;
  const box = document.querySelector('.am-lightbox-canvas svg').viewBox.baseVal;
  await sleep(2000);
  return {
    name: link.name, scheme: link.scheme, type: blob.type, size: blob.size, text,
    png: buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47,
    pngWidth: buf.length > 23 ? (buf[16] << 24 | buf[17] << 16 | buf[18] << 8 | buf[19]) : 0,
    wellFormed: Boolean(parsed && !parsed.querySelector('parsererror')),
    elements: parsed ? parsed.querySelectorAll('*').length : 0,
    styled: parsed ? [...parsed.querySelectorAll('[style]')].filter((el) => /(^|;)fill:/.test(el.getAttribute('style'))).length : 0,
    fileWidth: Number(parsed?.documentElement?.getAttribute('width')),
    back: parsed?.querySelector('rect[fill^="rgb"]')?.getAttribute('fill') ?? null,
    boxWidth: Math.ceil(box.width),
    busy, during, after: button.textContent, idle,
    viewerTitle: document.querySelector('.am-lightbox-title-text').textContent,
    stillOpen: !document.querySelector('.am-lightbox').hasAttribute('hidden'),
  };
})()`;

test('diagram export: Download SVG saves a self-contained file named after the panel, and the button reports it', { skip: SKIP }, async () => {
  await load(pathToFileURL(file).href);
  const r = await evaluate(CLICK_AND_CAPTURE('svg'));
  assert.equal(r.error, undefined, JSON.stringify(r));
  assert.equal(r.name, 'order-path.svg');
  assert.equal(r.scheme, 'blob');
  assert.equal(r.type, 'image/svg+xml');
  assert.ok(r.text.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<svg'), 'the file starts as an XML document');
  assert.ok(r.text.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(Number.isInteger(r.fileWidth) && r.fileWidth === r.boxWidth, `the file is the diagram at its own size (${r.fileWidth} / ${r.boxWidth})`);
  assert.ok(r.wellFormed, 'the file parses as XML');
  assert.ok(r.elements > 5 && r.styled > 2, `the drawing and its styles travel along (${r.elements} elements, ${r.styled} with a fill)`);
  assert.ok(r.text.indexOf('<style>') < r.text.indexOf('<rect'), 'the font faces come first, the paper after them');
  assert.ok(r.back && r.back.startsWith('rgb('), `the viewer's paper is behind the drawing (${r.back})`);
  assert.ok(!r.text.includes('file://'), 'no address of the page is left in the file');
  assert.ok(r.text.includes('font-size:'), 'the text carries its computed font size');
  assert.equal(r.viewerTitle, 'Order path');
  assert.deepEqual([r.busy, r.during, r.after, r.idle, r.stillOpen], ['true', 'Saved ✓', 'Download SVG', 'Download SVG', true]);
});

test('diagram export: Download PNG saves a real PNG of the diagram', { skip: SKIP }, async () => {
  await load(pathToFileURL(file).href);
  const r = await evaluate(CLICK_AND_CAPTURE('png'));
  assert.equal(r.error, undefined, JSON.stringify(r));
  assert.equal(r.name, 'order-path.png');
  assert.equal(r.type, 'image/png');
  assert.ok(r.png && r.size > 1000, `a real PNG (${r.size} bytes)`);
  assert.equal(r.pngWidth, r.boxWidth, 'the PNG is the diagram at its own size (a headless browser has a device pixel ratio of 1)');
  assert.deepEqual([r.busy, r.during, r.after, r.idle], ['true', 'Saved ✓', 'Download PNG', 'Download PNG']);
});

test('diagram export: a dark page saves the drawing on the dark paper', { skip: SKIP }, async () => {
  await load(pathToFileURL(file).href);
  const light = await evaluate(CLICK_AND_CAPTURE('svg'));
  const dark = await evaluate(`(async () => {
    document.documentElement.setAttribute('data-mode', 'dark');
    return ${CLICK_AND_CAPTURE('svg')};
  })()`);
  assert.ok(light.back && dark.back && light.back !== dark.back, `${light.back} vs ${dark.back}`);
  assert.ok(dark.text.includes('fill:rgb('), 'a node keeps its fill');
});
