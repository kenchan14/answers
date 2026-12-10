// The diagram download in the viewer (src/runtime/diagram-export.js): its helpers with no browser, and the markup src/render.js
// writes (two buttons in the viewer header, in the page language). The download itself runs in test/diagram-export-browser.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INHERITED, INITIAL, MAX_DIM, PROPERTIES, fileStem, localizeUrls, pixelScale } from '../src/runtime/diagram-export.js';
import { renderDoc } from '../src/render.js';
import { RUNTIME_JS } from '../src/assets.js';
import zh from '../src/languages/zh.js';

// A flow diagram in a panel: the page gets a viewer for it.
const DRAFT = `---
lang: en
---
## A Order path
\`\`\`flow
[A] -> [B]
\`\`\`
`;

test('diagram export: the file name is the title as letters and digits joined by dashes, else empty', () => {
  assert.equal(fileStem('Order path'), 'order-path');
  assert.equal(fileStem('  性能报告: Q3 / Mój raport '), '性能报告-q3-mój-raport');
  assert.equal(fileStem('!!!'), '');
  assert.equal(fileStem(undefined), '');
});

test('diagram export: a url(#id) of the clone comes back as a fragment, and anything else stays as it was', () => {
  const has = (id) => id === 'arrow';
  assert.equal(localizeUrls('url("file:///dir/page.html#arrow")', has), 'url(#arrow)');
  assert.equal(localizeUrls('url(#arrow)', has), 'url(#arrow)');
  assert.equal(localizeUrls("url('#missing')", has), "url('#missing')");
  assert.equal(localizeUrls('url("data:font/woff2;base64,AAAA")', has), 'url("data:font/woff2;base64,AAAA")');
  assert.equal(localizeUrls('none', has), 'none');
});

test('diagram export: the pixel scale follows the device, capped at 2 and by the canvas limits', () => {
  assert.equal(pixelScale(400, 300, 2), 2);
  assert.equal(pixelScale(400, 300, 1), 1);
  assert.equal(pixelScale(400, 300, undefined), 1);
  assert.equal(pixelScale(MAX_DIM * 2, 100, 2), 0.5);
  assert.ok(pixelScale(10000, 10000, 2) < 2);
});

test('diagram export: the declarations left out are the ones an SVG viewer assumes, and fill is not left out', () => {
  assert.equal(INITIAL.fill, 'rgb(0, 0, 0)');
  assert.equal(INITIAL.stroke, 'none');
  for (const name of Object.keys(INITIAL)) assert.ok(PROPERTIES.includes(name), `${name} is not collected`);
  for (const name of INHERITED) assert.ok(PROPERTIES.includes(name), `${name} is not collected`);
  assert.ok(!INHERITED.has('opacity') && !INHERITED.has('filter'), 'a box property is never skipped');
});

test('diagram export: the viewer header has Download SVG and Download PNG in the page language', () => {
  const button = (action, done, failed, label) => `<button class="am-lightbox-save" type="button" data-action="${action}" data-done="${done}" data-failed="${failed}">${label}</button>`;
  const html = renderDoc(DRAFT).html;
  assert.ok(html.includes(button('svg', 'Saved ✓', 'Download failed', 'Download SVG')));
  assert.ok(html.includes(button('png', 'Saved ✓', 'Download failed', 'Download PNG')));
  const t = zh.ui.diagramExport;
  const zhHtml = renderDoc(DRAFT.replace('lang: en', 'lang: zh')).html;
  assert.ok(zhHtml.includes(button('svg', t.saved, t.failed, t.svg)));
  assert.ok(zhHtml.includes(button('png', t.saved, t.failed, t.png)));
});

test('diagram export: a page without a diagram has no viewer buttons, and the script follows the Export menu in the runtime', () => {
  const plain = renderDoc('---\nlang: en\n---\n## A\nText only.\n').html;
  // The script is in every page; the markup is what a diagram adds.
  assert.ok(!plain.includes('<button class="am-lightbox-save"') && !plain.includes('class="am-lightbox"'));
  const menu = RUNTIME_JS.indexOf("'export-status'");
  const exporter = RUNTIME_JS.indexOf('[am] diagram export failed');
  assert.ok(menu > 0 && exporter > menu, `menu at ${menu}, diagram export at ${exporter}`);
});
