// Хранение данных: настройки телефона, журнал и синхронизация с сервером.
import { toISO, addDays, mondayOf, fromISO, weekday, todayISO, sum, upsertEntry } from './utils.js';
import { detectLang } from './i18n.js';

const PREFS_KEY = 'manlog.prefs'; // язык, тема, снег, код — у каждого телефона свои
const DATA_KEY = 'manlog.data';   // журнал владельца
const VIEW_KEY = 'manlog.view';   // кэш чужого журнала в режиме просмотра

const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* приватный режим и т.п. */ }
};

/* ---------- Настройки телефона ---------- */

export const prefs = {
  lang: detectLang(),
  theme: 'dark',
  snow: true,
  syncKey: '',
  role: null, // 'owner' — может менять, 'viewer' — только смотрит (код девушки), null — без синхронизации
  ...read(PREFS_KEY),
};
if (!['ru', 'fr'].includes(prefs.lang)) prefs.lang = 'ru'; // английский убран

export const savePrefs = () => write(PREFS_KEY, prefs);

export const isViewer = () => Boolean(prefs.syncKey) && prefs.role === 'viewer';
const isOwner = () => Boolean(prefs.syncKey) && prefs.role === 'owner';

// Ссылка вида …/#key=КОД сама подключает синхронизацию.
if (location.hash.startsWith('#key=')) {
  prefs.syncKey = decodeURIComponent(location.hash.slice(5));
  prefs.role = null;
  savePrefs();
  history.replaceState(null, '', location.pathname + location.search);
}

/* ---------- Журнал ---------- */

const emptyData = () => ({
  cycleStart: toISO(mondayOf(new Date())),
  weights: {},     // { exerciseId: [{d, w}] }
  sessions: {},    // { date: { done: { exerciseId: true } } }
  supps: [],
  suppLog: {},     // { date: { suppId: true } }
  sleep: {},       // { date: { bed: 'HH:MM', wake: 'HH:MM' } }
  water: {},       // { date: [ml, ml, …] }
  waterGoal: 3000,
  body: [],        // [{d, w}]
  customExercises: {}, // { id: 'название' } — свои упражнения, добавленные вручную
  notes: [],       // дневник: [{id, at, text}]
  updatedAt: 0,
});

const normalize = raw => ({ ...emptyData(), ...(raw && typeof raw === 'object' ? raw : {}) });

export const store = {
  data: normalize(read(isViewer() ? VIEW_KEY : DATA_KEY)),
  syncState: 'off', // 'off' | 'ok' | 'offline' | 'wrong'
  changed: false,   // пришли ли с сервера новые данные при последней синхронизации
};

const saveLocal = () => write(isViewer() ? VIEW_KEY : DATA_KEY, store.data);

/** Сохранить изменения: на телефон сразу, на сервер с небольшой задержкой. */
export function commit() {
  store.data.updatedAt = Date.now();
  saveLocal();
  schedulePush();
}

export function replaceData(raw) {
  store.data = normalize(raw);
  commit();
}

/* ---------- Синхронизация ---------- */

async function request(method, body) {
  const res = await fetch('api/data', {
    method,
    cache: 'no-store',
    headers: { ...(prefs.syncKey ? { 'x-key': prefs.syncKey } : {}), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw Object.assign(new Error('wrong code'), { wrong: true });
  if (!res.ok) throw new Error(`server ${res.status}`);
  return res.json();
}

const failState = err => (store.syncState = err.wrong ? 'wrong' : 'offline');

async function push() {
  if (!isOwner()) return;
  try {
    await request('PUT', store.data);
    store.syncState = 'ok';
    store.pushError = '';
  } catch (err) {
    store.pushError = err.message || 'error';
    failState(err);
  }
}

let pushTimer = null;
function schedulePush() {
  if (!isOwner()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 700);
}

/** Объединить дневник двух копий: удалённые не возвращаются, из двух версий одной записи берётся свежая. */
function mergeNotes(a, b) {
  const gone = new Set([...(a.deletedNotes || []), ...(b.deletedNotes || [])]);
  const stamp = n => n.edited || n.at || '';
  const byId = new Map();
  for (const n of [...(b.notes || []), ...(a.notes || [])]) {
    if (!n || gone.has(n.id)) continue;
    const cur = byId.get(n.id);
    if (!cur || stamp(n) > stamp(cur)) byId.set(n.id, n);
  }
  const notes = [...byId.values()].sort((x, y) => (x.at || '').localeCompare(y.at || ''));
  return { notes, deletedNotes: [...gone] };
}

/**
 * Забрать данные с сервера. Зритель всегда получает серверную версию, владелец — более свежую.
 * preferRemote: при подключении нового устройства облако главнее, чтобы пустой журнал не затёр настоящий.
 */
export async function pull(preferRemote = false) {
  store.changed = false;
  if (!prefs.syncKey) return 'off';
  try {
    const { role, data: remote } = await request('GET');
    const roleChanged = role !== prefs.role;
    prefs.role = role;
    savePrefs();

    const local = store.data;
    const localTime = local.updatedAt || 0;
    const remoteTime = remote?.updatedAt || 0;
    const takeRemote = remote && (role === 'viewer' || preferRemote || roleChanged || remoteTime > localTime);

    if (takeRemote) {
      store.changed = remoteTime !== localTime || roleChanged;
      store.data = normalize(remote);
      // У зрителя записи из кэша тоже не пропадают, пока владелец их не удалил.
      if (role === 'viewer') Object.assign(store.data, mergeNotes(local, remote));
      if (role === 'owner') {
        // Записи дневника не теряются: что есть только на этом устройстве, добавляется в облако.
        const merged = mergeNotes(local, remote);
        Object.assign(store.data, merged);
        if (JSON.stringify(merged.notes) !== JSON.stringify(remote.notes || [])) {
          store.changed = true;
          store.data.updatedAt = Date.now();
          saveLocal();
          await push();
        }
      }
      saveLocal();
    } else if (role === 'owner' && (!remote || localTime > remoteTime)) {
      if (remote) Object.assign(store.data, mergeNotes(local, remote));
      saveLocal();
      await push();
    }
    store.syncState = 'ok';
  } catch (err) {
    failState(err);
    if (err.wrong) {
      disconnect();
      return 'wrong';
    }
  }
  return store.syncState;
}

/** Ввести код владельца на этом устройстве. */
export async function connect(code) {
  prefs.syncKey = code;
  savePrefs();
  return pull(true);
}

/** Забыть код: устройство возвращается к своему локальному журналу. */
export function disconnect() {
  const wasViewer = isViewer();
  prefs.syncKey = '';
  prefs.role = null;
  savePrefs();
  if (wasViewer) store.data = normalize(read(DATA_KEY));
}

/* ---------- Доступ к журналу ---------- */

const d = () => store.data;

/** Неделя цикла (0 тяжёлая … 3 разгрузка) для любой даты. */
export const cycleWeekOn = date => {
  const days = Math.round((fromISO(date) - fromISO(d().cycleStart)) / 864e5);
  const week = Math.floor(days / 7);
  return ((week % 4) + 4) % 4;
};

export const cycleWeek = () => cycleWeekOn(todayISO());

// У каждой записи веса запомнена неделя цикла (k); у старых записей она вычисляется по дате.
const entryWeek = e => e.k ?? cycleWeekOn(e.d);

export const setCycleWeek = index => {
  // сначала закрепляем неделю за старыми записями, чтобы сдвиг цикла их не перепутал
  Object.values(d().weights).forEach(list => list.forEach(e => { e.k = entryWeek(e); }));
  d().cycleStart = toISO(addDays(mondayOf(new Date()), -7 * index));
};

export const weightOn = (id, date) => d().weights[id]?.find(e => e.d === date)?.w ?? null;

/** Последний вес в этом упражнении за такую же неделю цикла. */
export const weightBefore = (id, date) => {
  const week = cycleWeekOn(date);
  return (d().weights[id] || []).filter(e => e.d < date && entryWeek(e) === week).at(-1)?.w ?? null;
};

/** История веса упражнения за один тип недели. */
export const weightsForWeek = (id, week) => (d().weights[id] || []).filter(e => entryWeek(e) === week);

export const setWeight = (id, date, value) => {
  d().weights[id] = upsertEntry(d().weights[id], date, value, { k: cycleWeekOn(date) });
};

export const session = date => (d().sessions[date] ??= { done: {} });

export const isDone = (id, date) => Boolean(d().sessions[date]?.done?.[id]);

/** Упражнения дня: план минус убранные плюс добавленные вручную. */
export const exercisesOn = (date, plan) => {
  const s = d().sessions[date];
  const removed = new Set(s?.removed || []);
  return [...(plan?.exercises || []).filter(e => !removed.has(e.id)), ...(s?.extra || [])];
};

export const addExerciseOn = (date, exercise) => {
  (session(date).extra ??= []).push(exercise);
};

export const removeExerciseOn = (date, id) => {
  const s = session(date);
  if (s.extra?.some(e => e.id === id)) s.extra = s.extra.filter(e => e.id !== id);
  else (s.removed ??= []).push(id);
  if (s.done) delete s.done[id];
};

export const trainedOn = date => Object.values(d().sessions[date]?.done || {}).some(Boolean);

export const waterOn = date => sum(d().water[date] || []);

export const supplementsOn = date => {
  const day = weekday(fromISO(date));
  return d().supps.filter(s => s.days.includes(day));
};

export const suppTaken = (id, date) => Boolean(d().suppLog[date]?.[id]);
