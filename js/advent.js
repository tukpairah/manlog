// Адвент-календарь: одно письмо в день с 7 по 25 декабря. Вкладка временная — исчезает после 31 декабря.
import { todayISO } from './utils.js';

export const ADVENT_FROM = '2026-12-07';
export const ADVENT_UNTIL = '2026-12-25';
const TAB_UNTIL = '2026-12-31';

export const adventActive = () => todayISO() >= ADVENT_FROM && todayISO() <= TAB_UNTIL;

/** Письма по датам (французский, абзацы через пустую строку). Пишем по одному в день. */
export const LETTERS = {
};

/** Все дни календаря: с 7 по 25 декабря. */
export const adventDays = () => {
  const days = [];
  for (let d = 7; d <= 25; d++) days.push(`2026-12-${String(d).padStart(2, '0')}`);
  return days;
};
