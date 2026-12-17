// Экраны приложения. Каждая функция возвращает HTML-строку.
import { pad, toISO, fromISO, addDays, weekday, mondayOf, todayISO, lastDays, average, capitalize, escapeHTML as esc, sleepMinutes } from './utils.js';
import { t, pick, getLang, formatNumber, formatDateLong, formatDateShort, formatDuration, formatDurationShort, formatLiters } from './i18n.js';
import { EXERCISES, PROGRAM, planFor, prescription } from './program.js';
import { prefs, store, isViewer, cycleWeek, weightOn, weightBefore, weightsForWeek, isDone, exercisesOn, trainedOn, waterOn, supplementsOn, suppTaken } from './store.js';
import { lineChart, barChart, sparkline, ring } from './charts.js';
import { ADVENT_UNTIL, ADVENT_CLOSES, LETTERS, adventActive, adventDays } from './advent.js';
import { icon } from './icons.js';

const TIMES = ['morning', 'pre', 'post', 'evening', 'bed'];
const timeName = key => t('times')[Math.max(0, TIMES.indexOf(key))];
// Названия упражнений всегда на английском, как в зале
// Названия зала — на английском; упражнения на турнике — на языке интерфейса.
const exerciseName = id => {
  const ex = EXERCISES[id];
  if (!ex) return store.data.customExercises?.[id] ?? id;
  return ex.bar ? pick(ex) : ex.en;
};
const signed = (n, unit) => `${n >= 0 ? '+' : '−'}${formatNumber(Math.abs(n))} ${unit}`;

/* ---------- Общие части ---------- */

export function header() {
  return `
    <div class="top">
      <span>${capitalize(formatDateLong(new Date()))}</span>
      <div class="top-actions">
        <button class="lang-btn" data-action="cycleLang" aria-label="${t('language')}">${getLang().toUpperCase()}</button>
        <button class="icon-btn ${prefs.snow ? '' : 'off'}" data-action="toggleSnow" aria-label="${t('snow')}">${icon('snow', 18, 1.6)}</button>
        <button class="icon-btn" data-action="openSettings" aria-label="${t('settings')}">${icon('more', 20, 1.6)}</button>
      </div>
      ${PINE}
    </div>
    ${isViewer() ? `<p class="banner">${t('viewing')}</p>` : ''}`;
}

/** Вкладки внизу. Адвент — временный, у неё появляется с первым письмом. */
const showAdvent = () => adventActive() && (!isViewer() || Object.keys(LETTERS).length > 0);
export const tabs = () => [
  'journal', 'workout', 'daily', 'progress',
  ...(showAdvent() ? ['advent'] : []),
];
/** Тренировка, режим и прогресс закрыты до конца экзамена Foundations 1 (17 декабря, 16:00). */
export const LOCKED_UNTIL = new Date('2026-12-17T16:00:00+05:00');
export const LOCKED_TABS = ['workout', 'daily', 'progress'];
export const isLocked = tab => LOCKED_TABS.includes(tab) && Date.now() < LOCKED_UNTIL;

/** Сколько осталось до момента: дни, часы, минуты, секунды. */
export function countdown(until) {
  const ms = Math.max(0, until - Date.now());
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
}
const pad2 = n => String(n).padStart(2, '0');

/** Закрытая вкладка: замок и обратный отсчёт. */
export function lockedView() {
  const c = countdown(LOCKED_UNTIL);
  return `
    <div class="locked-view">
      <div class="lock-badge">${icon('lock')}</div>
      <h1>${t('lockedTitle')}</h1>
      <p class="sub">${t('lockedText')}</p>
      <div class="lock-timer" data-until="${LOCKED_UNTIL.getTime()}">
        ${[['d', c.d], ['h', c.h], ['m', c.m], ['s', c.s]].map(([k, v]) =>
          `<div><b data-unit="${k}">${k === 'd' ? v : pad2(v)}</b><small>${t('unit_' + k)}</small></div>`).join('')}
      </div>
    </div>`;
}

const TAB_ICONS = { workout: 'dumbbell', daily: 'drop', progress: 'trophy', journal: 'book', advent: 'gift' };

/** Нижняя панель строится один раз на язык: так пузырь выбранной вкладки может плавно перетекать. */
export function nav() {
  const buttons = tabs().map(key =>
    `<button data-action="tab" data-tab="${key}">${icon(TAB_ICONS[key], 24, 1.6)}${key === 'advent' ? `<i class="dot"></i><i class="tab-timer" data-tab-timer>${shortLeft(ADVENT_CLOSES)}</i>` : ''}<span>${t('tabs')[key]}</span>${isLocked(key) ? `<i class="tab-lock">${icon('lock')}</i>` : ''}</button>`);
  return `<span class="bubble" aria-hidden="true"></span>${GARLAND}${buttons.join('')}`;
}

// Гирлянда: провод провисает вдоль верхнего и нижнего края панели, огоньки золотые и сиреневые.
const GARLAND = (() => {
  const wave = y => `M0 ${y}` + Array.from({ length: 6 }, (_, i) => ` Q${i * 100 / 6 + 100 / 12} ${y + (y ? 4 : -4)} ${(i + 1) * 100 / 6} ${y}`).join('');
  const lights = [];
  for (const [top, n] of [[0, 9], [100, 7]]) {
    for (let i = 0; i < n; i++) {
      const x = 4 + i * (92 / (n - 1)) + (top ? 3 : 0);
      lights.push(`<i class="${(i + (top ? 1 : 0)) % 3 === 1 ? 'v' : ''}" style="left:${x.toFixed(1)}%;top:${top ? 'calc(100% + 2px)' : '-2px'};animation-delay:${((i * .37) % 2.6).toFixed(2)}s"></i>`);
    }
  }
  return `<span class="nav-garland" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${wave(0)}"/><path d="${wave(100)}"/></svg>${lights.join('')}</span>`;
})();

// Еловая ветка с игрушками: звёздочка и фиолетовый кубик с </>.
// Еловая веточка как настоящая: свисает вниз пучком, тонкая густая хвоя, светлые заиндевевшие кончики.
// Под ней на ниточках — серебряная звёздочка и фиолетовый кубик с </>.
const PINE = (() => {
  let seed = 1207;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const deep = ['#14302a', '#1a3b33', '#22483e', '#2b5547', '#355f50'];
  const tips = ['#4f7f6c', '#6a9a86', '#9cc2b3'];
  const out = [];
  // стебли расходятся веером от точки крепления (60, 4)
  const stems = [[-62, 34], [-38, 44], [-14, 50], [10, 50], [34, 44], [58, 34], [-26, 30], [22, 30]];
  for (const [deg, len] of stems) {
    const a = (90 + deg) * Math.PI / 180;
    const ex = 60 + Math.cos(a) * len, ey = 4 + Math.sin(a) * len;
    out.push(`<path d="M60 4 Q${(60 + ex) / 2 + 3} ${(4 + ey) / 2} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#3a2a1e" stroke-width="1.1" fill="none"/>`);
    const steps = Math.round(len / 1.7);
    for (let i = 2; i <= steps; i++) {
      const k = i / steps, x = 60 + (ex - 60) * k, y = 4 + (ey - 4) * k;
      const l = 7.5 - k * 2.5;
      for (const side of [-1, 1]) {
        for (let layer = 0; layer < 3; layer++) {
          const ang = a + side * (0.75 + rnd() * 0.35) - 0.15;
          const L = l * (0.75 + rnd() * 0.4);
          const nx = x + Math.cos(ang) * L, ny = y + Math.sin(ang) * L;
          const col = k > .82 && rnd() > .3 ? tips[Math.floor(rnd() * tips.length)] : deep[Math.floor(rnd() * deep.length)];
          out.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="${col}" stroke-width="${(0.7 + rnd() * 0.35).toFixed(2)}"/>`);
        }
      }
    }
  }
  return `
  <svg class="pine" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <linearGradient id="star-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d7dae3"/><stop offset="1" stop-color="#8d92a3"/></linearGradient>
      <linearGradient id="cube-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3a6ff"/><stop offset="1" stop-color="#6247d8"/></linearGradient>
    </defs>
    <g class="orn">
      <line x1="44" y1="36" x2="44" y2="60.0" stroke="#b8bcc8" stroke-width=".7"/>
      <circle cx="44" cy="62.0" r="2" fill="none" stroke="#c9cdd8" stroke-width="1"/>
      <path d="M44 64 L47.5 76 L59 79.5 L47.5 83 L44 95 L40.5 83 L29 79.5 L40.5 76 Z" fill="url(#star-g)"/>
      <path d="M44 64 L47.5 76 L44 79.5 Z" fill="#fff" opacity=".7"/>
    </g>
    <g class="orn b">
      <line x1="76" y1="38" x2="76" y2="64.0" stroke="#b8bcc8" stroke-width=".7"/>
      <circle cx="76" cy="66.0" r="2" fill="none" stroke="#c9cdd8" stroke-width="1"/>
      <g transform="rotate(9 76 82)">
        <rect x="63" y="68.0" width="26" height="26" rx="7" fill="url(#cube-g)"/>
        <rect x="65" y="70.0" width="22" height="9" rx="4" fill="#fff" opacity=".16"/>
        <text x="76" y="86.0" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" font-family="Onest, sans-serif">&lt;/&gt;</text>
      </g>
    </g>
    <g stroke-linecap="round">${out.join('')}</g>
  </svg>`;
})();

const section = (left, right = '') => `<div class="section"><span>${left}</span><span>${right}</span></div>`;

const checkRow = ({ on, action, attrs, title, subtitle, trailing = '' }) => `
  <div class="row tappable owner-action ${on ? 'on' : ''}" data-action="${action}" ${attrs}>
    <span class="check">${on ? icon('check', 16, 2.4) : ''}</span>
    <div class="row-main"><span>${title}</span><small>${subtitle}</small></div>
    ${trailing}
  </div>`;

/* ---------- Тренировка ---------- */

function prescriptionText(exercise, week) {
  const p = prescription(exercise, week);
  const reps = p.reps === 'max' ? t('max') : p.reps;
  return `${p.sets}×${reps}${p.lighter ? ` · ${t('lighter')}` : ''}`;
}

export function workoutView(ui) {
  const now = new Date();
  const date = toISO(addDays(mondayOf(now), ui.day));
  const plan = planFor(date);
  const list = exercisesOn(date, plan);
  // дома и в добавленных вручную упражнениях недели цикла не действуют
  const week = plan && !plan.home ? cycleWeek() : null;

  const title = plan ? pick(plan.title) : list.length ? t('workout') : t('rest');
  const subtitle = plan?.home ? t('homeEveryDay') : week != null ? t('weekOf')(week + 1, t('weeks')[week]) : '';

  const dayPicker = `
    <div class="segmented">
      ${t('days').map((name, i) => `<button class="${i === ui.day ? 'sel' : ''} ${i === weekday(now) ? 'today' : ''}" data-action="pickDay" data-day="${i}">${name}</button>`).join('')}
    </div>`;

  const editButton = `<button class="link owner-only" style="padding:0" data-action="toggleEdit">${ui.editing ? t('done') : t('edit')}</button>`;
  const doneCount = list.filter(e => isDone(e.id, date)).length;
  const head = `
    <h1>${esc(title)}</h1>
    <p class="sub">${subtitle}</p>
    ${dayPicker}
    ${section(list.length ? `${t('exercises')} · ${doneCount} ${t('of')} ${list.length}` : t('exercises'), editButton)}`;

  const plannedIds = new Set((plan?.exercises || []).map(e => e.id));
  const rows = list.map(exercise => {
    const { id } = exercise;
    const text = prescriptionText(exercise, plannedIds.has(id) ? week : null);

    if (ui.editing) {
      return `
        <div class="row">
          <button class="minus" data-action="removeExercise" data-id="${id}" data-date="${date}" aria-label="−">−</button>
          <div class="row-main"><span>${esc(exerciseName(id))}</span><small>${text}</small></div>
        </div>`;
    }

    const weight = weightOn(id, date);
    const previous = weightBefore(id, date);
    const hint = previous != null && weight == null ? ` · ${t('last')} ${formatNumber(previous)}` : '';
    return checkRow({
      on: isDone(id, date),
      action: 'toggleExercise',
      attrs: `data-id="${id}" data-date="${date}"`,
      title: esc(exerciseName(id)),
      subtitle: text + hint,
      trailing: `
        <label class="weight">
          <input type="number" inputmode="decimal" step="0.5" data-input="weight" data-id="${id}" data-date="${date}"
                 value="${weight ?? ''}" placeholder="${previous ?? '—'}" aria-label="${t('kg')}">${t('kg')}
        </label>`,
    });
  });

  const names = [...Object.values(EXERCISES).map(e => e.en), ...Object.values(store.data.customExercises || {})];
  const addForm = ui.editing ? `
    <div class="form">
      <input id="ex-name" list="ex-names" placeholder="${t('exercise')}" autocomplete="off">
      <datalist id="ex-names">${[...new Set(names)].sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="split">
        <input id="ex-sets" type="number" inputmode="numeric" min="1" placeholder="${t('sets')}" value="3">
        <input id="ex-reps" placeholder="${t('reps')}" value="10">
      </div>
      <button class="btn" data-action="addExercise" data-date="${date}">${t('addExercise')}</button>
    </div>` : '';

  if (!rows.length && !ui.editing) return `${head}<p class="note" style="margin:8px 16px">${t('noExercises')}</p>`;
  return `${head}<div class="card">${rows.join('')}${addForm}</div>`;
}

/* ---------- Режим: вода, добавки, сон ---------- */

const timePicker = (name, value) => {
  const [h, m] = value.split(':');
  const minute = pad((Math.round(Number(m) / 5) * 5) % 60);
  const hours = Array.from({ length: 24 }, (_, i) => pad(i));
  const minutes = Array.from({ length: 12 }, (_, i) => pad(i * 5));
  const select = (part, list, current) =>
    `<select data-input="sleep" data-part="${name}-${part}" aria-label="${name} ${part}">${list.map(v => `<option${v === current ? ' selected' : ''}>${v}</option>`).join('')}</select>`;
  return `<div class="time">${select('h', hours, h)}<b>:</b>${select('m', minutes, minute)}</div>`;
};

function waterCard() {
  const today = todayISO();
  const ml = waterOn(today);
  const goal = store.data.waterGoal;
  const status = ml >= goal ? t('waterDone') : t('waterLeft')(formatLiters(goal - ml));
  return `
    ${section(t('water'))}
    <div class="card water">
      ${ring(Math.min(ml / goal, 1))}
      <div class="row-main">
        <b>${formatLiters(ml)}</b>
        <small>${status}</small>
        <div class="pills owner-only">
          <button class="pill" data-action="addWater" data-ml="250">+250</button>
          <button class="pill" data-action="addWater" data-ml="500">+500</button>
          ${ml ? `<button class="link" data-action="undoWater">${t('undo')}</button>` : ''}
        </div>
      </div>
    </div>`;
}

function supplementsCard(ui) {
  const today = todayISO();
  const date = ui.suppDate;
  const list = supplementsOn(date).sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time));
  const taken = list.filter(s => suppTaken(s.id, date)).length;
  const title = date === today ? t('supplements') : `${t('supplements')} · ${formatDateShort(fromISO(date))}`;
  const rows = list.length
    ? list.map(s => checkRow({
        on: suppTaken(s.id, date),
        action: 'toggleSupplement',
        attrs: `data-id="${esc(s.id)}"`,
        title: esc(s.name),
        subtitle: [esc(s.dose), timeName(s.time)].filter(Boolean).join(' · '),
      })).join('')
    : `<div class="row plain"><span class="row-main" style="color:var(--muted)">${t('nothingToday')}</span></div>`;
  return `${section(title, list.length ? `${taken} ${t('of')} ${list.length}` : '')}<div class="card">${rows}</div>${supplementCalendar(ui)}`;
}

/** Месяц приёма добавок: полный кружок — всё принято, контур — частично. Касание дня открывает его список. */
function supplementCalendar(ui) {
  const today = todayISO();
  const first = fromISO(ui.suppMonth);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const blanks = Array.from({ length: weekday(first) }, () => '<span></span>').join('');
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const date = toISO(addDays(first, i));
    const planned = supplementsOn(date);
    const taken = planned.filter(s => suppTaken(s.id, date)).length;
    const state = date > today ? 'future'
      : !planned.length ? 'none'
      : taken === planned.length ? 'full'
      : taken ? 'part' : '';
    const cls = [state, date === today ? 'today' : '', date === ui.suppDate ? 'sel' : ''].join(' ');
    return `<button class="cal-day ${cls}" data-action="pickSuppDay" data-date="${date}" ${date > today ? 'disabled' : ''}>${i + 1}</button>`;
  }).join('');
  const month = new Intl.DateTimeFormat(t('locale'), { month: 'long', year: 'numeric' }).format(first);
  return `
    <div class="card calendar">
      <div class="cal-head">
        <button class="cal-nav" data-action="shiftSuppMonth" data-step="-1" aria-label="‹">‹</button>
        <b>${capitalize(month)}</b>
        <button class="cal-nav" data-action="shiftSuppMonth" data-step="1" aria-label="›" ${ui.suppMonth >= today.slice(0, 8) + '01' ? 'disabled' : ''}>›</button>
      </div>
      <div class="cal-grid">${t('days').map(d => `<small>${d}</small>`).join('')}${blanks}${days}</div>
    </div>`;
}

function sleepCard(ui) {
  const today = todayISO();
  const saved = store.data.sleep[today];
  const dates = Object.keys(store.data.sleep).sort();
  const previous = dates.length ? store.data.sleep[dates[dates.length - 1]] : null;
  const shown = ui.sleepDraft || saved || { bed: previous?.bed || '23:30', wake: previous?.wake || '07:30' };
  const footer = saved && !ui.sleepDraft
    ? `<div class="saved">${icon('check', 18, 2)} ${t('sleepSaved')(formatDuration(sleepMinutes(saved)))}</div>`
    : `<button class="btn" data-action="saveSleep">${t('logSleep')(formatDuration(sleepMinutes(shown)))}</button>`;
  return `
    ${section(`${t('sleep')} · ${t('lastNight')}`)}
    <div class="card">
      <div class="row plain"><span class="row-main">${t('bedtime')}</span>${timePicker('bed', shown.bed)}</div>
      <div class="row plain"><span class="row-main">${t('wakeup')}</span>${timePicker('wake', shown.wake)}</div>
      <div class="owner-only" style="padding:8px 16px 16px">${footer}</div>
    </div>`;
}

export function dailyView(ui) {
  return `<h1>${t('daily')}</h1><p class="sub"></p>${waterCard()}${supplementsCard(ui)}${sleepCard(ui)}`;
}

/* ---------- Прогресс ---------- */

function bodyCard() {
  const body = store.data.body;
  const current = body.at(-1)?.w ?? null;
  const change = body.length > 1 ? current - body[0].w : null;
  return `
    ${section(t('bodyWeight'))}
    <div class="card pad">
      <div class="big-number"><b>${current != null ? formatNumber(current) : '—'}</b><span>${t('kg')}</span></div>
      ${change != null ? `<div class="delta ${change >= 0 ? 'up' : 'down'}">${signed(change, t('kg'))} ${t('sinceStart')}</div>` : ''}
      ${lineChart(body.slice(-60).map(e => ({ d: e.d, v: e.w })), v => formatNumber(v))}
      <div class="inline-form owner-only">
        <input type="number" inputmode="decimal" step="0.1" id="body-weight" placeholder="${t('kg')}" aria-label="${t('bodyWeight')}">
        <button data-action="logBodyWeight">${t('log')}</button>
      </div>
    </div>`;
}

function monthTiles(days) {
  const sleep = days.filter(d => store.data.sleep[d]).map(d => sleepMinutes(store.data.sleep[d]));
  const water = days.map(waterOn).filter(Boolean);
  let planned = 0;
  let taken = 0;
  days.forEach(d => {
    const list = supplementsOn(d);
    planned += list.length;
    taken += list.filter(s => suppTaken(s.id, d)).length;
  });

  const avgSleep = average(sleep);
  const avgWater = average(water);
  const tile = (label, value) => `<div class="tile"><small>${label}</small><b>${value}</b></div>`;

  return `
    ${section(t('lastMonth'))}
    <div class="tiles">
      ${tile(t('workouts'), days.filter(trainedOn).length)}
      ${tile(t('avgSleep'), avgSleep != null ? formatDurationShort(Math.round(avgSleep)) : '—')}
      ${tile(t('avgWater'), avgWater != null ? formatLiters(Math.round(avgWater)) : '—')}
      ${tile(t('supplementsTaken'), planned ? `${Math.round((taken / planned) * 100)}%` : '—')}
    </div>`;
}

function trendCharts(days) {
  const monday = mondayOf(new Date());
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(monday, (i - 7) * 7));
  const perWeek = weeks.map(start => Array.from({ length: 7 }, (_, i) => toISO(addDays(start, i))).filter(trainedOn).length);
  const labels = days.map((d, i) => (i % 7 === 0 || i === days.length - 1 ? fromISO(d).getDate() : ''));
  const sleep = days.map(d => (store.data.sleep[d] ? sleepMinutes(store.data.sleep[d]) : 0));
  const water = days.map(waterOn);
  const goal = store.data.waterGoal;

  return `
    ${section(t('workoutsPerWeek'), '5')}
    <div class="card pad">${barChart(perWeek, { max: 5, goal: 5, labels: weeks.map(w => w.getDate()) })}</div>
    ${section(t('sleepMonth'), `8 ${t('hours')}`)}
    <div class="card pad">${barChart(sleep, { max: 600, goal: 480, labels, dense: true })}</div>
    ${section(t('waterMonth'), formatLiters(goal))}
    <div class="card pad">${barChart(water, { max: Math.max(goal * 1.25, ...water), goal, labels, dense: true })}</div>`;
}

function liftsList(ui) {
  const week = ui.liftWeek ?? cycleWeek();
  const seen = new Set();
  const rows = [];
  const ids = [];
  PROGRAM.forEach((day, dayIndex) => day.exercises.forEach(({ id }) => ids.push([id, t('days')[dayIndex]])));
  Object.keys(store.data.weights).forEach(id => ids.push([id, '']));
  ids.forEach(([id, dayLabel]) => {
    if (seen.has(id)) return;
    seen.add(id);
    const entries = weightsForWeek(id, week);
    const last = entries.at(-1)?.w ?? null;
    const change = entries.length > 1 ? last - entries[0].w : null;
    const trend = change != null
      ? `<span class="${change >= 0 ? 'up' : 'down'}">${signed(change, t('kg'))}</span>`
      : entries.length ? '' : t('noEntries');
    const meta = [dayLabel, trend].filter(Boolean).join(' · ');

    rows.push(`
      <div class="row plain tappable" data-action="toggleLift" data-id="${id}">
        <div class="row-main"><span>${esc(exerciseName(id))}</span><small>${meta}</small></div>
        ${sparkline(entries)}
        <div class="value">${last != null ? `${formatNumber(last)} <small>${t('kg')}</small>` : '—'}</div>
      </div>`);

    if (ui.openLift === id && entries.length) {
      rows.push(`<div class="history">${entries.slice(-10).reverse().map(e => `
        <div class="history-row">
          <span>${formatDateShort(fromISO(e.d))}</span><b>${formatNumber(e.w)} ${t('kg')}</b>
          <button class="remove owner-only" data-action="removeLiftEntry" data-id="${id}" data-date="${e.d}" aria-label="×">×</button>
        </div>`).join('')}</div>`);
    }
  });
  const picker = `<div class="segmented" style="margin-bottom:10px">${t('weeks').map((name, i) =>
    `<button class="${i === week ? 'sel' : ''}" data-action="pickLiftWeek" data-week="${i}">${name}</button>`).join('')}</div>`;
  return `${section(t('lifts'))}${picker}<div class="card">${rows.join('')}</div>`;
}

export function progressView(ui) {
  const days = lastDays(30);
  return `<h1>${t('progress')}</h1><p class="sub"></p>${bodyCard()}${monthTiles(days)}${trendCharts(days)}${liftsList(ui)}`;
}

/* ---------- Адвент-календарь ---------- */

/** Завёрнутый подарок: коробка, крышка, лента и бант. Рисуется один раз и анимируется при открытии. */
// Подарок: красная коробка, кремовые ленты крестом, бант сверху, число дня на перекрестье.
const giftSvg = day => `
  <svg class="gift-art" viewBox="0 0 100 100" aria-hidden="true">
    <g class="envelope"><rect x="14" y="30" width="72" height="50" rx="6"/><path d="M14 36l36 24 36-24"/><path class="seal" d="M50 64c-3-4-9-2-8 2.5 1 3.5 8 7.5 8 7.5s7-4 8-7.5c1-4.5-5-6.5-8-2.5z"/></g>
    <g class="tilt">
      <g class="box">
        <path class="side" d="M80 46L88 40V82L80 90z"/>
        <rect class="front" x="16" y="44" width="66" height="46" rx="7"/>
        <rect class="band" x="42" y="44" width="14" height="46"/>
        <rect class="band" x="16" y="60" width="66" height="13"/>
        <path class="shine" d="M22 52V64"/>
        <text x="49" y="70.6">${day}</text>
      </g>
      <g class="lid">
        <path class="side" d="M84 33L92 27V43L84 49z"/>
        <path class="top" d="M14 33L22 27H92L84 33z"/>
        <rect class="front" x="12" y="32" width="74" height="17" rx="6"/>
        <rect class="band" x="41" y="32" width="16" height="17"/>
        <path class="band" d="M41 33L49 27H65L57 33z"/>
        <g class="bow">
          <path d="M53 29C44 10 24 10 28 22S47 31 53 29z"/>
          <path d="M53 29C60 9 82 10 78 22S59 31 53 29z"/>
          <path class="tail" d="M50 30L42 40M56 30L63 40"/>
          <ellipse cx="53" cy="28" rx="7" ry="5.5"/>
        </g>
      </g>
    </g>
  </svg>`;

// Звёздное небо и луна: позиции фиксированы, чтобы не прыгали при перерисовке.
/* ---------- Дневник ---------- */

export const noteDate = iso => capitalize(new Intl.DateTimeFormat(t('locale'), {
  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).format(new Date(iso)));

/** Дневник: страницы с датой, новые сверху. Она читает, он пишет. */
export function journalView() {
  const notes = [...(store.data.notes || [])].filter(n => n.text.trim()).sort((a, b) => b.at.localeCompare(a.at));
  const pages = notes.map(n => {
    const [title, ...rest] = n.text.trim().split('\n');
    const body = rest.join(' ').replace(/\s+/g, ' ').trim();
    return `
      <article class="entry" data-action="openNote" data-id="${n.id}">
        <time>${noteDate(n.at)}</time>
        <h3>${esc(title)}</h3>
        ${body ? `<p>${esc(body)}</p>` : ''}
        <span class="entry-more">${t('journalRead')} →</span>
      </article>`;
  }).join('');
  return `
    <h1>${t('journalTitle')}</h1>
    <p class="sub">${t('journalCount')(notes.length)}</p>
    ${isViewer() ? '' : `<button class="diary-new" data-action="newNote">${t('journalNew')}</button>`}
    <div class="diary">${pages || `<p class="diary-empty">${t('journalEmpty')}</p>`}</div>`;
}

// Небо: звёзды рассыпаны хаотично, каждая мерцает в своём ритме.
const rand = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20260307);
const sky = (() => {
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = rand() * 100, y = rand() * 100, size = 1 + rand() * 2.2, d = rand() * 4, dur = 2 + rand() * 4;
    stars += `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;opacity:${(.4 + rand() * .6).toFixed(2)};animation-delay:${d.toFixed(2)}s;animation-duration:${dur.toFixed(1)}s"></i>`;
  }
  return `<div class="sky">${stars}<svg class="moon" viewBox="0 0 44 44"><path d="M30 4A18 18 0 1 0 40 30A15 15 0 1 1 30 4z" fill="#fff1cc"/></svg></div>`;
})();

// Горы Алматы: дальний хребет, ближний хребет со снежными шапками, Кок-Тобе с телебашней.
const ridge = (pts, fill, cap) => {
  const d = `M0 240L${pts.map(p => p.join(' ')).join('L')}L1200 240z`;
  let caps = '';
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (y >= pts[i - 1][1] || y >= pts[i + 1][1]) continue;
    const l = pts[i - 1], r = pts[i + 1], f = .32;
    const lx = x + (l[0] - x) * f, ly = y + (l[1] - y) * f, rx = x + (r[0] - x) * f, ry = y + (r[1] - y) * f;
    caps += `M${x} ${y}L${rx.toFixed(1)} ${ry.toFixed(1)}L${((x + rx) / 2).toFixed(1)} ${(ry - 4).toFixed(1)}L${x} ${(y + (ry - y) * .9).toFixed(1)}L${((x + lx) / 2).toFixed(1)} ${(ly - 3).toFixed(1)}L${lx.toFixed(1)} ${ly.toFixed(1)}z`;
  }
  return `<path d="${d}" fill="${fill}"/><path d="${caps}" fill="${cap}"/>`;
};
const mountains = `
  <svg class="mountains" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${ridge([[0, 120], [90, 70], [160, 105], [250, 48], [330, 96], [420, 40], [500, 88], [585, 30], [660, 84], [740, 44], [820, 92], [905, 52], [985, 100], [1070, 60], [1140, 96], [1200, 76]], '#5d5199', '#e7e4fb')}
    ${ridge([[0, 160], [70, 118], [150, 150], [240, 104], [320, 146], [400, 96], [470, 140], [545, 110], [610, 150], [700, 112], [780, 150], [860, 100], [940, 146], [1030, 108], [1110, 150], [1200, 120]], '#3d3473', '#f4f7ff')}
    <path d="M0 200Q120 170 260 186T520 178Q610 160 690 150Q760 146 820 172T1000 184T1200 178V240H0z" fill="#2a2452"/>
    <g class="koktobe" transform="translate(742 150)">
      <path d="M-3 0L-1-70H1L3 0z" fill="#cbb9e6"/>
      <path d="M-6 0L0-48L6 0" fill="none" stroke="#cbb9e6" stroke-width="1.2"/>
      <rect x="-4" y="-56" width="8" height="5" rx="1" fill="#cbb9e6"/>
      <circle class="beacon" cx="0" cy="-73" r="2.6" fill="#ff5a5a"/>
    </g>
    <g fill="#1c1a3c">
      ${[[90, 196], [118, 192], [300, 190], [330, 194], [900, 188], [930, 192], [1080, 186], [1110, 190]].map(([x, y]) => `<path d="M${x - 9} ${y}L${x} ${y - 26}L${x + 9} ${y}z"/>`).join('')}
    </g>
    <path d="M0 214Q200 196 420 208T820 204T1200 206V240H0z" fill="#f4f7ff"/>
  </svg>`;

// Указатель у подножия: куда мы идём и откуда пришли.
const signpost = () => `
  <div class="signpost">
    <div class="sign-main">${t('adventSign')}</div>
    <div class="sign-arrow l">${t('cityParis')} · 5 552 km</div>
    <div class="sign-arrow r">${t('cityAktobe')} · 1 687 km</div>
    <div class="sign-arrow l">${t('cityKL')} · 5 087 km</div>
    <i class="sign-pole"></i>
  </div>`;

// Самолётик летит слева направо — из Парижа в Актобе.
const plane = ``;

/** Коротко, сколько осталось: «17д», «9ч», «45м». */
export const shortLeft = until => {
  const c = countdown(until);
  return c.d ? `${c.d}${t('unit_d_short')}` : c.h ? `${c.h}${t('unit_h_short')}` : `${Math.max(c.m, 1)}${t('unit_m_short')}`;
};

export function adventView(ui) {
  const today = todayISO();
  const daysLeft = Math.round((fromISO(ADVENT_UNTIL) - fromISO(today)) / 864e5);
  const opened = new Set(prefs.advent || []);
  const tiles = adventDays().map(date => {
    const day = fromISO(date).getDate();
    const state = date > today ? 'locked' : opened.has(date) ? 'opened' : LETTERS[date] ? 'ready' : 'waiting';
    return `
      <button class="gift ${state} ${date === ADVENT_UNTIL ? 'big' : ''}" data-action="openGift" data-date="${date}" aria-label="${day}">
        <img class="gift-img" src="./advent/${state === 'opened' ? 'gift-open' : 'gift'}.png" alt="" onerror="giftFallback(this)">
        ${giftSvg(day)}
        <span class="gift-num">${day}</span>
      </button>`;
  }).join('');
  return `
    <div class="advent">
      ${sky}
      <h1>${t('adventTitle')}</h1>
      <p class="sub">${t('adventSub')(daysLeft)} · ${t('adventTogether')(Math.round((fromISO(today) - fromISO('2026-03-07')) / 864e5))}</p>
      <div class="gift-grid">${tiles}</div>
      <div class="scene"><div class="plane"><span class="banner">${t('adventNext')}</span><i class="rope"></i><span class="jet">✈️</span></div>${mountains}${signpost()}</div>
      <div class="ground"></div>
    </div>`;
}

/* ---------- Настройки ---------- */

function syncStatus() {
  if (!prefs.syncKey) return ['', t('localOnly')];
  if (store.syncState === 'wrong') return ['err', t('wrongCode')];
  if (store.syncState === 'offline') return ['err', t('offline')];
  if (prefs.role === 'owner') return ['ok', t('fullAccess')];
  if (prefs.role === 'viewer') return ['ok', t('viewOnly')];
  return ['', t('localOnly')];
}

export function settingsView() {
  const [dot, status] = syncStatus();
  const week = cycleWeek();
  const segmented = (items, current, action) =>
    `<div class="segmented">${items.map(([value, label]) => `<button class="${value === current ? 'sel' : ''}" data-action="${action}" data-value="${value}">${label}</button>`).join('')}</div>`;

  const supplements = store.data.supps.map(s => `
    <div class="row plain">
      <div class="row-main">
        <span>${esc(s.name)}</span>
        <small>${[esc(s.dose), timeName(s.time), s.days.length === 7 ? t('everyDay') : s.days.map(d => t('days')[d]).join(', ')].filter(Boolean).join(' · ')}</small>
      </div>
      <button class="remove" data-action="removeSupplement" data-id="${esc(s.id)}" aria-label="×">×</button>
    </div>`).join('');

  const syncForm = prefs.syncKey
    ? ''
    : `<div class="form" style="padding-top:4px"><div class="inline-form" style="margin:0">
         <input id="sync-code" type="password" autocomplete="off" placeholder="${t('accessCode')}">
         <button data-action="connect">${t('connect')}</button>
       </div></div>`;

  return `
    <div class="grabber"></div>
    <div class="sheet-head"><span></span><b>${t('settings')}</b><button data-action="closeSettings">${t('done')}</button></div>

    ${section(t('theme'))}
    ${segmented([['dark', t('dark')], ['light', t('light')]], prefs.theme, 'setTheme')}

    <div class="owner-only">
      ${section(t('cycleWeek'))}
      ${segmented(t('weeks').map((name, i) => [String(i), name]), String(week), 'setWeek')}
      <p class="note">${t('cycleNote')}</p>

      ${section(t('water'))}
      <div class="card"><div class="row plain">
        <span class="row-main">${t('waterGoal')}</span>
        <input class="field" type="number" inputmode="numeric" step="250" data-input="waterGoal" value="${store.data.waterGoal}">
      </div></div>

      ${section(t('mySupplements'))}
      <div class="card">
        ${supplements}
        <div class="form">
          <input id="supp-name" placeholder="${t('name')}">
          <div class="split">
            <input id="supp-dose" placeholder="${t('dose')}">
            <select id="supp-time">${TIMES.map(k => `<option value="${k}">${timeName(k)}</option>`).join('')}</select>
          </div>
          <button class="btn" data-action="addSupplement">${t('add')}</button>
        </div>
      </div>
    </div>

    ${section(t('sync'))}
    <div class="card">
      <div class="row plain">
        <span class="status-dot ${dot}"></span><span class="row-main">${status}</span>
        ${prefs.syncKey ? `<button class="link" data-action="disconnect">${t('disconnect')}</button>` : ''}
      </div>
      ${syncForm}
    </div>

    <div class="owner-only">
      ${section(t('backup'))}
      <div class="card">
        <button class="row plain tappable" style="width:100%;color:var(--accent)" data-action="exportBackup">${t('saveBackup')}</button>
        <label class="row plain tappable" style="color:var(--accent)">${t('restoreBackup')}<input type="file" accept=".json,application/json" data-input="backup" hidden></label>
      </div>
    </div>`;
}
