// Direction 4 — Companion+ (mix).
// Base: Companion — sentences, tan cards, tonal texture, simple screens.
// From Poster: the color-slab method grid, the open-bag slabs, the animated
// checker field behind the timer, the bag hero that bleeds to the top edge.
// New: a floating tab bar with a dedicated Brew button, and method icons.
import { statusBar, checker, icon, methodIcon, methodKind, methods, openBags, bag, grindChart, options } from './shared.js';

const round = (i, label, cls = '') => `<button type="button" class="cs-round ${cls}" aria-label="${label}">${icon[i](20)}</button>`;
const mIcon = (id, s = 20) => methodIcon[methodKind[id]](s);

const bagState = { peak: 'In its window', resting: 'Still resting', low: 'Almost out' };

/** Floating tab pill + a separate Brew button. */
const dock = (active) => `
  <div class="mx-dock">
    <nav class="mx-tabs" aria-label="Main">
      ${[
        ['home', 'Home'],
        ['journal', 'Journal'],
        ['beans', 'Beans'],
        ['gear', 'Gear'],
      ]
        .map(
          ([id, label]) => `
        <button type="button" class="mx-tab" ${id === active ? 'aria-current="page"' : ''}>
          ${icon[id](22)}<span>${label}</span>
        </button>`,
        )
        .join('')}
    </nav>
    <button type="button" class="mx-brew" aria-label="Start a brew">${icon.brew(26)}</button>
  </div>`;

/** Plain stars: no chips, just the glyph, with a full 44px target. */
const plainStars = (n = 4) =>
  Array.from({ length: 5 }, (_, i) => {
    const k = i + 1;
    return `<button type="button" class="star mx-star" data-star="${k}" ${k <= n ? 'data-on' : ''} aria-pressed="${k === n}" aria-label="${k} star${k > 1 ? 's' : ''}">${icon.star(34)}</button>`;
  }).join('');

const home = () => `
<div class="screen cs mx">
  ${checker('c-home-bg', 'cs-bg')}
  ${statusBar()}
  <div class="body cs-body mx-body">
    <header class="cs-top">
      ${round('person', 'Profile and settings')}
      ${round('scan', 'Scan a bag')}
    </header>
    <p class="cs-hello">Good morning</p>
    <h1 class="cs-lead">Your Pink Bourbon is 18 days off roast, right in its window. Brew the usual?</h1>
    <button type="button" class="cs-primary">
      <span class="cs-primary-icon">${mIcon('v60', 22)}</span>
      <span class="cs-primary-text"><span class="cs-primary-title">Start V60</span><span class="cs-primary-sub">15 g · 250 g · grind 22</span></span>
      <span class="mx-primary-go">${icon.arrow(20)}</span>
    </button>

    <section class="cs-sec">
      <h2 class="cs-h2">Or pick a method</h2>
      <div class="mx-tiles">
        ${methods
          .map(
            (m) => `
          <button type="button" class="mx-tile mx-tile-${m.id}">
            ${checker('p-' + m.id, 'mx-tile-art')}
            <span class="mx-tile-foot">
              <span class="mx-tile-icon">${mIcon(m.id, 20)}</span>
              <span class="mx-tile-text">
                <span class="mx-tile-name">${m.name}</span>
                <span class="mx-tile-meta">${m.recipe} · ${m.time}</span>
              </span>
            </span>
          </button>`,
          )
          .join('')}
      </div>
    </section>

    <section class="cs-card cs-draft">
      <p>You brewed a V60 at 7:42 but didn’t pick a bag. Was it one of these?</p>
      <div class="cs-chips">
        <button type="button" class="cs-chip">Pink Bourbon</button>
        <button type="button" class="cs-chip">Kiamaina AA</button>
        <button type="button" class="cs-chip cs-chip-ghost">Not sure</button>
      </div>
    </section>

    <section class="cs-sec">
      <div class="mx-sec-head"><h2 class="cs-h2">Open bags</h2><button type="button" class="mx-link">All beans</button></div>
      <div class="mx-bags">
        ${openBags
          .map(
            (b, i) => `
          <button type="button" class="mx-bag mx-bag-${i}">
            ${checker('m-bag-' + i, 'mx-bag-art')}
            <span class="mx-bag-top"><span class="mx-bag-days">${b.days}</span><span class="mx-bag-state">${bagState[b.state]}</span></span>
            <span class="mx-bag-bottom">
              <span class="mx-bag-name">${b.name}</span>
              <span class="mx-bag-meta">${b.roaster} · ${b.left} g left</span>
            </span>
          </button>`,
          )
          .join('')}
      </div>
    </section>
  </div>
  ${dock('home')}
</div>`;

const RING = 2 * Math.PI * 134;

const timer = () => `
<div class="screen cs mx mx-timer p-timer" data-t-root>
  ${checker('m-timer-bg', 'mx-timer-bg', 'drift')}
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('close', 'Close timer', 'mx-on-dark')}
      <span class="mx-pill">${mIcon('v60', 18)} V60 · your usual</span>
      ${round('more', 'More options', 'mx-on-dark')}
    </header>
    <div class="mx-dial" style="--ring:${RING.toFixed(1)}">
      <svg class="mx-ring" viewBox="0 0 280 280" aria-hidden="true">
        <circle cx="140" cy="140" r="134" class="mx-ring-bg" />
        <circle cx="140" cy="140" r="134" class="mx-ring-fg" />
      </svg>
      <div class="mx-dial-face">
        <span class="mx-clock" data-t="clock">0:52</span>
        <span class="mx-of">of 3:00</span>
      </div>
    </div>
    <p class="mx-kind"><span data-t="step-kind"></span>, <span data-t="step-left"></span> left</p>
    <h2 class="mx-step" data-t="step"></h2>
    <p class="mx-hint" data-t="step-hint"></p>
  </div>
  <div class="mx-sheet">
    <div class="mx-next">
      <span class="mx-next-label">Up next at <span data-t="next-at"></span></span>
      <span class="mx-next-act" data-t="next"></span>
    </div>
    <div class="mx-sheet-actions">
      <button type="button" class="cs-round cs-round-lg" data-t-toggle aria-pressed="false" aria-label="Pause or resume">
        <span data-when="running">${icon.pause(24)}</span><span data-when="paused" hidden>${icon.play(24)}</span>
      </button>
      <button type="button" class="cs-primary cs-primary-slim">Finish brew</button>
    </div>
  </div>
</div>`;

const bagScreen = () => `
<div class="screen cs mx mx-bagscreen">
  ${statusBar()}
  <div class="body">
    <div class="mx-hero">
      ${checker('p-bag-hero', 'mx-hero-art')}
      <header class="cs-top mx-hero-bar">
        ${round('back', 'Back to beans', 'mx-on-light')}
        ${round('share', 'Share bag', 'mx-on-light')}
      </header>
    </div>
    <div class="mx-sheet-body">
      <p class="cs-hello mx-roaster">${bag.roaster} · ${bag.origin}</p>
      <h1 class="mx-title">${bag.name}</h1>
      <div class="cs-tags">
        <span class="cs-tag" data-state="peak">In its window</span>
        <span class="cs-tag">18 days off roast</span>
        <span class="cs-tag">142 g left</span>
      </div>

      <section class="cs-card cs-best">
        <p class="mx-card-label">${mIcon('v60', 18)} Best brew · No. 7</p>
        <p class="cs-say">15 g at grind 22, 94 °C. You called it <em>balanced and sweet</em>.</p>
        <button type="button" class="cs-primary">
          <span class="cs-primary-icon">${icon.play(16)}</span>
          <span class="cs-primary-text"><span class="cs-primary-title">Brew this again</span></span>
        </button>
      </section>

      <section class="cs-card">
        <h2 class="cs-h2">How grind changed things</h2>
        ${grindChart()}
        <p class="cs-note">Around 22 seems to be the sweet spot. Finer than 20 turned bitter.</p>
      </section>

      <section class="cs-card">
        <h2 class="cs-h2">About this coffee</h2>
        <div class="cs-chips cs-notes">${bag.notes.map((n) => `<span class="cs-chip cs-chip-static">${n}</span>`).join('')}</div>
        <dl class="cs-facts">
          <div><dt>From</dt><dd>${bag.producer}</dd></div>
          <div><dt>Variety</dt><dd>${bag.variety}</dd></div>
          <div><dt>Process</dt><dd>${bag.process}</dd></div>
          <div><dt>Grown at</dt><dd>${bag.altitude}</dd></div>
        </dl>
      </section>
    </div>
  </div>
  ${dock('beans')}
</div>`;

const taste = () => `
<div class="screen cs cs-taste mx">
  ${checker('c-taste-bg', 'cs-bg')}
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('close', 'Close')}
      <span class="cs-top-title mx-top-title">${mIcon('v60', 18)} V60 · 3:04</span>
      <button type="button" class="cs-later">Later</button>
    </header>
    <h1 class="cs-lead cs-lead-lg">How did that one taste?</h1>
    <div class="mx-stars" data-stars role="group" aria-label="Rating">${plainStars(4)}</div>
    <p class="cs-stars-label" data-stars-label>Good</p>

    <p class="cs-q">Was it more…</p>
    ${options('acidity', ['Sour', 'Balanced', 'Bitter'], 'sour', 'cs-opts')}
    <p class="cs-q">And the body?</p>
    ${options('strength', ['Weak', 'Right', 'Strong'], 'weak', 'cs-opts')}

    <div class="cs-reply">
      ${checker('c-m-v60', 'cs-avatar cs-avatar-sm')}
      <p data-hint></p>
    </div>
  </div>
  <div class="cs-composer">
    <button type="button" class="cs-input">Add a note…</button>
    <button type="button" class="cs-round cs-round-plain" aria-label="Dictate a note">${icon.mic(20)}</button>
    <button type="button" class="cs-send" aria-label="Save brew">${icon.check(22)}</button>
  </div>
</div>`;

export default {
  name: 'Companion+',
  axis: 'Companion as the base, plus Poster’s method tiles, bag slabs, animated timer field and bleeding bag hero.',
  cls: 'v-companion v-mix',
  screens: () => [
    { label: 'Home', html: home() },
    { label: 'Timer · running', html: timer() },
    { label: 'Bag detail', html: bagScreen() },
    { label: 'Post-brew taste', html: taste() },
  ],
};
