// Spring: the spring.io look. A pale teal ground, flat white cards with a brand-green top edge and a lime badge for the panel letter, dark Spring
// green for links, and the hero's geometric shapes (a brand triangle with a lime one inside, a lime block with a round end, a brand block) at the
// end of the sheet's head. Diagrams and charts take the two greens too. spring.io has no dark mode: the dark set keeps the lime on a green-black.
import { SANS, MONO } from './fonts.js';

// The two greens of spring.io: the brand green and the lime of its tags and hero shapes.
const GREEN = '#6db33f';
const LIME = '#80ea6e';

export default {
  name: 'spring',
  summary: 'Spring greens, flat cards',
  label: { zh: '春天', 'zh-Hant': '春天', en: 'Spring', ja: '春', he: 'אביב', tr: 'Bahar' }, // lang-ok: viewer-facing theme labels
  scope: ['page', 'video'],
  tokens: {
    common: { '--font-sans': SANS, '--font-mono': MONO, '--radius': '4px', '--shadow': 'none', '--bw': '1px', '--head-font': 'var(--font-sans)' },
    light: {
      '--bg': '#ebf2f2', '--paper': '#ffffff', '--ink': '#141714', '--ink-2': '#3a3f3a', '--ink-3': '#6b756c',
      '--line': '#cbd9c8', '--line-2': '#e2eae0', '--fill': '#f1f6ee',
      '--accent': '#40791c', '--accent-bg': '#e3f5dc',
      '--ok': '#2b7530', '--ok-bg': '#e6f4e4', '--err': '#c0392b', '--err-bg': '#fdeaec',
      '--warn': '#8a6a00', '--warn-bg': '#fff3d6', '--head-bg': LIME, '--head-fg': '#141714',
      // Diagram tokens: white nodes with a brand-green stroke, a lime highlight, notes on the warning tint.
      '--node-fill': '#ffffff', '--node-stroke': GREEN, '--node-width': '1.5px', '--node-radius': '4px', '--node-shadow': 'none', '--node-text': '#141714',
      '--hi-fill': LIME, '--hi-stroke': '#40791c', '--hi-text': '#141714',
      '--edge-color': '#3a3f3a', '--edge-width': '1.3px', '--edge-label': '#40791c',
      '--actor-fill': LIME, '--actor-stroke': GREEN, '--actor-text': '#141714',
      '--note-fill': '#fff3d6', '--note-stroke': '#d9b544', '--note-width': '1px', '--note-radius': '4px',
      '--cluster-fill': '#f1f6ee', '--cluster-stroke': '#b9ccb4', '--lifeline-color': '#9fb3aa',
      '--series-1': '#5a9e2f', '--series-2': '#3e8ed0', '--series-3': '#f14668', '--series-4': '#c26a00', '--series-5': '#00907a', '--series-6': '#7a7a7a',
    },
    dark: {
      '--bg': '#0e1411', '--paper': '#151c17', '--ink': '#e6ece6', '--ink-2': '#b0bab0', '--ink-3': '#7d877d',
      '--line': '#2c3a2c', '--line-2': '#1f2a20', '--fill': '#1a231b',
      '--accent': LIME, '--accent-bg': '#1c3320',
      '--ok': LIME, '--ok-bg': '#1c3320', '--err': '#ff8a80', '--err-bg': '#3a1a1a',
      '--warn': '#ffd166', '--warn-bg': '#3a2e12', '--head-bg': LIME, '--head-fg': '#0e1411',
      '--node-fill': '#151c17', '--node-stroke': GREEN, '--node-width': '1.5px', '--node-radius': '4px', '--node-shadow': 'none', '--node-text': '#e6ece6',
      '--hi-fill': LIME, '--hi-stroke': LIME, '--hi-text': '#0e1411',
      '--edge-color': '#b0bab0', '--edge-width': '1.3px', '--edge-label': LIME,
      '--actor-fill': LIME, '--actor-stroke': GREEN, '--actor-text': '#0e1411',
      '--note-fill': '#3a2e12', '--note-stroke': '#8a6a00', '--note-width': '1px', '--note-radius': '4px',
      '--cluster-fill': '#1a231b', '--cluster-stroke': '#2c3a2c', '--lifeline-color': '#5c6a5c',
      '--series-1': LIME, '--series-2': '#6ea8ff', '--series-3': '#ff8aa0', '--series-4': '#ffb74d', '--series-5': '#4dd0c4', '--series-6': '#bdbdbd',
    },
  },
  css: `/* The guides' two-green bar along the top edge, above the toolbar. */
& body::before {
  content: ""; position: fixed; top: 0; inset-inline: 0; height: 6px; z-index: 5;
  background: linear-gradient(90deg, ${GREEN} 50%, ${LIME} 50%);
}
@media print { & body::before { display: none; } }
& .am-head h1 { font-weight: 800; letter-spacing: -0.02em; }
& .am-panel { border-top: 4px solid ${GREEN}; }
& .am-panel--bare { border-top: 0; }
& .am-panel-id { font-weight: 700; }
& .am-panel-head h2 { font-weight: 700; letter-spacing: -0.01em; }
& .am-md blockquote { border-inline-start-color: ${GREEN}; color: var(--ink); }
/* The sheet's head: the hero shapes at its end, below the toolbar (a brand triangle with a lime one inside, a lime block with a round end,
   a brand block). The doc and explorer heads stay as they are. */
& main:has(> .am-frame) .am-head { position: relative; min-height: 136px; }
& main:has(> .am-frame) .am-head::after {
  content: ""; position: absolute; inset-inline-end: 0; top: 32px; bottom: 0; width: 520px; max-width: 44%; pointer-events: none;
  background:
    linear-gradient(to bottom left, transparent 50%, ${LIME} 50%) no-repeat right 388px bottom / 130px 46px,
    linear-gradient(to bottom left, transparent 50%, ${GREEN} 50%) no-repeat right 388px bottom / 130px 72px,
    radial-gradient(circle closest-side, ${LIME} 99%, transparent 100%) no-repeat right 282px bottom / 76px 76px,
    linear-gradient(${LIME}, ${LIME}) no-repeat right 150px bottom / 170px 76px,
    linear-gradient(${GREEN}, ${GREEN}) no-repeat right 0 bottom / 150px 100%;
}
/* Narrower: the triangles go first, then the whole group. */
@media (max-width: 1240px) {
  & main:has(> .am-frame) .am-head::after {
    width: 358px;
    background:
    radial-gradient(circle closest-side, ${LIME} 99%, transparent 100%) no-repeat right 282px bottom / 76px 76px,
    linear-gradient(${LIME}, ${LIME}) no-repeat right 150px bottom / 170px 76px,
    linear-gradient(${GREEN}, ${GREEN}) no-repeat right 0 bottom / 150px 100%;
  }
}
@media (max-width: 900px) {
  & main:has(> .am-frame) .am-head { min-height: 0; }
  & main:has(> .am-frame) .am-head::after { display: none; }
}`,
};
