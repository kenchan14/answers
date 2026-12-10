// Spring: the spring.io look. A pale teal ground, flat white cards with a brand-green top edge and a lime badge for the panel letter, dark Spring
// green for links, and the two-green bar of its guides along the top edge. Diagrams and charts take the two greens too. spring.io has no dark
// mode: the dark set keeps the lime on a green-black.
import { SANS, MONO } from './fonts.js';

// The two greens of spring.io: the brand green and the lime of its tags.
const GREEN = '#6db33f';
const LIME = '#80ea6e';

export default {
  name: 'spring',
  summary: 'Spring greens, flat cards',
  label: { zh: 'Spring', 'zh-Hant': 'Spring', en: 'Spring', ja: 'Spring', he: 'Spring', tr: 'Spring' }, // lang-ok: viewer-facing theme labels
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
& { --spring-out: cubic-bezier(0.23, 1, 0.32, 1); }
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
/* Motion, on screen and only for a reader who did not ask for less movement. Once per page: the bar draws from the start edge, then the
   title, the meta line and the intro fade in one after another. Nothing inside a panel animates on load: the sheet planner hides and shows
   each panel to measure it, which would start the animation again. Then a link's underline draws on hover and a comment button gives on
   press. Opacity and clip-path only on load, so no box moves. */
@media screen and (prefers-reduced-motion: no-preference) {
  & body::before { clip-path: inset(0 0 0 0); transition: clip-path 0.36s var(--spring-out); }
  & .am-head h1 { transition: opacity 0.26s var(--spring-out); }
  & .am-head-meta { transition: opacity 0.26s var(--spring-out) 40ms; }
  & .am-intro { transition: opacity 0.26s var(--spring-out) 80ms; }
  @starting-style {
    & body::before { clip-path: inset(0 100% 0 0); }
    &[dir="rtl"] body::before { clip-path: inset(0 0 0 100%); }
    & .am-head h1, & .am-head-meta, & .am-intro { opacity: 0; }
  }

  & .am-comment-btn { transition: color 0.15s, border-color 0.15s, transform 0.14s var(--spring-out); }
  & .am-comment-btn:active { transform: scale(0.9); }
  /* The underline draws in over 0.22s and retracts over 0.12s; a touch screen has no hover, so there the keyboard draws it. */
  & .am-md a {
    padding-bottom: 0.1em;
    background: linear-gradient(currentColor, currentColor) no-repeat 0 100% / 0% 1px;
    -webkit-box-decoration-break: clone; box-decoration-break: clone;
    transition: background-size 0.12s ease;
  }
  /* A right-to-left page draws from its own start edge. */
  &[dir="rtl"] .am-md a { background-position: 100% 100%; }
  & .am-md a:focus-visible { background-size: 100% 1px; transition: background-size 0.22s var(--spring-out); }
  @media (hover: hover) and (pointer: fine) {
    & .am-md a:hover { background-size: 100% 1px; transition: background-size 0.22s var(--spring-out); }
  }
}`,
};