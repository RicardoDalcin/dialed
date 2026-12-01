// Direction 3 — Companion.
// Axis: conversational and soft. The app speaks in full sentences (Pi), every
// surface is a rounded tan card, checkers are tonal textures and round avatars
// rather than statements.
import { statusBar, tabBar, checker, icon, methods, openBags, bag, steps, grindChart, stars, options } from './shared.js';

const round = (i, label, cls = '') => `<button type="button" class="cs-round ${cls}" aria-label="${label}">${icon[i](20)}</button>`;

const bagCovers = ['c-bag-cover', 'c-m-aero', 'c-m-espresso'];
const bagState = { peak: 'In its window', resting: 'Still resting', low: 'Almost out' };

const home = () => `
<div class="screen cs">
  ${checker('c-home-bg', 'cs-bg')}
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('person', 'Profile and settings')}
      ${round('scan', 'Scan a bag')}
    </header>
    <p class="cs-hello">Good morning</p>
    <h1 class="cs-lead">Your Pink Bourbon is 18 days off roast, right in its window. Brew the usual?</h1>
    <button type="button" class="cs-primary">
      <span class="cs-primary-icon">${icon.play(16)}</span>
      <span class="cs-primary-text"><span class="cs-primary-title">Start V60</span><span class="cs-primary-sub">15 g · 250 g · grind 22</span></span>
    </button>
    <button type="button" class="cs-text">or log a brew you already made</button>

    <section class="cs-sec">
      <h2 class="cs-h2">Something else?</h2>
      <div class="cs-methods">
        ${methods
          .slice(1)
          .map(
            (m) => `
          <button type="button" class="cs-method">
            ${checker('c-m-' + m.id, 'cs-avatar')}
            <span class="cs-method-name">${m.name}</span>
            <span class="cs-method-meta">${m.time}</span>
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
      <h2 class="cs-h2">Open bags</h2>
      <ul class="cs-bags">
        ${openBags
          .map(
            (b, i) => `
          <li>
            <button type="button" class="cs-bag" data-state="${b.state}">
              ${checker(bagCovers[i], 'cs-avatar cs-avatar-lg')}
              <span class="cs-bag-text">
                <span class="cs-bag-name">${b.name}</span>
                <span class="cs-bag-meta">${b.roaster} · ${b.days} days · ${b.left} g</span>
              </span>
              <span class="cs-tag" data-state="${b.state}">${bagState[b.state]}</span>
            </button>
          </li>`,
          )
          .join('')}
      </ul>
    </section>
  </div>
  ${tabBar('brew', 'both')}
</div>`;

const RING = 2 * Math.PI * 146;

const timer = () => `
<div class="screen cs cs-timer" data-t-root>
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('close', 'Close timer')}
      <span class="cs-top-title">V60 · your usual</span>
      ${round('more', 'More options')}
    </header>
    <div class="cs-orb-wrap" style="--ring:${RING.toFixed(1)}">
      <svg class="cs-ring" viewBox="0 0 300 300" aria-hidden="true">
        <circle cx="150" cy="150" r="146" class="cs-ring-bg" />
        <circle cx="150" cy="150" r="146" class="cs-ring-fg" />
      </svg>
      ${checker('c-timer-orb', 'cs-orb', 'ripple')}
    </div>
    <p class="cs-clock"><span data-t="clock">0:52</span></p>
    <p class="cs-step-kind"><span data-t="step-kind"></span>, <span data-t="step-left"></span> left</p>
    <h2 class="cs-step" data-t="step"></h2>
    <p class="cs-step-hint" data-t="step-hint"></p>
    <div class="cs-card cs-next">
      <span class="cs-next-label">Up next at <span data-t="next-at"></span></span>
      <span class="cs-next-act" data-t="next"></span>
    </div>
  </div>
  <div class="cs-actions">
    <button type="button" class="cs-round cs-round-lg" data-t-toggle aria-pressed="false" aria-label="Pause or resume">
      <span data-when="running">${icon.pause(24)}</span><span data-when="paused" hidden>${icon.play(24)}</span>
    </button>
    <button type="button" class="cs-primary cs-primary-slim">Finish brew</button>
  </div>
</div>`;

const bagScreen = () => `
<div class="screen cs">
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('back', 'Back to beans')}
      ${round('share', 'Share bag')}
    </header>
    <div class="cs-bag-hero">
      ${checker('c-bag-hero', 'cs-bag-hero-art')}
      ${checker('c-bag-cover', 'cs-cover')}
    </div>
    <p class="cs-hello cs-center">${bag.roaster}</p>
    <h1 class="cs-title">${bag.name}</h1>
    <div class="cs-tags cs-center-row">
      <span class="cs-tag" data-state="peak">In its window</span>
      <span class="cs-tag">18 days off roast</span>
      <span class="cs-tag">142 g left</span>
    </div>

    <section class="cs-card cs-best">
      <p class="cs-say">Your best cup was brew No. 7: 15 g at grind 22, 94 °C. You called it <em>balanced and sweet</em>.</p>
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
        <div><dt>From</dt><dd>${bag.producer}, ${bag.origin}</dd></div>
        <div><dt>Variety</dt><dd>${bag.variety}</dd></div>
        <div><dt>Process</dt><dd>${bag.process}</dd></div>
        <div><dt>Grown at</dt><dd>${bag.altitude}</dd></div>
      </dl>
    </section>
  </div>
  ${tabBar('beans', 'both')}
</div>`;

const taste = () => `
<div class="screen cs cs-taste">
  ${checker('c-taste-bg', 'cs-bg')}
  ${statusBar()}
  <div class="body cs-body">
    <header class="cs-top">
      ${round('close', 'Close')}
      <span class="cs-top-title">V60 · 3:04</span>
      <button type="button" class="cs-later">Later</button>
    </header>
    <h1 class="cs-lead cs-lead-lg">How did that one taste?</h1>
    <div class="cs-stars" data-stars role="group" aria-label="Rating">${stars(4, 30)}</div>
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
  name: 'Companion',
  axis: 'Conversational and soft: the app speaks in sentences, rounded tan cards, checkers as tonal texture and avatars.',
  cls: 'v-companion',
  screens: () => [
    { label: 'Brew · home', html: home() },
    { label: 'Timer · running', html: timer() },
    { label: 'Bag detail', html: bagScreen() },
    { label: 'Post-brew taste', html: taste() },
  ],
};
