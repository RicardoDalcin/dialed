// Direction 2 — Poster.
// Axis: color-blocked and loud. Every method, bag and moment gets its own slab
// of deep color with a full-bleed distorted checker; a huge display serif does
// the talking. Fable's dark feature sections, pushed further.
import { statusBar, tabBar, checker, icon, methods, openBags, bag, steps, grindChart, stars, options } from './shared.js';

const round = (i, label, cls = '') => `<button type="button" class="ps-round ${cls}" aria-label="${label}">${icon[i](20)}</button>`;

const home = () => `
<div class="screen">
  ${statusBar()}
  <div class="body ps-body">
    <header class="ps-top">
      <span class="ps-logo">Dialed</span>
      ${round('person', 'Profile and settings')}
    </header>
    <h1 class="ps-display">Morning.<br /><em>What are we brewing?</em></h1>

    <div class="ps-tiles">
      ${methods
        .map(
          (m) => `
        <button type="button" class="ps-tile ps-tile-${m.id}">
          ${checker('p-' + m.id, 'ps-tile-art')}
          <span class="ps-play" aria-hidden="true">${icon.play(16)}</span>
          <span class="ps-tile-foot">
            <span class="ps-tile-name">${m.name}</span>
            <span class="ps-tile-meta">${m.recipe} · ${m.time}</span>
          </span>
        </button>`,
        )
        .join('')}
    </div>

    <section class="ps-draft">
      <div>
        <span class="ps-eyebrow">Unfinished · 7:42</span>
        <p>Your V60 is waiting for a bag.</p>
      </div>
      <button type="button" class="ps-chip">Choose</button>
    </section>

    <section class="ps-sec">
      <div class="ps-sec-head"><h2>Open bags</h2><button type="button" class="ps-link">All beans</button></div>
      <div class="ps-bags">
        ${openBags
          .map(
            (b, i) => `
          <article class="ps-bag ps-bag-${i}">
            <span class="ps-bag-days"><span class="ps-num">${b.days}</span>days off roast</span>
            <span class="ps-bag-name">${b.name}</span>
            <span class="ps-bag-meta">${b.roaster} · ${b.left} g left</span>
          </article>`,
          )
          .join('')}
      </div>
    </section>
  </div>
  ${tabBar('brew', 'icon')}
</div>`;

const timer = () => `
<div class="screen p-timer" data-t-root>
  ${checker('p-timer-bg', 'ps-timer-bg', 'drift')}
  ${statusBar()}
  <div class="body ps-body ps-timer-body">
    <header class="ps-tbar">
      ${round('close', 'Close timer', 'on-dark')}
      <span class="ps-pill">V60 · Standard</span>
      ${round('more', 'More options', 'on-dark')}
    </header>
    <div class="ps-clock" data-t="clock">0:52</div>
    <div class="ps-segs" aria-hidden="true">
      ${steps.map((s, i) => `<span data-t-step="${i}" style="flex-grow:${s.end - s.start}"></span>`).join('')}
    </div>
    <p class="ps-kind"><span data-t="step-kind"></span> · <span data-t="step-left"></span> left</p>
    <h2 class="ps-step" data-t="step"></h2>
    <p class="ps-hint" data-t="step-hint"></p>
  </div>
  <div class="ps-sheet">
    <div class="ps-next">
      <span class="ps-eyebrow">Up next at <span data-t="next-at"></span></span>
      <span class="ps-next-act" data-t="next"></span>
    </div>
    <div class="ps-sheet-actions">
      <button type="button" class="ps-pause" data-t-toggle aria-pressed="false" aria-label="Pause or resume">
        <span data-when="running">${icon.pause(26)}</span><span data-when="paused" hidden>${icon.play(26)}</span>
      </button>
      <button type="button" class="ps-finish">Finish brew</button>
    </div>
  </div>
</div>`;

const bagScreen = () => `
<div class="screen ps-bagscreen">
  ${statusBar()}
  <div class="body ps-body ps-flush">
    <div class="ps-hero">
      ${checker('p-bag-hero', 'ps-hero-art')}
      <header class="ps-tbar ps-hero-bar">
        ${round('back', 'Back to beans', 'on-light')}
        ${round('share', 'Share bag', 'on-light')}
      </header>
    </div>
    <div class="ps-label">
      <span class="ps-eyebrow">${bag.roaster} · ${bag.origin}</span>
      <h1>${bag.name}</h1>
      <p>${bag.roast} roast · ${bag.notes.join(', ')}</p>
    </div>

    <div class="ps-stats">
      <div class="ps-s-green"><span class="ps-num">18</span><span>days off roast</span></div>
      <div class="ps-s-blue"><span class="ps-num">142</span><span>grams left</span></div>
      <div class="ps-s-orange"><span class="ps-num">7</span><span>brews</span></div>
    </div>

    <section class="ps-best">
      <span class="ps-eyebrow">Best brew · No. 7</span>
      <div class="ps-best-row">
        <span class="ps-best-score">4.5</span>
        <p>Balanced, sweet, a little juicy.</p>
      </div>
      <div class="ps-recipe">
        <span>15 g</span><span>250 g</span><span>Grind 22</span><span>94 °C</span><span>3:05</span>
      </div>
      <button type="button" class="ps-cta">Brew this again ${icon.arrow(18)}</button>
    </section>

    <section class="ps-card">
      <div class="ps-sec-head"><h2>Grind vs. rating</h2><span class="ps-card-aside">Comandante C40</span></div>
      ${grindChart()}
    </section>

    <section class="ps-card">
      <div class="ps-sec-head"><h2>The coffee</h2></div>
      <dl class="ps-facts">
        <div><dt>Producer</dt><dd>${bag.producer}</dd></div>
        <div><dt>Variety</dt><dd>${bag.variety}</dd></div>
        <div><dt>Process</dt><dd>${bag.process}</dd></div>
        <div><dt>Altitude</dt><dd>${bag.altitude}</dd></div>
      </dl>
    </section>
  </div>
  ${tabBar('beans', 'icon')}
</div>`;

const taste = () => `
<div class="screen ps-tastescreen">
  ${statusBar()}
  <div class="body ps-flush">
    <header class="ps-taste-head">
      <div class="ps-tbar">
        ${round('close', 'Close', 'on-dark')}
        <button type="button" class="ps-later">Rate later</button>
      </div>
      <span class="ps-eyebrow">Brew No. 8 · V60 · 3:04</span>
      <h1>How was <em>it?</em></h1>
    </header>
    ${checker('p-taste', 'ps-taste-strip')}
    <div class="ps-taste-body">
      <div class="ps-stars" data-stars role="group" aria-label="Rating">${stars(4, 40)}</div>
      <p class="ps-stars-label" data-stars-label>Good</p>

      <h3 class="ps-q">Taste</h3>
      ${options('acidity', ['Sour', 'Balanced', 'Bitter'], 'sour', 'ps-seg')}
      <h3 class="ps-q">Strength</h3>
      ${options('strength', ['Weak', 'Right', 'Strong'], 'weak', 'ps-seg')}

      <aside class="ps-hint-card">
        <span class="ps-eyebrow">Next time</span>
        <p data-hint></p>
      </aside>

      <button type="button" class="ps-more">Add tasting details ${icon.plus(18)}</button>
    </div>
  </div>
  <div class="ps-bottom">
    <button type="button" class="ps-save">Save brew</button>
  </div>
</div>`;

export default {
  name: 'Poster',
  axis: 'Color-blocked and loud: deep slabs, full-bleed checker fields, a huge display serif.',
  cls: 'v-poster',
  screens: () => [
    { label: 'Brew · home', html: home() },
    { label: 'Timer · running', html: timer() },
    { label: 'Bag detail', html: bagScreen() },
    { label: 'Post-brew taste', html: taste() },
  ],
};
