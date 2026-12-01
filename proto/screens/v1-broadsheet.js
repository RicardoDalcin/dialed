// Direction 1 — Broadsheet.
// Axis: typography-led and flat. Rules instead of cards, an index instead of
// tiles, checkers as captioned plates like figures in a printed journal.
import { statusBar, tabBar, checker, icon, methods, openBags, bag, brews, steps, fmt, grindChart, stars, options } from './shared.js';

const bar = (left, title, right) => `
  <header class="bs-bar">
    ${left}
    <span class="bs-bar-title">${title}</span>
    ${right}
  </header>`;

const ib = (i, label) => `<button type="button" class="bs-ib" aria-label="${label}">${icon[i](22)}</button>`;

const home = () => `
<div class="screen">
  ${statusBar()}
  <div class="body bs-body">
    <header class="bs-mast">
      <div class="bs-mast-meta"><span>Sunday, 30 November</span><span>No. 214</span></div>
      <h1 class="bs-wordmark">Dialed</h1>
      <p class="bs-mast-sub">A journal of the morning cup</p>
    </header>

    <figure class="bs-plate">
      ${checker('b-home-plate', 'bs-plate-art bs-r-53')}
      <figcaption><span class="bs-cap-n">Fig. 1</span>Friedhats’ Pink Bourbon is 18 days off roast, inside its window.</figcaption>
    </figure>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Brew</h2><span>One tap, standard recipe</span></div>
      <ol class="bs-index">
        ${methods
          .map(
            (m) => `
          <li>
            <button type="button" class="bs-index-row">
              ${checker('b-m-' + m.id, 'bs-spec')}
              <span class="bs-index-main">
                <span class="bs-index-name">${m.name}</span>
                <span class="bs-index-meta">${m.type} · ${m.recipe} · ${m.time}</span>
              </span>
              <span class="bs-index-go">${icon.arrow(20)}</span>
            </button>
          </li>`,
          )
          .join('')}
      </ol>
    </section>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Unfinished</h2><span>1 draft</span></div>
      <p class="bs-draft"><span class="bs-draft-time">7:42</span>A V60 brewed this morning, <em>no bag chosen yet.</em> <button type="button" class="bs-link">Choose the bag</button></p>
    </section>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Open bags</h2><span>3 bags</span></div>
      <ul class="bs-bags">
        ${openBags
          .map(
            (b) => `
          <li class="bs-bag" data-state="${b.state}">
            <span class="bs-bag-main">
              <span class="bs-label">${b.roaster}</span>
              <span class="bs-bag-name">${b.name}</span>
            </span>
            <span class="bs-bag-days"><span class="bs-num">${b.days}</span><span class="bs-label">days</span></span>
            <span class="bs-bag-left" style="--f:${(b.left / b.of).toFixed(3)}"><span class="bs-meter"></span>${b.left} g left${b.state === 'low' ? ' · almost out' : ''}</span>
          </li>`,
          )
          .join('')}
      </ul>
    </section>
  </div>
  ${tabBar('brew', 'text')}
</div>`;

const timer = () => `
<div class="screen" data-t-root>
  ${statusBar()}
  <div class="body bs-body">
    ${bar(ib('close', 'Close timer'), 'V60 · Standard recipe', ib('more', 'More options'))}
    <figure class="bs-plate bs-t-plate">
      ${checker('b-timer-plate', 'bs-plate-art bs-r-wide', 'swirl-progress')}
      <figcaption><span class="bs-cap-n">Fig. 2</span>The swirl tightens as the brew goes on.</figcaption>
    </figure>
    <div class="bs-clock-row">
      <span class="bs-clock" data-t="clock">0:52</span>
      <span class="bs-clock-of">of 3:00</span>
    </div>
    <div class="bs-progress" aria-hidden="true"><span></span></div>
    <p class="bs-label bs-t-kind"><span data-t="step-index"></span> · <span data-t="step-kind"></span></p>
    <h2 class="bs-t-step" data-t="step"></h2>
    <p class="bs-t-hint"><span data-t="step-hint"></span> <span class="bs-t-left"><span data-t="step-left"></span> left</span></p>
    <ol class="bs-t-steps">
      ${steps
        .map(
          (s, i) => `
        <li data-t-step="${i}">
          <span class="bs-ts-time">${fmt(s.start)}</span>
          <span class="bs-ts-act">${s.action}</span>
          <span class="bs-ts-kind">${s.kind}</span>
        </li>`,
        )
        .join('')}
    </ol>
  </div>
  <div class="bs-actions">
    <button type="button" class="bs-btn bs-btn-ghost" data-t-toggle aria-pressed="false"><span data-when="running">Pause</span><span data-when="paused" hidden>Resume</span></button>
    <button type="button" class="bs-btn bs-btn-ink">Finish brew</button>
  </div>
</div>`;

const bagScreen = () => `
<div class="screen">
  ${statusBar()}
  <div class="body bs-body">
    ${bar(ib('back', 'Back to beans'), 'Beans', ib('share', 'Share bag'))}
    <div class="bs-bag-hero">
      ${checker('b-bag-plate', 'bs-bag-plate')}
      <div class="bs-bag-hero-text">
        <span class="bs-label">${bag.roaster}</span>
        <h1 class="bs-bag-title">${bag.name}</h1>
        <p class="bs-bag-origin">${bag.origin}<br />${bag.process}</p>
      </div>
    </div>

    <dl class="bs-figures">
      <div><dt class="bs-label">Off roast</dt><dd><span class="bs-num">18</span> days</dd></div>
      <div><dt class="bs-label">Left</dt><dd><span class="bs-num">142</span> g</dd></div>
      <div><dt class="bs-label">Brews</dt><dd><span class="bs-num">7</span></dd></div>
    </dl>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Best brew</h2><span>No. 7, 28 November</span></div>
      <div class="bs-best">
        <p class="bs-best-score"><span class="bs-num">4.5</span><span class="bs-label">of 5</span></p>
        <blockquote class="bs-best-quote">“Balanced, sweet, a little juicy.”</blockquote>
      </div>
      <p class="bs-best-recipe">V60 · 15 g · 250 g · grind 22 · 94 °C · 3:05</p>
      <button type="button" class="bs-btn bs-btn-ink bs-wide">Brew this again ${icon.arrow(18)}</button>
    </section>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Grind against rating</h2><span>V60 · Comandante C40</span></div>
      <div class="bs-chart">${grindChart()}</div>
      <p class="bs-chart-cap"><span class="bs-cap-n">Fig. 3</span>Ratings peak at 22 clicks; finer turns bitter.</p>
    </section>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>The coffee</h2></div>
      <dl class="bs-facts">
        <div><dt>Producer</dt><dd>${bag.producer}</dd></div>
        <div><dt>Variety</dt><dd>${bag.variety}</dd></div>
        <div><dt>Process</dt><dd>${bag.process}</dd></div>
        <div><dt>Altitude</dt><dd>${bag.altitude}</dd></div>
        <div><dt>Roasted</dt><dd>${bag.roasted} · ${bag.roast}</dd></div>
        <div><dt>Notes</dt><dd>${bag.notes.join(', ')}</dd></div>
      </dl>
    </section>

    <section class="bs-sec">
      <div class="bs-sec-head"><h2>Brews</h2><span>By rating</span></div>
      <ol class="bs-brews">
        ${[...brews]
          .sort((a, b) => b.rating - a.rating)
          .map(
            (b) => `
          <li><span class="bs-brews-n">No. ${b.n}</span><span class="bs-brews-taste">${b.taste}</span><span class="bs-brews-meta">grind ${b.grind} · ${b.date}</span><span class="bs-brews-r">${b.rating}</span></li>`,
          )
          .join('')}
      </ol>
    </section>
  </div>
  ${tabBar('beans', 'text')}
</div>`;

const taste = () => `
<div class="screen">
  ${statusBar()}
  <div class="body bs-body">
    ${bar(ib('close', 'Close'), 'Brew No. 8', '<button type="button" class="bs-link bs-bar-link">Rate later</button>')}
    <p class="bs-label bs-taste-meta">V60 · 15 g · 250 g · 3:04 · Pink Bourbon</p>
    <h1 class="bs-taste-title">How was it?</h1>
    <div class="bs-stars" data-stars role="group" aria-label="Rating">${stars(4, 34)}</div>
    <p class="bs-stars-label" data-stars-label>Good</p>

    <div class="bs-q"><span class="bs-label">Taste</span>${options('acidity', ['Sour', 'Balanced', 'Bitter'], 'sour', 'bs-opts')}</div>
    <div class="bs-q"><span class="bs-label">Strength</span>${options('strength', ['Weak', 'Right', 'Strong'], 'weak', 'bs-opts')}</div>

    <figure class="bs-plate bs-taste-plate">${checker('b-taste-plate', 'bs-plate-art bs-r-banner')}</figure>

    <aside class="bs-pull">
      <span class="bs-label">Next time</span>
      <p data-hint></p>
    </aside>

    <button type="button" class="bs-details">
      <span><span class="bs-details-title">Tasting details</span><span class="bs-details-sub">Acidity, sweetness, body, notes</span></span>
      ${icon.plus(20)}
    </button>
  </div>
  <div class="bs-actions">
    <button type="button" class="bs-btn bs-btn-ghost">Save as recipe</button>
    <button type="button" class="bs-btn bs-btn-ink">Save brew</button>
  </div>
</div>`;

export default {
  name: 'Broadsheet',
  axis: 'Typography-led and flat: rules over cards, an index over tiles, checkers as captioned plates.',
  cls: 'v-broadsheet',
  screens: () => [
    { label: 'Brew · home', html: home() },
    { label: 'Timer · running', html: timer() },
    { label: 'Bag detail', html: bagScreen() },
    { label: 'Post-brew taste', html: taste() },
  ],
};
