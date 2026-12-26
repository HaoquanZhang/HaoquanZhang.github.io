import { benchmarks, models } from '../data/leaderboards.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Invert the time coordinate of cubic-bezier(.22, 1, .36, 1) for the counters.
function ease(time) {
  let t = time;
  for (let i = 0; i < 4; i++) {
    const x = t * (0.66 - 0.24 * t + 0.58 * t * t);
    t -= (x - time) / (0.66 - 0.48 * t + 1.74 * t * t);
  }
  return 1 - (1 - t) ** 3;
}

function createColumn(id, scores) {
  const { name, variant, logo, color } = models[id];
  const el = document.createElement('li');
  el.dataset.model = id;
  el.style.setProperty('--color', color);
  el.innerHTML = `
    <span class="lb-bar" aria-hidden="true"><b></b></span>
    <span class="lb-caption" aria-hidden="true">
      <img src="images/leaderboards/${logo}.svg" width="18" height="18" alt="">
      <strong>${name}</strong><small>${variant}</small>
    </span>`;
  return { el, scores, name: `${name} ${variant}`, number: el.querySelector('b') };
}

function initLeaderboard(board) {
  const { metrics, scores } = benchmarks[board.id];
  const columns = Object.entries(scores).map(([id, values]) => createColumn(id, values));
  const heading = board.querySelector('.lb-heading');
  const count = board.querySelector('.lb-count');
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
    <div class="lb-scroll"><ol class="lb-plot" role="list"></ol></div>`);
  const readout = board.querySelector('.lb-readout');
  const viewport = board.querySelector('.lb-scroll');
  const plot = board.querySelector('.lb-plot');
  plot.style.setProperty('--columns', columns.length);

  function positionThumb() {
    const label = controls.querySelector(':checked').parentElement;
    controls.style.setProperty('--left', `${label.offsetLeft}px`);
    controls.style.setProperty('--width', `${label.offsetWidth}px`);
  }

  function inspect(el) {
    plot.querySelector('.is-active')?.classList.remove('is-active');
    el?.classList.add('is-active');
    readout.textContent = el?.getAttribute('aria-label') || '';
  }

  for (const { el } of columns) {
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
  function render(entering = false) {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    inspect(null);
    positionThumb();
    const metric = metrics.find(m => m.key === controls.querySelector(':checked').value);
    const ranked = columns
      .filter(c => Number.isFinite(c.scores[metric.key]))
      .sort((a, b) => b.scores[metric.key] - a.scores[metric.key]);
    count.textContent = metric.count;
    plot.setAttribute('aria-label', `${board.id} · ${metric.label}`);
    plot.style.setProperty('--shown', ranked.length);
    const ceiling = Math.max(10, Math.ceil(ranked[0].scores[metric.key] / 10) * 10);
    const stagger = Math.min(45, 630 / Math.max(1, ranked.length - 1));

    // Keep the actual on-screen state when a second switch interrupts a transition.
    ranked.forEach((c, i) => {
      const score = c.scores[metric.key];
      const x = 100 * (i + 0.5) / ranked.length;
      c.from = c.el.isConnected && c.current ? c.current : { x, score: 0, height: 0 };
      c.to = { x, score, height: score / ceiling };
      c.delay = entering ? i * stagger : 0;
      c.el.style.setProperty('--delay', `${c.delay}ms`);
      c.el.classList.toggle('is-short', c.to.height < 0.17);
      c.el.tabIndex = i === 0 ? 0 : -1;
      const value = score.toFixed(metric.digits) + (metric.unit || '');
      c.el.setAttribute('aria-label', `${c.name} · ${metric.label} ${value}`);
    });
    plot.replaceChildren(...ranked.map(c => c.el));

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
          c.current = progress === 1 ? c.to : { x: mix('x'), height: mix('height'), score: mix('score') };
          c.el.style.left = `${c.current.x}%`;
          c.el.style.setProperty('--level', c.current.height);
          c.number.textContent = c.current.score.toFixed(1);
          moving ||= progress < 1;
        }
        if (moving) frame = requestAnimationFrame(draw);
      }
      draw(begin);
    }

    if (entering && !reducedMotion.matches && 'IntersectionObserver' in window) {
      plot.classList.add('is-waiting');
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.45) start();
      }, { threshold: 0.45 });
      observer.observe(viewport);
    } else {
      start();
    }
  }

  controls.addEventListener('change', () => render());
  new ResizeObserver(positionThumb).observe(controls);
  render(true);
}

document.querySelectorAll('.leaderboard').forEach(initLeaderboard);
