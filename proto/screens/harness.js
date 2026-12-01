import { hydrate, startTimer, wireTaste } from './shared.js';
import broadsheet from './v1-broadsheet.js';
import poster from './v2-poster.js';
import companion from './v3-companion.js';
import companionPlus from './v4-companion-plus.js';

const variants = [broadsheet, poster, companion, companionPlus];

const stage = document.getElementById('stage');
const picker = document.querySelector('.proto-picker');
const highlight = picker.querySelector('.proto-picker-highlight');
const items = [...picker.querySelectorAll('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
let current = 0;
let cleanup = () => {};
let token = 0;

function moveHighlight() {
  const el = items[current];
  highlight.style.width = el.offsetWidth + 'px';
  highlight.style.transform = `translateX(${el.offsetLeft}px)`;
}

function mount(i) {
  cleanup();
  cleanup = () => {};
  stage.innerHTML = '';
  const mine = ++token;
  // Clear first, render next frame, so entrance animations re-run.
  requestAnimationFrame(async () => {
    if (mine !== token) return;
    const v = variants[i];
    document.getElementById('v-name').textContent = v.name;
    document.getElementById('v-axis').textContent = v.axis;
    stage.className = `stage ${v.cls}`;
    stage.innerHTML = v
      .screens()
      .map(
        (s, n) => `
        <figure class="shot" style="--i:${n}">
          <figcaption class="shot-label">${s.label}</figcaption>
          <div class="phone">${s.html}<div class="hi" aria-hidden="true"></div></div>
        </figure>`,
      )
      .join('');
    const timer = startTimer(stage);
    const untaste = wireTaste(stage);
    const unhydrate = await hydrate(stage, timer.progress);
    if (mine !== token) {
      timer.stop();
      untaste();
      unhydrate();
      return;
    }
    cleanup = () => {
      timer.stop();
      untaste();
      unhydrate();
    };
  });
}

function setActive(i) {
  if (i < 0 || i >= variants.length) return;
  current = i;
  items.forEach((el, j) => {
    el.toggleAttribute('data-active', j === i);
    if (j === i) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  });
  moveHighlight();
  const url = new URL(location);
  url.searchParams.set('v', i + 1);
  history.replaceState(null, '', url);
  mount(i);
}

items.forEach((el, i) => el.addEventListener('click', () => setActive(i)));
replay?.addEventListener('click', () => mount(current));
window.addEventListener('resize', moveHighlight);

document.addEventListener('keydown', (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= variants.length) setActive(num - 1);
  else if (e.key === 'ArrowRight') setActive((current + 1) % variants.length);
  else if (e.key === 'ArrowLeft') setActive((current - 1 + variants.length) % variants.length);
  else if (e.key === 'r' || e.key === 'R') mount(current);
});

document.fonts.ready.then(moveHighlight);
setActive((parseInt(new URLSearchParams(location.search).get('v'), 10) || 1) - 1);
// Enable the slide only after first paint, so load doesn't animate.
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
