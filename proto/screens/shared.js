// Shared materials for every direction: data, icons, chrome, and the two live
// systems (checker hydration via the real engine, and the brew timer).
import { parsePatternDocument, toSvg, buildCheckerGeometry, drawToCanvas } from '/engine/index.ts';

// ---------------------------------------------------------------- data

export const methods = [
  { id: 'v60', name: 'V60', type: 'Pour-over', recipe: '15 g · 250 g', time: '3:00' },
  { id: 'aero', name: 'AeroPress', type: 'Immersion', recipe: '17 g · 220 g', time: '2:30' },
  { id: 'moka', name: 'Bialetti Moka Express', type: 'Moka', recipe: '16 g · 150 g', time: '5:00' },
  { id: 'espresso', name: 'Espresso', type: 'Espresso', recipe: '18 g → 36 g', time: '0:28' },
];

export const bag = {
  roaster: 'Friedhats',
  name: 'Finca La Esperanza Pink Bourbon, Thermal Shock Natural',
  short: 'Pink Bourbon',
  origin: 'Huila, Colombia',
  producer: 'Jairo Arcila',
  variety: 'Pink Bourbon',
  process: 'Thermal shock natural',
  altitude: '1,750 m',
  roast: 'Light',
  roasted: '12 Nov',
  daysOff: 18,
  left: 142,
  weight: 250,
  notes: ['Raspberry', 'Hibiscus', 'Cacao nib'],
};

export const openBags = [
  { roaster: 'Friedhats', name: 'Pink Bourbon, Thermal Shock Natural', days: 18, left: 142, of: 250, state: 'peak' },
  { roaster: 'Tim Wendelboe', name: 'Kiamaina AA', days: 9, left: 198, of: 250, state: 'resting' },
  { roaster: 'Sey Coffee', name: 'Gatomboya Washed SL28/SL34', days: 31, left: 14, of: 250, state: 'low' },
];

export const brews = [
  { n: 7, date: '28 Nov', grind: 22, rating: 4.5, taste: 'Balanced, sweet', best: true },
  { n: 6, date: '26 Nov', grind: 24, rating: 3.5, taste: 'Sour, thin' },
  { n: 5, date: '25 Nov', grind: 20, rating: 3, taste: 'Bitter' },
  { n: 4, date: '23 Nov', grind: 23, rating: 4, taste: 'Bright, light body' },
];

export const grindPoints = [
  [18, 2.5], [19, 3], [20, 3], [20, 3.5], [21, 4], [22, 4.5], [22, 4], [23, 4], [24, 3.5], [25, 3],
];

export const steps = [
  { kind: 'Bloom', action: 'Pour to 45 g', hint: 'Wet every ground, then wait.', start: 0, end: 45, target: 45 },
  { kind: 'First pour', action: 'Pour to 150 g', hint: 'Slow spirals from the centre out.', start: 45, end: 75, target: 150 },
  { kind: 'Second pour', action: 'Pour to 250 g', hint: 'Keep the bed level.', start: 75, end: 105, target: 250 },
  { kind: 'Swirl', action: 'Swirl gently', hint: 'One soft swirl flattens the bed.', start: 105, end: 115, target: null },
  { kind: 'Drawdown', action: 'Let it draw down', hint: 'Aim to finish around 3:00.', start: 115, end: 180, target: null },
];
export const TOTAL = 180;

export const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------------------------------------------------------------- icons

const svg = (body, size = 24) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icon = {
  brew: (s) => svg('<path d="M4 9h13v3.5A6.5 6.5 0 0 1 10.5 19h0A6.5 6.5 0 0 1 4 12.5V9Z"/><path d="M17 10.5h1.25a2.75 2.75 0 0 1 0 5.5H16"/><path d="M8.5 3.5c0 1.4 1.4 1.6 1.4 3M12.5 3.5c0 1.4 1.4 1.6 1.4 3"/>', s),
  journal: (s) => svg('<path d="M6 3.5h10.5A2.5 2.5 0 0 1 19 6v14.5H8.5A2.5 2.5 0 0 1 6 18V3.5Z"/><path d="M6 18a2.5 2.5 0 0 1 2.5-2.5H19"/><path d="M10 8h5"/>', s),
  beans: (s) => svg('<path d="M15.8 4.6c3 2.1 3.2 7.3.4 11.5s-7.6 5.8-10.6 3.7-3.2-7.3-.4-11.5 7.6-5.8 10.6-3.7Z"/><path d="M15.8 4.6c-2.6 1-3.3 4-4.1 7s-2.1 5.9-6.1 7.9"/>', s),
  gear: (s) => svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', s),
  home: (s) => svg('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.5Z"/>', s),
  plus: (s) => svg('<path d="M12 5v14M5 12h14"/>', s),
  chevron: (s) => svg('<path d="m9 6 6 6-6 6"/>', s),
  back: (s) => svg('<path d="m15 6-6 6 6 6"/>', s),
  close: (s) => svg('<path d="M6 6l12 12M18 6 6 18"/>', s),
  arrow: (s) => svg('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
  pause: (s) => svg('<path d="M9 5v14M15 5v14"/>', s),
  play: (s) => svg('<path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor"/>', s),
  scan: (s) => svg('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.2"/>', s),
  more: (s) => svg('<circle cx="5.5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18.5" cy="12" r="1" fill="currentColor"/>', s),
  share: (s) => svg('<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', s),
  mic: (s) => svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V20.5"/>', s),
  check: (s) => svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', s),
  person: (s) => svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>', s),
  star: (s, filled = true) =>
    `<svg width="${s ?? 24}" height="${s ?? 24}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.6l-5.1 2.8L8 13.6l-4.3-4 5.8-.7L12 3.6Z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};

// Method icons — redrawn from the method icon sheet: 24 px grid, 1.8 px stroke,
// round caps, same family as the tab bar.
const mSvg = (body, size = 24) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const methodIcon = {
  pourover: (s) => mSvg('<path d="M4.5 5.5h15L13 19h-2L4.5 5.5Z"/><path d="M8.5 8.5 12 15.5l3.5-7"/>', s),
  espresso: (s) => mSvg('<path d="M3 9.5h11.5v.75A3.25 3.25 0 0 1 11.25 13.5h-5A3.25 3.25 0 0 1 3 10.25V9.5Z"/><path d="M14.5 10.25h5a1.25 1.25 0 0 1 0 2.5h-5.3"/><path d="M6.5 13.5v2.5M11 13.5v2.5"/>', s),
  frenchpress: (s) => mSvg('<rect x="5.5" y="8" width="10" height="12" rx="2"/><path d="M15.5 10.5h1.75a1.75 1.75 0 0 1 1.75 1.75v3.5a1.75 1.75 0 0 1-1.75 1.75H15.5"/><path d="M10.5 3.5V8M8 3.5h5M5.5 12h10"/>', s),
  moka: (s) => mSvg('<path d="M10.5 3.5h3"/><path d="M8 6h8l-1.25 5.5h-5.5L8 6Z"/><path d="M9.25 11.5 7.5 20h9l-1.75-8.5"/><path d="M16 7h1.75a1 1 0 0 1 1 1v3.25L16.75 13"/><path d="M8 6 6 8.5"/>', s),
  other: (s) => mSvg('<circle cx="10.5" cy="12" r="6.5"/><circle cx="10.5" cy="12" r="3"/><path d="M17 12h4"/>', s),
};

export const methodKind = { v60: 'pourover', aero: 'other', moka: 'moka', espresso: 'espresso' };

// ---------------------------------------------------------------- chrome

export const statusBar = () => `
  <div class="sb" aria-hidden="true">
    <span class="sb-time">9:41</span>
    <span class="sb-icons">
      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4C5.2.4 2.7 1.5.8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3A7 7 0 0 0 8 4c-1.8 0-3.4.7-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3Zm0 3.6c-.5 0-1 .2-1.3.5L8 11.4l1.3-1.5c-.3-.3-.8-.5-1.3-.5Z"/></svg>
      <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".45"/></svg>
    </span>
  </div>`;

export const homeIndicator = () => `<div class="hi" aria-hidden="true"></div>`;

const tabs = [
  ['brew', 'Brew'],
  ['journal', 'Journal'],
  ['beans', 'Beans'],
  ['gear', 'Gear'],
];

/** `style`: 'text' | 'icon' | 'both'. */
export const tabBar = (active, style = 'both') => `
  <nav class="tb" aria-label="Main">
    ${tabs
      .map(
        ([id, label]) => `
      <button type="button" class="tb-item" ${id === active ? 'aria-current="page"' : ''}>
        ${style !== 'text' ? icon[id](24) : ''}
        ${style !== 'icon' ? `<span class="tb-label">${label}</span>` : `<span class="sr">${label}</span>`}
      </button>`,
      )
      .join('')}
  </nav>`;

/** A decorative checker slot. Static ones become inline SVG; `anim` ones a live canvas. */
export const checker = (id, cls = '', anim = '') =>
  `<div class="ck ${cls}" data-pattern="${id}" ${anim ? `data-anim="${anim}"` : ''} aria-hidden="true"></div>`;

/** Dot plot of grind setting vs rating. Colors come from CSS custom props on the svg. */
export const grindChart = ({ w = 330, h = 150, best = 22 } = {}) => {
  const pad = { l: 26, r: 8, t: 10, b: 24 };
  const x = (g) => pad.l + ((g - 17.5) / 8) * (w - pad.l - pad.r);
  const y = (r) => pad.t + (1 - (r - 2) / 3) * (h - pad.t - pad.b);
  const grid = [2, 3, 4, 5]
    .map((r) => `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y(r)}" y2="${y(r)}" class="gc-grid"/><text x="${pad.l - 8}" y="${y(r) + 4}" class="gc-tick" text-anchor="end">${r}</text>`)
    .join('');
  const xt = [18, 20, 22, 24]
    .map((g) => `<text x="${x(g)}" y="${h - 6}" class="gc-tick" text-anchor="middle">${g}</text>`)
    .join('');
  const dots = grindPoints
    .map(([g, r]) => `<circle cx="${x(g)}" cy="${y(r)}" r="${g === best && r === 4.5 ? 6 : 4}" class="${g === best && r === 4.5 ? 'gc-best' : 'gc-dot'}"/>`)
    .join('');
  return `<svg class="gc" viewBox="0 0 ${w} ${h}" role="img" aria-label="Ratings by grind setting. Best rating, 4.5, at grind 22.">${grid}${xt}${dots}</svg>`;
};

// ---------------------------------------------------------------- hints

const HINTS = {
  'sour|weak': 'Sour and thin usually means under-extracted. Grind two clicks finer — try 20.',
  'sour|right': 'A touch under-extracted. One click finer, or brew 2 °C hotter.',
  'sour|strong': 'Sour but heavy: grind finer and drop the dose to 14 g.',
  'balanced|weak': 'Balanced but thin. Raise the dose to 16 g and keep the grind.',
  'balanced|right': 'That’s the one. Save it as your standard recipe?',
  'balanced|strong': 'Balanced but heavy. Stretch it with 20 g more water.',
  'bitter|weak': 'Bitter and thin: go coarser, and add a gram of coffee.',
  'bitter|right': 'Slightly over-extracted. One click coarser next time.',
  'bitter|strong': 'Over-extracted. Grind two clicks coarser — try 24.',
};

// ---------------------------------------------------------------- live systems

let docPromise;
const svgCache = new Map();

async function loadPatterns() {
  docPromise ??= fetch('/patterns.json')
    .then((r) => r.json())
    .then((json) => {
      const doc = parsePatternDocument(json);
      if (!doc.ok) throw new Error(doc.errors.join('\n'));
      return new Map(doc.value.patterns.map((p) => [p.id, p]));
    });
  return docPromise;
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Animated variants of a spec, driven by wall time and brew progress. */
const ANIMS = {
  // The swirl tightens as the brew progresses.
  'swirl-progress': (p, t, progress) => ({
    ...p,
    distortions: p.distortions.map((d) => (d.type === 'swirl' ? { ...d, strength: 30 + progress * 330 } : d)),
  }),
  // Slow drift plus a breathing swirl.
  drift: (p, t) => ({
    ...p,
    grid: { ...p.grid, offset: [t * 0.04, t * 0.09] },
    distortions: p.distortions.map((d) => (d.type === 'swirl' ? { ...d, strength: 90 + Math.sin(t * 0.5) * 50 } : d)),
  }),
  // Rings travel outward.
  ripple: (p, t) => ({
    ...p,
    distortions: p.distortions.map((d) => (d.type === 'ripple' ? { ...d, phase: -t * 70 } : d)),
  }),
};

/** Mounts every checker in `root`; returns a cleanup. */
export async function hydrate(root, getProgress) {
  const specs = await loadPatterns();
  const live = [];
  for (const el of root.querySelectorAll('[data-pattern]')) {
    const spec = specs.get(el.dataset.pattern);
    if (!spec) {
      console.warn('missing pattern', el.dataset.pattern);
      continue;
    }
    if (el.dataset.anim && ANIMS[el.dataset.anim]) {
      const canvas = document.createElement('canvas');
      el.append(canvas);
      live.push({ el, canvas, spec, anim: ANIMS[el.dataset.anim] });
    } else {
      let s = svgCache.get(spec.id);
      if (!s) {
        s = toSvg(spec).replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, '<svg$1 preserveAspectRatio="xMidYMid slice"');
        svgCache.set(spec.id, s);
      }
      el.innerHTML = s;
    }
  }
  if (!live.length) return () => {};

  let raf = 0;
  let last = 0;
  const t0 = performance.now();
  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    if (now - last < 1000 / 30) return; // 30fps is plenty for a slow field
    last = now;
    const t = (now - t0) / 1000;
    for (const item of live) {
      const { el, canvas, spec, anim } = item;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) continue;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      const g = buildCheckerGeometry(anim(spec, t, getProgress()));
      // Cover-fit the artboard into the slot.
      const scale = Math.max(canvas.width / g.width, canvas.height / g.height);
      const dw = g.width * scale;
      const dh = g.height * scale;
      drawToCanvas(ctx, g, { x: (canvas.width - dw) / 2, y: (canvas.height - dh) / 2, width: dw, height: dh });
    }
    if (reduceMotion()) cancelAnimationFrame(raf); // one static frame only
  };
  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}

/**
 * The brew timer. Binds to `[data-t=…]` nodes under root:
 * clock, step, step-kind, step-hint, step-index, step-left, target, next, next-at.
 * Sets --step-p and --total-p on [data-t-root]; data-state on [data-t-step] items.
 */
export function startTimer(root, { from = 52 } = {}) {
  let elapsed = from;
  let paused = false;
  let lastNow = performance.now();
  const q = (k) => root.querySelectorAll(`[data-t="${k}"]`);
  const set = (k, v) => q(k).forEach((n) => { if (n.textContent !== v) n.textContent = v; });
  const scope = root.querySelector('[data-t-root]');

  const render = () => {
    const i = steps.findIndex((s) => elapsed < s.end);
    const idx = i === -1 ? steps.length - 1 : i;
    const step = steps[idx];
    const next = steps[idx + 1];
    set('clock', fmt(elapsed));
    set('step', step.action);
    set('step-kind', step.kind);
    set('step-hint', step.hint);
    set('step-index', `Step ${idx + 1} of ${steps.length}`);
    set('step-left', fmt(Math.max(0, step.end - elapsed)));
    set('target', step.target ? `${step.target} g` : '—');
    set('next', next ? next.action : 'Serve');
    set('next-at', next ? fmt(next.start) : fmt(TOTAL));
    if (scope) {
      scope.style.setProperty('--step-p', ((elapsed - step.start) / (step.end - step.start)).toFixed(4));
      scope.style.setProperty('--total-p', (elapsed / TOTAL).toFixed(4));
    }
    root.querySelectorAll('[data-t-step]').forEach((n) => {
      const j = Number(n.dataset.tStep);
      n.dataset.state = j < idx ? 'done' : j === idx ? 'current' : 'next';
    });
  };

  const onToggle = (e) => {
    const btn = e.target.closest('[data-t-toggle]');
    if (!btn) return;
    paused = !paused;
    btn.setAttribute('aria-pressed', String(paused));
    btn.querySelectorAll('[data-when]').forEach((n) => (n.hidden = n.dataset.when !== (paused ? 'paused' : 'running')));
  };
  root.addEventListener('click', onToggle);

  let raf = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = (now - lastNow) / 1000;
    lastNow = now;
    if (!paused && document.visibilityState === 'visible') {
      elapsed += Math.min(dt, 0.1);
      if (elapsed >= TOTAL) elapsed = 0;
    }
    render();
  };
  render();
  raf = requestAnimationFrame(tick);
  return {
    progress: () => elapsed / TOTAL,
    stop: () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('click', onToggle);
    },
  };
}

/**
 * Single-select groups ([data-group] > [data-value]) and star rows ([data-stars]).
 * Updates [data-hint] from the acidity/strength groups.
 */
export function wireTaste(root) {
  const onClick = (e) => {
    const opt = e.target.closest('[data-group] [data-value]');
    if (opt) {
      const group = opt.closest('[data-group]');
      group.querySelectorAll('[data-value]').forEach((n) => n.setAttribute('aria-pressed', String(n === opt)));
      updateHint();
      return;
    }
    const star = e.target.closest('[data-stars] [data-star]');
    if (star) {
      const n = Number(star.dataset.star);
      const row = star.closest('[data-stars]');
      row.querySelectorAll('[data-star]').forEach((s) => s.toggleAttribute('data-on', Number(s.dataset.star) <= n));
      row.querySelectorAll('[data-star]').forEach((s) => s.setAttribute('aria-pressed', String(Number(s.dataset.star) === n)));
      const label = root.querySelector('[data-stars-label]');
      if (label) label.textContent = ['Undrinkable', 'Not great', 'Fine', 'Good', 'Excellent'][n - 1];
    }
  };
  const updateHint = () => {
    const a = root.querySelector('[data-group="acidity"] [aria-pressed="true"]')?.dataset.value;
    const s = root.querySelector('[data-group="strength"] [aria-pressed="true"]')?.dataset.value;
    const text = HINTS[`${a}|${s}`];
    if (text) root.querySelectorAll('[data-hint]').forEach((n) => (n.textContent = text));
  };
  root.addEventListener('click', onClick);
  updateHint();
  return () => root.removeEventListener('click', onClick);
}

/** Star row markup with `n` filled. */
export const stars = (n = 4, size = 32) =>
  Array.from({ length: 5 }, (_, i) => {
    const k = i + 1;
    return `<button type="button" class="star" data-star="${k}" ${k <= n ? 'data-on' : ''} aria-pressed="${k === n}" aria-label="${k} star${k > 1 ? 's' : ''}">${icon.star(size)}</button>`;
  }).join('');

/** Option group markup. */
export const options = (group, values, selected, cls = '') =>
  `<div class="opts ${cls}" role="group" aria-label="${group}" data-group="${group}">${values
    .map((v) => `<button type="button" class="opt" data-value="${v.toLowerCase()}" aria-pressed="${v.toLowerCase() === selected}">${v}</button>`)
    .join('')}</div>`;
