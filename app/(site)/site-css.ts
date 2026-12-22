/** Palette and type as dealt by the design kit, then the few rules that only live inside this page's visuals. */
export const siteCss = `
:root {
  --p-bg: #f7f7f5; --p-surface: #ebebe8; --p-ink: #000000; --p-muted: #666662;
  --p-accent: #d0106f; --p-accent-ink: #ffffff; --p-action: #d0106f; --p-action-ink: #ffffff;
  --p-inv-bg: #000000; --p-inv-surface: #010101; --p-inv-ink: #f7f7f5; --p-inv-muted: #828280;
  --p-inv-accent: #d0106f; --p-inv-accent-ink: #ffffff; --p-inv-action: #d0106f; --p-inv-action-ink: #ffffff;
  --font-display: "Funnel Display", system-ui, sans-serif;
  --font-text: "Funnel Sans", system-ui, sans-serif;
  --font-mono: "DM Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.04em;
  --ly-scale: 0.9; /* dealt at 0.98; a step down keeps a 45-character headline on three lines */
}
.app-shot { margin-top: var(--s-7); border-radius: var(--r-lg); overflow: hidden; }
.app-shot img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; }
.log { align-self: start; border-top: 1px solid var(--ink); }
.log__row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--s-1) var(--s-5); padding: 38px 0; border-bottom: 1px solid var(--line); }
.log__row b { font: 400 28px/1.15 var(--font-display); letter-spacing: var(--display-tracking); }
.log__row p { grid-column: 1 / -1; color: var(--muted); }
.mag { display: flex; align-items: center; gap: 6px; }
.mag i { border-radius: 50%; background: var(--ink); }
.mag i.off { background: var(--line); }
.moons { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); align-content: space-evenly; justify-items: center; margin-top: var(--s-7); padding: var(--s-6) var(--s-5); border-radius: var(--r-lg); background: #0a0d14; color: #f7f7f5; }
.moons span { display: grid; justify-items: center; gap: var(--s-3); font-size: 16px; }
.moons svg { width: clamp(24px, 4.6vw, 64px); height: auto; }
.moons .shade { fill: #f7f7f5; opacity: 0.16; }
.moons .lit { fill: #f7f7f5; }
.moons .is-today { color: #ff6fb0; }
.red-shot { overflow: hidden; border-radius: var(--r-lg); }
.red-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.section .mo-la__sub { color: var(--ink); }
.questions__side { display: grid; gap: var(--s-6); align-content: start; }
.questions__side img { width: 100%; height: 420px; object-fit: cover; border-radius: var(--r-lg); }
.footer--dark .nav__logo { font-size: 32px; }
@media (max-width: 1023px) { .section .mo-la__type { font-size: 23vw; } .questions__side img { height: 240px; } }
@media (max-width: 479px) {
  .nav:not(.is-open) .nav__actions { display: none; }
  .nav:not(.is-open) .nav__actions + .nav__toggle { margin-left: auto; }
}
@media (max-width: 639px) {
  .questions__side img { height: 200px; }
  .log__row:nth-child(n + 5) { display: none; }
  .red-shot { aspect-ratio: 942 / 1062; }
  .moons { grid-template-columns: repeat(6, minmax(0, 1fr)); padding: var(--s-5) var(--s-3); }
  .moons span { gap: var(--s-1); }
  .moons svg { width: 32px; }
  .log__row { padding: var(--s-4) 0; }
  .log__row b { font-size: 22px; }
}
`
