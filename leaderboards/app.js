import { benchmarks, models } from '../data/leaderboards.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The published metrics are already on a 0–100 scale. Never rescale to the visible cohort.
function indexScores({ PixelBench, HorizonVideo }) {
  const rows = [];
  for (const [id, { t2p, i2p, accuracy }] of Object.entries(PixelBench.scores)) {
    const { fgs, rate } = HorizonVideo.scores[id] ?? {};
    if (![t2p, i2p, accuracy, fgs, rate].every(Number.isFinite)) continue;
    const symbolic = (t2p + i2p + accuracy) / 3;
    const agentic = (fgs + rate) / 2;
    rows.push({ id, symbolic, agentic, total: (symbolic + agentic) / 2 });
  }
  return rows.sort((a, b) => b.total - a.total);
}

function renderIndex() {
  const body = document.querySelector('.vii tbody');
  const rows = indexScores(benchmarks);
  const points = new Intl.NumberFormat('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let rank = 0;
  rows.forEach(({ id, symbolic, agentic, total }, i) => {
    if (total !== rows[i - 1]?.total) rank = i + 1;
    const { name, variant, logo, color } = models[id];
    const row = body.insertRow();
    row.dataset.model = id;
    row.style.setProperty('--color', color);
    row.style.setProperty('--delay', `${Math.min(i * 45, 630)}ms`);
    row.innerHTML = `
      <td class="vii-rank">${rank}</td>
      <th scope="row"><div class="vii-model">
        <img src="../images/leaderboards/${logo}.svg" width="20" height="20" alt="">
        <span>${name} <span>${variant}</span></span>
      </div></th>
      <td class="vii-total"><div class="vii-score">
        ${points.format(total)}
        <span class="vii-track" aria-hidden="true" style="--score: ${total}%"></span>
      </div></td>
      <td>${points.format(symbolic)}</td>
      <td>${points.format(agentic)}</td>`;
  });
  if (!rows.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = 'No models have results for all five metrics yet.';
  }
}

// Invert the time coordinate of cubic-bezier(.22, 1, .36, 1) for the counters.
function ease(time) {
  let t = time;
  for (let i = 0; i < 4; i++) {
    const x = t * (0.66 - 0.24 * t + 0.58 * t * t);
    t -= (x - time) / (0.66 - 0.48 * t + 1.74 * t * t);
  }
  return 1 - (1 - t) ** 3;
}

function createEntry(id, scores) {
  const { name, variant, logo, color } = models[id];
  const el = document.createElement('li');
  el.dataset.model = id;
  el.style.setProperty('--color', color);
  el.innerHTML = `
    <span class="lb-bar" aria-hidden="true"><b></b></span>
    <span class="lb-caption" aria-hidden="true">
      <img src="../images/leaderboards/${logo}.svg" width="21" height="21" alt="">
      <strong>${name}</strong><small>${variant}</small>
    </span>`;
  return { el, scores, name: `${name} ${variant}`, number: el.querySelector('b') };
}

function showRankChange(entry, change, previousMetric) {
  entry.el.querySelector('.lb-delta')?.remove();
  entry.el.removeAttribute('aria-description');
  if (!change) return;

  const places = Math.abs(change);
  const marker = document.createElement('span');
  marker.className = `lb-delta ${change > 0 ? 'is-up' : 'is-down'}`;
  marker.innerHTML = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor"
    stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 2l4 4-4 4"/>
  </svg>${places}`;
  entry.el.querySelector('.lb-caption').append(marker);
  entry.el.setAttribute('aria-description',
    `${change > 0 ? 'Up' : 'Down'} ${places} ${places === 1 ? 'place' : 'places'} from ${previousMetric.label}.`);
}

function initLeaderboard(board) {
  const { metrics, scores } = benchmarks[board.id];
  const entries = Object.entries(scores).map(([id, values]) => createEntry(id, values));
  const heading = board.querySelector('.lb-heading');
  const controls = document.createElement('div');
  controls.className = 'lb-metrics';
  controls.setAttribute('role', 'radiogroup');
  controls.setAttribute('aria-label', `${board.id} metric`);
  controls.innerHTML = metrics.map(({ key, label }, index) => `
    <label><input type="radio" name="${board.id}" value="${key}" ${index === 0 ? 'checked' : ''}>${label}</label>
  `).join('');
  heading.append(controls);
  board.insertAdjacentHTML('beforeend', `
    <div class="lb-readout" aria-hidden="true"></div>
    <ol class="lb-plot" role="list"></ol>`);
  const readout = board.querySelector('.lb-readout');
  const plot = board.querySelector('.lb-plot');
  // Reserve the same space when switching between tracks with different coverage.
  plot.style.setProperty('--capacity', entries.length);

  function positionThumb() {
    const label = controls.querySelector(':checked').parentElement;
    controls.style.setProperty('--left', `${label.offsetLeft}px`);
    controls.style.setProperty('--width', `${label.offsetWidth}px`);
  }

  function fitLabels() {
    const caption = plot.querySelector('.lb-caption');
    const stacked = getComputedStyle(plot).getPropertyValue('--row');
    const extent = stacked
      ? plot.clientWidth - caption.offsetWidth
      : plot.clientHeight - caption.offsetHeight;
    // Decide from the final length, so a counter never jumps during its rise.
    for (const { el, to } of entries) {
      if (!el.isConnected) continue;
      const needed = stacked && to.score >= 10 ? 35 : 28;
      el.classList.toggle('is-short', to.level * extent < needed);
    }
  }

  function inspect(el) {
    plot.querySelector('.is-active')?.classList.remove('is-active');
    el?.classList.add('is-active');
    readout.textContent = el?.getAttribute('aria-label') || '';
  }

  for (const { el } of entries) {
    el.onpointerenter = event => {
      if (event.pointerType !== 'touch') inspect(el);
    };
    el.onpointerleave = () => inspect(plot.querySelector(':focus-visible'));
    el.onfocus = () => inspect(el);
    el.onblur = () => inspect(null);
    el.onclick = () => el.focus({ preventScroll: true });
  }

  // One tab stop per chart; the arrow keys follow the current visual ranking.
  plot.addEventListener('keydown', event => {
    const moves = {
      ArrowLeft: event.target.previousElementSibling,
      ArrowRight: event.target.nextElementSibling,
      ArrowUp: event.target.previousElementSibling,
      ArrowDown: event.target.nextElementSibling,
      Home: plot.firstElementChild,
      End: plot.lastElementChild
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    plot.querySelector('[tabindex="0"]').tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  });

  let observer;
  let frame;
  let previousMetric;
  let previousRanks = new Map();

  function render(entering = false) {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    inspect(null);
    positionThumb();
    const selected = controls.querySelector(':checked').value;
    const metric = metrics.find(m => m.key === selected);
    const ranked = entries
      .filter(c => Number.isFinite(c.scores[metric.key]))
      .sort((a, b) => b.scores[metric.key] - a.scores[metric.key]);
    plot.setAttribute('aria-label', `${board.id} · ${metric.label}`);
    plot.style.setProperty('--shown', ranked.length);
    const ceiling = Math.max(10, Math.ceil(ranked[0].scores[metric.key] / 10) * 10);
    const stagger = Math.min(45, 630 / Math.max(1, ranked.length - 1));

    // Keep the actual on-screen state when a second switch interrupts a transition.
    ranked.forEach((c, i) => {
      const score = c.scores[metric.key];
      const position = 100 * (i + 0.5) / ranked.length;
      c.from = c.el.isConnected && c.current ? c.current : { position, score: 0, level: 0 };
      c.to = { position, score, level: score / ceiling };
      c.delay = entering ? i * stagger : 0;
      c.el.style.setProperty('--delay', `${c.delay}ms`);
      c.el.tabIndex = i === 0 ? 0 : -1;
      const value = score.toFixed(metric.digits) + (metric.unit || '');
      c.el.setAttribute('aria-label', `${c.name} · ${metric.label} ${value}`);
      showRankChange(c, (previousRanks.get(c) ?? i) - i, previousMetric);
    });
    // Compare settled bar positions, never an intermediate frame or a missing result.
    previousRanks = new Map(ranked.map((entry, i) => [entry, i]));
    previousMetric = metric;
    plot.replaceChildren(...ranked.map(c => c.el));
    fitLabels();

    const duration = entering ? 900 : 780;
    function start() {
      observer?.disconnect();
      plot.classList.remove('is-waiting');
      plot.classList.toggle('is-entering', entering && !reducedMotion.matches);
      const begin = performance.now();
      function draw(now) {
        let moving = false;
        for (const c of ranked) {
          const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - begin - c.delay) / duration));
          const t = ease(progress);
          const mix = key => c.from[key] + (c.to[key] - c.from[key]) * t;
          c.current = progress === 1 ? c.to : { position: mix('position'), level: mix('level'), score: mix('score') };
          // CSS maps the same rank and score to either orientation, even mid-animation.
          c.el.style.setProperty('--position', `${c.current.position}%`);
          c.el.style.setProperty('--level', c.current.level);
          c.number.textContent = c.current.score.toFixed(1);
          moving ||= progress < 1;
        }
        if (moving) frame = requestAnimationFrame(draw);
        else plot.classList.remove('is-entering');
      }
      draw(begin);
    }

    // Do not leave a partially visible chart blank below the index on first paint.
    const belowFold = entering && plot.getBoundingClientRect().top >= window.innerHeight;
    if (belowFold && !reducedMotion.matches && 'IntersectionObserver' in window) {
      plot.classList.add('is-waiting');
      observer = new IntersectionObserver(([entry]) => {
        const tooTall = entry.boundingClientRect.height * 0.45 > window.innerHeight;
        if (entry.intersectionRatio >= 0.45 || (entry.isIntersecting && tooTall)) start();
      }, { threshold: 0.45 });
      observer.observe(plot);
    } else {
      start();
    }
  }

  controls.addEventListener('change', () => render());
  new ResizeObserver(positionThumb).observe(controls);
  new ResizeObserver(fitLabels).observe(plot);
  render(true);
}

renderIndex();
document.querySelectorAll('.leaderboard').forEach(initLeaderboard);
