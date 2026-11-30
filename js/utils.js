// Даты, числа и прочие мелочи без состояния.

export const pad = n => String(n).padStart(2, '0');

export const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromISO = s => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (date, n) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + n);
  return d;
};

/** 0 = понедельник … 6 = воскресенье */
export const weekday = d => (d.getDay() + 6) % 7;

export const mondayOf = d => addDays(d, -weekday(d));

export const todayISO = () => toISO(new Date());

/** Последние n дней, заканчивая сегодняшним. */
export const lastDays = n => Array.from({ length: n }, (_, i) => toISO(addDays(new Date(), i - n + 1)));

export const sum = list => list.reduce((a, b) => a + b, 0);

export const average = list => (list.length ? sum(list) / list.length : null);

export const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);

export const escapeHTML = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Длительность сна в минутах, с переходом через полночь. */
export const sleepMinutes = ({ bed, wake }) => {
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  const minutes = wh * 60 + wm - (bh * 60 + bm);
  return minutes > 0 ? minutes : minutes + 1440;
};

/** Список {d, w, …extra}, отсортированный по дате; w = null удаляет запись. */
export const upsertEntry = (list, date, value, extra = {}) => {
  const next = (list || []).filter(e => e.d !== date);
  if (value != null && !Number.isNaN(value) && value >= 0) next.push({ d: date, w: value, ...extra });
  return next.sort((a, b) => (a.d < b.d ? -1 : 1));
};

export const parseNumber = s => parseFloat(String(s ?? '').replace(',', '.'));
