// Точка входа: состояние экрана, отрисовка и обработка касаний.
import { todayISO, toISO, fromISO, weekday, upsertEntry, parseNumber } from './utils.js';
import { LANGS, t, setLang } from './i18n.js';
import {
  prefs, savePrefs, isViewer, store, commit, replaceData, pull, connect, disconnect,
  setCycleWeek, weightOn, weightBefore, setWeight, session, exercisesOn, addExerciseOn, removeExerciseOn,
} from './store.js';
import { EXERCISES, planFor } from './program.js';
import { TABS, header, nav, workoutView, dailyView, progressView, settingsView, examCountdown } from './views.js';
import { createSnow } from './snow.js';

const $ = selector => document.querySelector(selector);

/* ---------- Состояние экрана ---------- */

const ui = {
  tab: 'workout',
  day: weekday(new Date()), // какой день недели открыт на вкладке «Тренировка»
  openLift: null,           // раскрытая история упражнения на вкладке «Прогресс»
  settingsOpen: false,
  sleepDraft: null,         // время сна, которое ещё не сохранено
  suppDate: todayISO(),     // день, открытый в списке добавок
  suppMonth: todayISO().slice(0, 8) + '01', // месяц в календаре добавок
  liftWeek: null,           // тип недели в истории весов (null — текущая)
  editing: false,           // режим «Изменить» на вкладке «Тренировка»
  renderedTab: null,
};

const VIEWS = { workout: workoutView, daily: dailyView, progress: progressView };

// сугроб лежит у нижнего края экрана и просвечивает сквозь стеклянную панель
const snow = createSnow($('#snow'), () => 0);

/* ---------- Отрисовка ---------- */

function render() {
  setLang(prefs.lang);
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.lang = prefs.lang;
  document.body.classList.toggle('read-only', isViewer());
  $('meta[name="theme-color"]').content = prefs.theme === 'dark' ? '#2b3a2f' : '#edeee3';

  if (examCountdown()) ui.tab = 'workout'; // остальные вкладки закрыты до конца экзаменов
  const animate = ui.tab !== ui.renderedTab;
  $('#view').innerHTML = `<div class="${animate ? 'fade-in' : ''}">${header()}${VIEWS[ui.tab](ui)}</div>`;
  ui.renderedTab = ui.tab;

  if (isViewer()) document.querySelectorAll('#view input, #view select').forEach(el => (el.disabled = true));

  const tabBar = $('#nav');
  if (tabBar.dataset.lang !== prefs.lang) {
    tabBar.innerHTML = nav();
    tabBar.dataset.lang = prefs.lang;
  }
  tabBar.style.setProperty('--tab', TABS.indexOf(ui.tab));
  tabBar.querySelectorAll('button').forEach(b => {
    b.classList.toggle('sel', b.dataset.tab === ui.tab);
    b.classList.toggle('locked', Boolean(examCountdown()) && b.dataset.tab !== 'workout');
  });
  $('#sheet').hidden = !ui.settingsOpen;
  if (ui.settingsOpen) $('#panel').innerHTML = settingsView();

  snow.set(prefs.snow);
}

/** Перерисовать, не сбивая прокрутку. */
function refresh() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 1600);
}

/** Найти упражнение по названию на любом языке или завести своё. */
function exerciseIdFor(name) {
  const key = name.toLowerCase();
  const known = Object.entries(EXERCISES).find(([, names]) => Object.values(names).some(n => n.toLowerCase() === key));
  if (known) return known[0];
  const custom = Object.entries(store.data.customExercises).find(([, n]) => n.toLowerCase() === key);
  if (custom) return custom[0];
  const id = `c${Date.now().toString(36)}`;
  store.data.customExercises[id] = name;
  return id;
}

/* ---------- Действия по касанию ---------- */
// Каждое действие получает кнопку, на которую нажали. Вернуть false — не перерисовывать.

const actions = {
  tab(el) {
    // во время подготовки к экзаменам открыта только первая вкладка
    if (examCountdown() && el.dataset.tab !== 'workout') { toast(t('examLocked')); return false; }
    ui.tab = el.dataset.tab;
    ui.openLift = null;
    ui.sleepDraft = null;
    render();
    window.scrollTo(0, 0);
    return false;
  },
  pickDay(el) { ui.day = Number(el.dataset.day); ui.editing = false; },
  toggleEdit() { ui.editing = !ui.editing; },

  removeExercise(el) {
    removeExerciseOn(el.dataset.date, el.dataset.id);
    commit();
  },

  addExercise(el) {
    const { date } = el.dataset;
    const name = $('#ex-name').value.trim();
    if (!name) { toast(t('enterName')); return false; }
    const id = exerciseIdFor(name);
    const day = exercisesOn(date, planFor(date));
    if (day.some(e => e.id === id)) { toast(t('alreadyAdded')); return false; }
    addExerciseOn(date, {
      id,
      sets: Math.max(1, parseInt($('#ex-sets').value, 10) || 3),
      reps: $('#ex-reps').value.trim() || '10',
    });
    commit();
  },
  openSettings() { ui.settingsOpen = true; },
  closeSettings() { ui.settingsOpen = false; },

  cycleLang() {
    prefs.lang = LANGS[(LANGS.indexOf(prefs.lang) + 1) % LANGS.length];
    savePrefs();
  },
  toggleSnow() { prefs.snow = !prefs.snow; savePrefs(); },
  setTheme(el) { prefs.theme = el.dataset.value; savePrefs(); },

  toggleExercise(el) {
    const { id, date } = el.dataset;
    const done = session(date).done;
    done[id] = !done[id];
    // отметил без ввода веса — значит, работал с прошлым весом
    if (done[id] && weightOn(id, date) == null) {
      const previous = weightBefore(id, date);
      if (previous != null) setWeight(id, date, previous);
    }
    navigator.vibrate?.(8);
    commit();
  },
  toggleLift(el) { ui.openLift = ui.openLift === el.dataset.id ? null : el.dataset.id; },
  removeLiftEntry(el) { setWeight(el.dataset.id, el.dataset.date, null); commit(); },

  addWater(el) {
    (store.data.water[todayISO()] ??= []).push(Number(el.dataset.ml));
    commit();
  },
  undoWater() { store.data.water[todayISO()]?.pop(); commit(); },

  pickSuppDay(el) { ui.suppDate = el.dataset.date; },
  shiftSuppMonth(el) {
    const d = fromISO(ui.suppMonth);
    ui.suppMonth = toISO(new Date(d.getFullYear(), d.getMonth() + Number(el.dataset.step), 1));
  },
  pickLiftWeek(el) { ui.liftWeek = Number(el.dataset.week); ui.openLift = null; },

  toggleSupplement(el) {
    const log = (store.data.suppLog[ui.suppDate] ??= {});
    log[el.dataset.id] = !log[el.dataset.id];
    commit();
  },

  saveSleep() {
    store.data.sleep[todayISO()] = ui.sleepDraft || readSleepPickers();
    ui.sleepDraft = null;
    commit();
  },

  logBodyWeight() {
    const value = parseNumber($('#body-weight').value);
    if (Number.isNaN(value)) { toast(t('enterWeight')); return false; }
    store.data.body = upsertEntry(store.data.body, todayISO(), value);
    commit();
    toast(t('saved'));
  },

  setWeek(el) { setCycleWeek(Number(el.dataset.value)); commit(); },

  addSupplement() {
    const name = $('#supp-name').value.trim();
    if (!name) { toast(t('enterName')); return false; }
    store.data.supps.push({
      id: `s${Date.now().toString(36)}`,
      name,
      dose: $('#supp-dose').value.trim(),
      time: $('#supp-time').value,
      days: [0, 1, 2, 3, 4, 5, 6],
    });
    commit();
    toast(t('saved'));
  },
  removeSupplement(el) {
    store.data.supps = store.data.supps.filter(s => s.id !== el.dataset.id);
    commit();
  },

  async connect() {
    const code = $('#sync-code').value.trim();
    if (!code) return false;
    const state = await connect(code);
    toast(state === 'ok' ? t('synced') : state === 'wrong' ? t('wrongCode') : t('offline'));
  },
  disconnect() { disconnect(); },

  exportBackup() { exportBackup(); return false; },
};

// Действия, которые меняют журнал: в режиме просмотра они недоступны.
const WRITE_ACTIONS = new Set([
  'toggleExercise', 'removeLiftEntry', 'toggleEdit', 'removeExercise', 'addExercise', 'addWater', 'undoWater', 'toggleSupplement', 'saveSleep',
  'logBodyWeight', 'setWeek', 'addSupplement', 'removeSupplement', 'exportBackup',
]);

document.addEventListener('click', async event => {
  if (event.target.id === 'sheet') {
    ui.settingsOpen = false;
    render();
    return;
  }
  if (event.target.closest('input, select, label.weight')) return;

  const el = event.target.closest('[data-action]');
  if (!el) return;
  const name = el.dataset.action;
  if (isViewer() && WRITE_ACTIONS.has(name)) { toast(t('viewOnly')); return; }

  const result = await actions[name]?.(el);
  if (result !== false) refresh();
});

/* ---------- Поля ввода ---------- */

function readSleepPickers() {
  const value = part => $(`[data-part="${part}"]`).value;
  return { bed: `${value('bed-h')}:${value('bed-m')}`, wake: `${value('wake-h')}:${value('wake-m')}` };
}

const inputs = {
  weight(el) {
    const { id, date } = el.dataset;
    const value = el.value === '' ? null : parseNumber(el.value);
    setWeight(id, date, value);
    if (value != null) session(date).done[id] = true; // ввёл вес — подход засчитан
    commit();
  },

  sleep() {
    const times = readSleepPickers();
    const today = todayISO();
    if (store.data.sleep[today] && !ui.sleepDraft) {
      store.data.sleep[today] = times; // ночь уже записана — правка сохраняется сразу
      commit();
    } else {
      ui.sleepDraft = times;
    }
  },

  waterGoal(el) {
    const value = parseInt(el.value, 10);
    if (value >= 500 && value <= 8000) {
      store.data.waterGoal = value;
      commit();
    }
  },

  async backup(el) {
    const file = el.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== 'object' || !data.weights) throw new Error('not a backup');
      replaceData(data);
      ui.settingsOpen = false;
      toast(t('restored'));
    } catch {
      toast(t('notBackup'));
    }
  },
};

document.addEventListener('change', async event => {
  const el = event.target;
  const handler = inputs[el.dataset.input];
  if (!handler || isViewer()) return;
  await handler(el);
  refresh();
});

/* ---------- Резервная копия ---------- */

async function exportBackup() {
  const text = JSON.stringify(store.data);
  const name = `manlog-${todayISO()}.json`;

  try {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'ManLog' });
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }

  try {
    const link = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([text], { type: 'application/json' })),
      download: name,
    });
    link.click();
    toast(t('backupSaved'));
    return;
  } catch { /* пробуем буфер обмена */ }

  try {
    await navigator.clipboard.writeText(text);
    toast(t('copied'));
  } catch {
    toast(t('failed'));
  }
}

/* ---------- Запуск ---------- */

const SYNC_EVERY = 10_000; // как часто открытое приложение проверяет свежие данные, мс

/** Не перерисовывать экран, пока человек что-то печатает или выбирает. */
const isEditing = () => document.activeElement?.matches('input, select');

async function sync() {
  if (!prefs.syncKey) return;
  const before = `${prefs.role}|${store.syncState}`;
  const state = await pull();
  if (state === 'wrong') { toast(t('wrongCode')); refresh(); return; } // например, ошибка в коде из ссылки
  const after = `${prefs.role}|${store.syncState}`;
  if ((store.changed || before !== after) && !isEditing()) refresh();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  refresh();
  sync();
});
window.addEventListener('online', sync);
setInterval(() => { if (!document.hidden) sync(); }, SYNC_EVERY);

// Обратный отсчёт до конца экзаменов: обновляем только цифры, без перерисовки экрана.
setInterval(() => {
  const cells = document.querySelectorAll('[data-countdown]');
  if (!cells.length) return;
  const parts = examCountdown();
  if (!parts) { refresh(); return; } // время вышло — показываем обычную тренировку
  cells.forEach(cell => { cell.textContent = String(parts[cell.dataset.countdown]).padStart(2, '0'); });
}, 1000);

render();
sync();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
