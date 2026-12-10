// Download the diagram the viewer shows. src/render.js gives the viewer (the lightbox) two buttons, Download SVG and Download PNG,
// with the labels of the page language; src/runtime/page.js opens the viewer with a clone of the panel's svg. A page styles a diagram
// through classes and theme variables, so that clone alone would draw unstyled anywhere else: every element gets its computed paint and
// text declarations written into a style attribute (var() is resolved there), a url(#id) reference is rewritten to an id of the clone,
// a paper-colored rect goes behind the drawing and the font faces a theme embeds travel along in a <style>. SVG saves that text as a
// file. PNG draws the same text through an <img> (the policy allows data: images) on a canvas, as the toolbar's Export menu does for the
// whole page (src/runtime/export-menu.js). Geometry stays in the attributes: a CSS transform on an svg element is not read by every
// SVG viewer.
export const SVG_NS = 'http://www.w3.org/2000/svg';
export const MAX_DIM = 16384;        // Chrome refuses a canvas wider or taller than this
export const MAX_AREA = 268435456;   // and one with more pixels than this (16384 * 16384)

// Paint and text only. Layout (width, height, display, transform) belongs to the page, and a box of the page's font would freeze the
// text metrics into the file.
export const PROPERTIES = [
  'color', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset',
  'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'opacity', 'paint-order', 'shape-rendering',
  'font-family', 'font-size', 'font-style', 'font-weight', 'font-stretch', 'letter-spacing', 'word-spacing', 'text-anchor',
  'dominant-baseline', 'alignment-baseline', 'direction', 'unicode-bidi',
  'marker-start', 'marker-mid', 'marker-end', 'filter', 'clip-path', 'mask',
];

// The computed value of each property that an SVG viewer assumes with no stylesheet at all. A declaration equal to it is left out of
// the file, and nothing else is: the initial value of fill is black, so a transparent hit area (fill: none) must be written.
export const INITIAL = {
  fill: 'rgb(0, 0, 0)', 'fill-opacity': '1', 'fill-rule': 'nonzero',
  stroke: 'none', 'stroke-width': '1px', 'stroke-opacity': '1', 'stroke-dasharray': 'none', 'stroke-dashoffset': '0px',
  'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-miterlimit': '4',
  opacity: '1', 'paint-order': 'normal', 'shape-rendering': 'auto',
  'font-style': 'normal', 'font-weight': '400', 'font-stretch': 'normal', 'letter-spacing': 'normal', 'word-spacing': '0px',
  'text-anchor': 'start', 'dominant-baseline': 'auto', 'alignment-baseline': 'auto', 'unicode-bidi': 'normal',
  'marker-start': 'none', 'marker-mid': 'none', 'marker-end': 'none', 'filter': 'none', 'clip-path': 'none', 'mask': 'none',
};

// The declarations a child takes over from its parent in SVG. One equal to the parent's computed value is left out: the file keeps
// the whole tree, so the child inherits it there the same way.
export const INHERITED = new Set([
  'color', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset',
  'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'paint-order', 'shape-rendering',
  'font-family', 'font-size', 'font-style', 'font-weight', 'font-stretch', 'letter-spacing', 'word-spacing', 'text-anchor',
  'dominant-baseline', 'direction', 'unicode-bidi', 'marker-start', 'marker-mid', 'marker-end',
]);

// The file is named after the title the viewer shows (the panel heading), else the page title: letters and digits of any script, joined
// by dashes, as the toolbar's Export menu names the page.
export const fileStem = (title) => String(title ?? '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40).replace(/^-+|-+$/g, '');

// The computed value of url(#id) is the page's own address in some browsers (url("file:///dir/page.html#arrow")); the file knows only
// its ids, so a reference to one of them comes back as url(#id). Anything else stays as it was.
export const localizeUrls = (value, has) => value.replace(/url\(\s*["']?([^"')]*)["']?\s*\)/g, (whole, ref) => {
  const hash = ref.indexOf('#');
  return hash >= 0 && has(ref.slice(hash + 1)) ? `url(#${ref.slice(hash + 1)})` : whole;
});

// A canvas may not exceed the browser's dimension or area limit: shrink the pixels rather than fail.
export const pixelScale = (width, height, dpr) => Math.min(Math.min(2, dpr || 1), MAX_DIM / width, MAX_DIM / height, Math.sqrt(MAX_AREA / (width * height)));

// The page part: runs in a page (the viewer markup precedes the script) and never in a Node test, which imports only the helpers above.
export const start = () => {
  const viewer = document.querySelector('.am-lightbox');
  const canvas = viewer?.querySelector('.am-lightbox-canvas');
  const stage = viewer?.querySelector('.am-lightbox-stage');
  const svgButton = viewer?.querySelector('[data-action="svg"]');
  const pngButton = viewer?.querySelector('[data-action="png"]');
  if (viewer && canvas && stage && svgButton && pngButton) {
    // A stylesheet of only the local font declarations, so a font a theme embeds still draws inside the file (src/runtime/export-menu.js).
    const fontFaceCss = () => {
      let css = '';
      for (const sheet of document.styleSheets) {
        let rules;
        try { rules = sheet.cssRules; } catch { continue; } // a cross-origin sheet has no readable rules; pages never carry one
        for (const rule of rules) {
          if (rule.type === 5 /* CSSRule.FONT_FACE_RULE */) css += `${rule.cssText}\n`;
        }
      }
      return css;
    };

    // The viewer's svg as a self-contained file, with its size in user units.
    const standalone = () => {
      const shown = canvas.querySelector('svg');
      if (!shown) return null;
      const clone = shown.cloneNode(true);
      const ids = new Set([...clone.querySelectorAll('[id]')].map((el) => el.id));
      const has = (id) => ids.has(id);
      // The clone has the node order of the original, so one index walks both trees.
      const sources = [shown, ...shown.querySelectorAll('*')];
      const targets = [clone, ...clone.querySelectorAll('*')];
      for (let i = 0; i < sources.length; i++) {
        const cs = getComputedStyle(sources[i]);
        // The root has no parent in the file, so it keeps everything; a child skips what it inherits unchanged.
        const parent = i > 0 ? getComputedStyle(sources[i].parentElement) : null;
        let css = '';
        for (const name of PROPERTIES) {
          const value = cs.getPropertyValue(name);
          if (!value || INITIAL[name] === value) continue;
          if (parent && INHERITED.has(name) && parent.getPropertyValue(name) === value) continue;
          css += `${name}:${localizeUrls(value, has)};`;
        }
        // The clone's own style (the viewer's width and height, the panel's min-width) is layout: replaced, or dropped when nothing is left.
        if (css) targets[i].setAttribute('style', css);
        else targets[i].removeAttribute('style');
      }
      const box = shown.viewBox?.baseVal;
      const width = Math.max(1, Math.ceil((box && box.width > 0) ? box.width : (parseFloat(shown.getAttribute('width')) || shown.clientWidth || 800)));
      const height = Math.max(1, Math.ceil((box && box.height > 0) ? box.height : (parseFloat(shown.getAttribute('height')) || shown.clientHeight || 600)));
      clone.setAttribute('xmlns', SVG_NS);
      clone.setAttribute('width', String(width));
      clone.setAttribute('height', String(height));
      // The drawing is painted for the viewer's paper: a dark theme draws light strokes, which a transparent file loses on a white page.
      const paper = getComputedStyle(stage).backgroundColor;
      if (paper && paper !== 'transparent' && paper !== 'rgba(0, 0, 0, 0)') {
        const back = document.createElementNS(SVG_NS, 'rect');
        back.setAttribute('width', String(width));
        back.setAttribute('height', String(height));
        back.setAttribute('fill', paper);
        clone.insertBefore(back, clone.firstChild);
      }
      const faces = fontFaceCss();
      if (faces) {
        const style = document.createElementNS(SVG_NS, 'style');
        style.textContent = faces;
        clone.insertBefore(style, clone.firstChild);
      }
      return { text: `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`, width, height };
    };

    const pngBlob = async ({ text, width, height }) => {
      await document.fonts?.ready;
      const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
      const image = new Image();
      image.decoding = 'async';
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('the browser cannot draw the diagram as an SVG image'));
        image.src = url;
      });
      const scale = pixelScale(width, height, window.devicePixelRatio);
      const el = document.createElement('canvas');
      el.width = Math.max(1, Math.round(width * scale));
      el.height = Math.max(1, Math.round(height * scale));
      el.getContext('2d').drawImage(image, 0, 0, el.width, el.height);
      const blob = await new Promise((resolve) => el.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('the browser could not encode the image');
      return blob;
    };

    const stem = () => fileStem(viewer.querySelector('.am-lightbox-title-text')?.textContent) || fileStem(document.title) || 'diagram';
    const save = (blob, extension) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${stem()}.${extension}`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    };

    // The clicked button shows the result as its label for a moment, then its name again; a live region beside the buttons says the same.
    const idle = new Map([[svgButton, svgButton.textContent], [pngButton, pngButton.textContent]]);
    const status = document.createElement('span');
    status.setAttribute('aria-live', 'polite');
    status.className = 'am-visually-hidden';
    pngButton.after(status);
    const report = (button, message) => {
      clearTimeout(button.amReportTimer);
      button.textContent = message ?? idle.get(button);
      status.textContent = message ?? '';
      if (message) button.amReportTimer = setTimeout(() => report(button, null), 1800);
    };

    // One export at a time: a second rasterization beside the first would double the wait.
    let busy = false;
    const run = async (button, work, done) => {
      if (busy) return;
      busy = true;
      button.setAttribute('aria-busy', 'true');
      try {
        await work();
        report(button, done);
      } catch (e) {
        console.error('[am] diagram export failed', e);
        report(button, button.dataset.failed);
      } finally {
        busy = false;
        button.removeAttribute('aria-busy');
      }
    };

    viewer.addEventListener('click', (e) => {
      const button = e.target.closest('[data-action="svg"], [data-action="png"]');
      if (button !== svgButton && button !== pngButton) return;
      // Taken at the click, before the first await: the viewer may close while the PNG is drawn.
      const file = standalone();
      if (!file) return;
      if (button === svgButton) run(button, () => save(new Blob([file.text], { type: 'image/svg+xml' }), 'svg'), button.dataset.done);
      else run(button, async () => save(await pngBlob(file), 'png'), button.dataset.done);
    });
  }
};

if (typeof document !== 'undefined') start();
