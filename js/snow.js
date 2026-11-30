// Падающий снег, который со временем собирается в сугроб над нижней панелью.

const COLUMN = 4;              // ширина столбца сугроба, px
const GUST_PERIOD = 150;       // примерно раз в 2,5 минуты начинается метель, с
const FULL_DRIFT_AFTER = 240;  // через 4 минуты сугроб может вырасти до максимума, с

export function createSnow(canvas, groundOffset) {
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let flakes = [];
  let drift = new Float32Array(0);
  let running = false;
  let frame = 0;
  let startedAt = 0;
  let lastTick = 0;
  let colors = { flake: '#fff', drift: '#fff' };

  const flake = y => ({
    x: Math.random() * width,
    y: y ?? Math.random() * height,
    r: Math.random() * 1.6 + 0.5,
    speed: Math.random() * 0.3 + 0.14,
    phase: Math.random() * Math.PI * 2,
    alpha: Math.random() * 0.35 + 0.18,
  });

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const sameWidth = window.innerWidth === width;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const next = new Float32Array(Math.ceil(width / COLUMN) + 2);
    if (sameWidth) next.set(drift.subarray(0, next.length));
    drift = next;
  }

  function settle() {
    // снег осыпается с крутых склонов на соседние столбцы
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < drift.length - 1; i++) {
        const diff = drift[i] - drift[i + 1];
        if (Math.abs(diff) > 1.2) {
          drift[i] -= diff * 0.18;
          drift[i + 1] += diff * 0.18;
        }
      }
    }
  }

  function drawDrift(groundY) {
    if (!drift.some(h => h > 0.3)) return;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 2);
    drift.forEach((h, i) => ctx.lineTo(i * COLUMN, groundY - h));
    ctx.lineTo(width, groundY + 2);
    ctx.closePath();
    ctx.shadowColor = 'rgba(0, 0, 0, .18)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = -1;
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = colors.drift;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const dt = Math.min(3, (now - lastTick) / 16.7) || 1;
    lastTick = now;

    const elapsed = (now - startedAt) / 1000;
    const gust = Math.max(0, Math.sin((elapsed * 2 * Math.PI) / GUST_PERIOD - 1.2)) ** 6;
    const maxDrift = 8 + 30 * Math.min(1, elapsed / FULL_DRIFT_AFTER);
    const activeFlakes = Math.round(flakes.length * (0.45 + 0.55 * gust));
    const groundY = height - groundOffset();

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = colors.flake;

    flakes.forEach((f, i) => {
      if (i >= activeFlakes && f.y < 0) return; // ждёт следующей метели

      f.y += f.speed * (1 + gust * 1.6) * dt;
      f.phase += 0.012 * dt;
      f.x += (Math.sin(f.phase) * 0.22 + gust * 0.9) * dt;
      if (f.x > width + 4) f.x -= width + 8;

      const column = Math.max(0, Math.min(drift.length - 1, Math.round(f.x / COLUMN)));
      if (f.y >= groundY - drift[column]) {
        if (drift[column] < maxDrift) drift[column] += f.r * (7 + 7 * gust);
        Object.assign(f, flake(-4 - Math.random() * height * 0.3));
        return;
      }

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    settle();
    drawDrift(groundY);
    frame = requestAnimationFrame(tick);
  }

  function start() {
    flakes = Array.from({ length: Math.max(24, Math.round(width / 9)) }, () => flake());
    drift.fill(0);
    startedAt = lastTick = performance.now();
    running = true;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    drift.fill(0);
    ctx.clearRect(0, 0, width, height);
  }

  window.addEventListener('resize', resize);
  resize();

  return {
    /** Включить или выключить снег; цвета берутся из текущей темы. */
    set(enabled) {
      const css = getComputedStyle(document.documentElement);
      colors = {
        flake: css.getPropertyValue('--snow').trim() || '#fff',
        drift: css.getPropertyValue('--drift').trim() || '#fff',
      };
      const on = enabled && !reducedMotion;
      if (on && !running) start();
      if (!on && running) stop();
    },
  };
}
