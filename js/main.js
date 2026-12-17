// Точка входа: состояние экрана, отрисовка и обработка касаний.
import { todayISO, toISO, fromISO, weekday, upsertEntry, parseNumber } from './utils.js';
import { LANGS, t, setLang } from './i18n.js';
import {
  prefs, savePrefs, isViewer, store, commit, replaceData, pull, connect, disconnect,
  setCycleWeek, weightOn, weightBefore, setWeight, session, exercisesOn, addExerciseOn, removeExerciseOn,
} from './store.js';
import { EXERCISES, planFor } from './program.js';
import { tabs, header, nav, workoutView, dailyView, progressView, settingsView, adventView, journalView, noteDate, lockedView, isLocked, LOCKED_UNTIL, countdown, shortLeft } from './views.js';
import { ADVENT_CLOSES } from './advent.js';
import { LETTERS } from './advent.js';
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

const VIEWS = { workout: workoutView, daily: dailyView, progress: progressView, journal: journalView, advent: adventView };

// сугроб лежит у нижнего края экрана и просвечивает сквозь стеклянную панель
const snow = createSnow($('#snow'), () => 0);

/* ---------- Отрисовка ---------- */

function render() {
  setLang(prefs.lang);
  const root = document.documentElement;
  root.dataset.theme = 'dark'; // только тёмная тема
  root.lang = prefs.lang;
  document.body.classList.toggle('read-only', isViewer());
  document.body.classList.toggle('advent-mode', ui.tab === 'advent');
  $('meta[name="theme-color"]').content = '#0d0d10';

  if (!tabs().includes(ui.tab)) ui.tab = 'workout';
  const animate = ui.tab !== ui.renderedTab;
  $('#view').innerHTML = `<div class="${animate ? 'fade-in' : ''}">${header()}${isLocked(ui.tab) ? lockedView() : VIEWS[ui.tab](ui)}</div>`;
  ui.renderedTab = ui.tab;

  if (isViewer()) document.querySelectorAll('#view input, #view select').forEach(el => (el.disabled = true));

  const tabBar = $('#nav');
  const navKey = `${prefs.lang}|${tabs().join()}|${isLocked('workout')}`;
  if (tabBar.dataset.key !== navKey) {
    tabBar.innerHTML = nav();
    tabBar.dataset.key = navKey;
  }
  tabBar.style.setProperty('--tabs', tabs().length);
  tabBar.style.setProperty('--tab', tabs().indexOf(ui.tab));
  const todayLetter = LETTERS[todayISO()] && !(prefs.advent || []).includes(todayISO());
  tabBar.classList.toggle('has-new', Boolean(todayLetter));
  tabBar.querySelectorAll('button').forEach(b => {
    b.classList.toggle('sel', b.dataset.tab === ui.tab);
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
  const known = Object.entries(EXERCISES).find(([, names]) => Object.values(names).some(n => typeof n === 'string' && n.toLowerCase() === key));
  if (known) return known[0];
  const custom = Object.entries(store.data.customExercises).find(([, n]) => n.toLowerCase() === key);
  if (custom) return custom[0];
  const id = `c${Date.now().toString(36)}`;
  store.data.customExercises[id] = name;
  return id;
}

/* ---------- Адвент-календарь ---------- */

/** Искры и снежинки разлетаются из открытого подарка. */
function burst(tile) {
  for (let i = 0; i < 18; i++) {
    const spark = document.createElement('i');
    spark.className = 'spark-bit';
    const angle = (Math.PI * 2 * i) / 18 + Math.random() * .3;
    const distance = 50 + Math.random() * 60;
    spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * distance - 30}px`);
    spark.style.animationDelay = `${.25 + Math.random() * .15}s`;
    tile.appendChild(spark);
  }
}

const escapeText = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

/** Письмо дня поверх экрана. */
function showLetter(date) {
  const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(fromISO(date));
  // Абзац-ссылка на YouTube превращается во встроенное видео.
  const youtube = p => p.trim().match(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})\S*$/);
  // Абзац-ссылка на Google Maps превращается в карточку места.
  const maps = p => {
    const url = p.trim();
    if (!/^https:\/\/(www\.)?google\.[a-z.]+\/maps|^https:\/\/maps\.app\.goo\.gl\//.test(url)) return null;
    return `<a class="letter-place" href="${escapeText(url)}" target="_blank" rel="noopener">
      <span class="pin-icon">📍</span><b>${t('openMaps')}</b></a>`;
  };
  // Абзац-путь к картинке из папки advent превращается в фотографию.
  const photo = p => /^\.\/advent\/[\w./-]+\.(jpe?g|png|webp)$/i.test(p.trim())
    ? `<figure class="letter-photo"><img src="${p.trim()}" alt="" loading="lazy"></figure>` : null;
  const body = LETTERS[date].split('\n\n').map(p => {
    const pic = photo(p);
    if (pic) return pic;
    const place = maps(p);
    if (place) return place;
    const m = youtube(p);
    return m
      ? `<div class="letter-video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1" title="video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><a class="letter-yt" href="https://youtu.be/${m[1]}" target="_blank" rel="noopener">▶ YouTube</a>`
      : `<p>${escapeText(p)}</p>`;
  }).join('');
  $('#letter-card').innerHTML = `
    <div class="letter-date">${day}</div>
    <div class="letter-body">${body}</div>
    <div class="letter-sign">— Рахат</div>
    <button class="btn" data-action="closeLetter">${t('close')}</button>`;
  $('#letter').hidden = false;
}

/* ---------- Дневник: открытая заметка ---------- */

const findNote = id => (store.data.notes || []).find(n => n.id === id);

/** Текст страницы как в книге: пустая строка — новый абзац, первая строка — заголовок. */
function bookHTML(text) {
  const [title, ...rest] = text.trim().split('\n');
  const paras = rest.join('\n').trim().split(/\n\s*\n/).filter(Boolean)
    .map(p => `<p>${escapeText(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
  return `<h2>${escapeText(title)}</h2><div class="book-ornament">❦</div>${paras}`;
}

/** Открытая страница дневника — на весь экран, как разворот книги.
 *  Читать могут оба; писать — только владелец, по кнопке «Изменить». */
function openNoteSheet(id, editing = false) {
  const note = findNote(id);
  if (!note) return;
  ui.noteId = id;
  const canEdit = !isViewer();
  const sheet = $('#note-sheet');
  sheet.classList.toggle('editing', editing);
  $('#note-paper').innerHTML = `
    <header class="book-bar">
      <button data-action="closeNote">‹ ${t('journalTitle')}</button>
      ${canEdit ? (editing
        ? `<button class="strong" data-action="finishEdit">${t('journalDone')}</button>`
        : `<button data-action="editNote">${t('edit')}</button>`) : ''}
    </header>
    <article class="book" lang="${/[а-яё]/i.test(note.text) ? 'ru' : 'fr'}">
      <time>${noteDate(note.at)}</time>
      ${editing
        ? `<textarea id="note-edit" placeholder="${t('journalPlaceholder')}">${escapeText(note.text)}</textarea>
           <button class="note-delete" data-action="deleteNote">${t('delete')}</button>`
        : bookHTML(note.text)}
      ${editing ? '' : `<div class="book-end">· · ·</div>
        ${canEdit ? `<button class="note-delete" data-action="deleteNote">${t('delete')}</button>` : ''}`}
    </article>`;
  sheet.hidden = false;
  sheet.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  if (editing) {
    const area = $('#note-edit');
    growArea(area);
    if (!note.text) setTimeout(() => area.focus(), 50);
  }
}

// Поле растёт вместе с текстом, а листается вся страница — без второй полосы прокрутки.
const growArea = area => { area.style.height = 'auto'; area.style.height = `${area.scrollHeight + 4}px`; };

function closeNoteSheet() {
  const note = findNote(ui.noteId);
  if (note && !note.text.trim() && !isViewer()) { // пустую страницу не храним
    store.data.notes = store.data.notes.filter(n => n !== note);
    store.data.deletedNotes = [...(store.data.deletedNotes || []), note.id];
    commit();
  }
  ui.noteId = null;
  $('#note-sheet').hidden = true;
  $('#note-paper').innerHTML = '';
  document.body.style.overflow = '';
}

/** Своя картинка подарка: advent/gift.png (и по желанию advent/gift-open.png для открытых).
 *  Нет gift-open.png — берём gift.png; нет и его — рисуем запасной подарок. */
window.giftFallback = img => {
  if (img.src.includes('gift-open')) { img.src = './advent/gift.png'; return; }
  img.closest('.gift').classList.add('no-img');
  img.remove();
};

/* ---------- Действия по касанию ---------- */
// Каждое действие получает кнопку, на которую нажали. Вернуть false — не перерисовывать.

const actions = {
  tab(el) {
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
  newNote() {
    const now = new Date();
    const note = { id: now.getTime().toString(36), at: now.toISOString(), text: '' };
    store.data.notes = [...(store.data.notes || []), note];
    openNoteSheet(note.id, true);
    return false;
  },
  openNote(el) { openNoteSheet(el.dataset.id); return false; },
  editNote() { openNoteSheet(ui.noteId, true); return false; },
  finishEdit() {
    const note = findNote(ui.noteId);
    if (!note?.text.trim()) { closeNoteSheet(); return; }
    openNoteSheet(ui.noteId);
    return false;
  },
  deleteNote(el) {
    // первое касание спрашивает, второе удаляет
    if (!el.classList.contains('confirm')) { el.classList.add('confirm'); el.textContent = t('journalConfirm'); return false; }
    store.data.notes = store.data.notes.filter(n => n.id !== ui.noteId);
    store.data.deletedNotes = [...(store.data.deletedNotes || []), ui.noteId];
    commit();
    closeNoteSheet();
  },
  closeNote() { closeNoteSheet(); },
  openSettings() { ui.settingsOpen = true; },
  closeSettings() { ui.settingsOpen = false; },

  cycleLang() {
    prefs.lang = LANGS[(LANGS.indexOf(prefs.lang) + 1) % LANGS.length];
    savePrefs();
  },
  toggleSnow() { prefs.snow = !prefs.snow; savePrefs(); },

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
  // Раскрыть «Рабочие веса»: плавно выезжает; при закрытии — короткий отскок и плавно складывается.
  // Раскрывающиеся блоки: плавно выезжают; при закрытии — короткий отскок и плавно складываются.
  toggleAcc(el) {
    const key = el.dataset.key;
    const acc = el.nextElementSibling;
    ui.acc = ui.acc || {};
    const open = (ui.acc[key] = !ui.acc[key]);
    el.classList.toggle('open', open);
    if (open) {
      acc.classList.remove('closing');
      acc.classList.add('open');
    } else {
      acc.classList.add('closing');
      setTimeout(() => { if (!ui.acc[key]) acc.classList.remove('open', 'closing'); }, 220);
    }
    return false;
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

  openGift(el) {
    const { date } = el.dataset;
    if (date > todayISO()) {
      toast(t('adventLocked')(new Intl.DateTimeFormat(t('locale'), { day: 'numeric', month: 'long' }).format(fromISO(date))));
      return false;
    }
    if (!LETTERS[date]) { toast(t('adventSoon')); return false; }
    if (el.classList.contains('opened')) { showLetter(date); return false; }
    // анимация: бант улетает, крышка поднимается, искры — и письмо
    el.classList.add('opening');
    burst(el);
    prefs.advent = [...new Set([...(prefs.advent || []), date])];
    savePrefs();
    setTimeout(() => { refresh(); showLetter(date); }, 950);
    return false;
  },
  closeLetter() { $('#letter').hidden = true; $('#letter-card').innerHTML = ''; return false; },
};

// Действия, которые меняют журнал: в режиме просмотра они недоступны.
const WRITE_ACTIONS = new Set([
  'toggleExercise', 'removeLiftEntry', 'toggleEdit', 'removeExercise', 'addExercise', 'addWater', 'undoWater', 'toggleSupplement', 'saveSleep',
  'logBodyWeight', 'setWeek', 'addSupplement', 'removeSupplement', 'exportBackup', 'newNote', 'deleteNote', 'editNote', 'finishEdit',
]);

document.addEventListener('click', async event => {
  if (event.target.id === 'letter') { $('#letter').hidden = true; $('#letter-card').innerHTML = ''; return; }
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
const isEditing = () => document.activeElement?.matches('input, select, textarea');

// Заметка сохраняется на каждом нажатии клавиши.
document.addEventListener('input', event => {
  if (event.target.id !== 'note-edit') return;
  const note = findNote(ui.noteId);
  if (!note) return;
  note.text = event.target.value;
  note.edited = new Date().toISOString();
  growArea(event.target);
  commit();
});

/** Разовая уборка: список добавок очищен 14 декабря. Только у владельца и только после свежих данных из облака. */
function cleanupOnce() {
  if (isViewer()) return;
  if (!store.data.cleanedSupps) {
    store.data.supps = [];
    store.data.suppLog = {};
    store.data.cleanedSupps = true;
    commit();
  }
  // Разово: новый набор добавок от 17 декабря.
  if (!store.data.suppsDec17) {
    const every = [0, 1, 2, 3, 4, 5, 6];
    const add = [
      { id: 'iron', name: 'Железо', dose: '200 мг', time: 'morning', days: every },
      { id: 'folic', name: 'Фолиевая кислота', dose: '500 мкг', time: 'morning', days: every },
      { id: 'd3', name: 'Витамин D3', dose: '5000 МЕ', time: 'morning', days: every },
      { id: 'selenium', name: 'Селен', dose: '100 мкг', time: 'morning', days: every },
    ];
    const have = new Set(store.data.supps.map(x => x.id));
    store.data.supps = [...store.data.supps, ...add.filter(x => !have.has(x.id))];
    store.data.suppsDec17 = true;
    commit();
  }
}

async function sync() {
  if (!prefs.syncKey) { cleanupOnce(); return; }
  const before = `${prefs.role}|${store.syncState}`;
  const state = await pull();
  if (state === 'wrong') { toast(t('wrongCode')); refresh(); return; } // например, ошибка в коде из ссылки
  if (state === 'ok') cleanupOnce();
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

// Таймеры: замок на вкладках и закрытие адвента тикают каждую секунду, без перерисовки экрана.
const pad2 = n => String(n).padStart(2, '0');
let wasLocked = isLocked('workout');
setInterval(() => {
  if (wasLocked !== isLocked('workout')) { wasLocked = isLocked('workout'); render(); return; }
  const lock = document.querySelector('.lock-timer');
  if (lock) {
    const c = countdown(LOCKED_UNTIL);
    for (const k of ['d', 'h', 'm', 's']) {
      const el = lock.querySelector(`[data-unit="${k}"]`);
      if (el) el.textContent = k === 'd' ? c[k] : pad2(c[k]);
    }
  }
  const tabTimer = document.querySelector('[data-tab-timer]');
  if (tabTimer) tabTimer.textContent = shortLeft(ADVENT_CLOSES);
}, 1000);

render();
sync();

// Новая версия сайта подхватывается сама: при возвращении в приложение проверяем обновление
// и, если оно пришло, тихо перезагружаем страницу.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading || ui.noteId) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
