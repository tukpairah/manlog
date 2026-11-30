// Маленькие SVG- и HTML-графики. Цвета берутся из CSS-переменных темы.
import { fromISO } from './utils.js';
import { t, formatDateShort } from './i18n.js';

let gradientId = 0;

/** Линия с заливкой. points: [{d: 'YYYY-MM-DD', v: число}] */
export function lineChart(points, format) {
  if (points.length < 2) return `<p class="note" style="margin:12px 0 0">${t('notEnoughData')}</p>`;

  const W = 320;
  const H = 130;
  const values = points.map(p => p.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const last = points.length - 1;
  const id = `g${++gradientId}`;

  const x = i => 8 + (i / last) * (W - 16);
  const y = v => H - 22 - ((v - min) / range) * (H - 44);
  const path = points.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');

  return `
    <svg class="chart" viewBox="0 0 ${W} ${H}">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style="stop-color:var(--accent);stop-opacity:.25"/>
          <stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/>
        </linearGradient>
      </defs>
      <polygon points="${x(0)},${H - 22} ${path} ${x(last)},${H - 22}" style="fill:url(#${id})"/>
      <polyline points="${path}" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(last).toFixed(1)}" cy="${y(points[last].v).toFixed(1)}" r="3.5" style="fill:var(--accent)"/>
      <text x="8" y="${H - 4}">${formatDateShort(fromISO(points[0].d))}</text>
      <text x="${W - 8}" y="${H - 4}" text-anchor="end">${formatDateShort(fromISO(points[last].d))}</text>
      <text x="8" y="12">${format(max)}</text>
      ${max !== min ? `<text x="8" y="${H - 28}">${format(min)}</text>` : ''}
    </svg>`;
}

/** Столбики с пунктирной линией цели. Столбики ниже цели бледнее. */
export function barChart(values, { max, labels, goal, dense = false }) {
  const cls = dense ? 'dense' : '';
  const bars = values
    .map(v => {
      const state = !v ? 'empty' : goal && v < goal ? 'low' : '';
      const h = v ? Math.min(v / max, 1) * 100 : 0;
      return `<i class="${state}" style="height:${h}%"></i>`;
    })
    .join('');
  const goalLine = goal ? `<div class="goal" style="bottom:${Math.min(goal / max, 1) * 100}%"></div>` : '';
  return `
    <div class="bars ${cls}">${goalLine}${bars}</div>
    <div class="bar-labels ${cls}">${labels.map(l => `<small>${l}</small>`).join('')}</div>`;
}

/** Мини-график последних записей веса в упражнении. */
export function sparkline(entries) {
  const recent = entries.slice(-10);
  if (recent.length < 2) return '';
  const values = recent.map(e => e.w);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const pts = values
    .map((v, i) => `${((i / (values.length - 1)) * 66 + 2).toFixed(1)},${(21 - ((v - min) / range) * 18).toFixed(1)}`)
    .join(' ');
  return `<svg class="spark" viewBox="0 0 70 24"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** Кольцо прогресса воды, fraction от 0 до 1. */
export function ring(fraction) {
  const r = 28;
  const length = 2 * Math.PI * r;
  const arc = fraction > 0
    ? `<circle cx="34" cy="34" r="${r}" fill="none" style="stroke:var(--accent)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(length * fraction).toFixed(1)} ${length.toFixed(1)}"/>`
    : '';
  return `<svg class="water-ring" viewBox="0 0 68 68"><circle cx="34" cy="34" r="${r}" fill="none" style="stroke:var(--fill)" stroke-width="7"/>${arc}</svg>`;
}
