// Иконки в игровом стиле: залитые фигуры с толстым тёмным контуром.

const PATHS = {
  more: '<circle cx="12" cy="12" r="9.5" fill="var(--gold)"/><circle cx="8" cy="12" r="1.6" fill="var(--ink)" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="var(--ink)" stroke="none"/><circle cx="16" cy="12" r="1.6" fill="var(--ink)" stroke="none"/>',
  snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" stroke-width="3.2"/><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" stroke="#fff" stroke-width="1.4"/>',
  check: '<path d="M5.5 12.5l4 4L18.5 7.5" stroke-width="3.4"/>',
  dumbbell: '<rect x="1.5" y="8" width="3.5" height="8" rx="1.5" fill="var(--gold)"/><rect x="4.5" y="5.5" width="4" height="13" rx="1.8" fill="var(--gold)"/><rect x="15.5" y="5.5" width="4" height="13" rx="1.8" fill="var(--gold)"/><rect x="19" y="8" width="3.5" height="8" rx="1.5" fill="var(--gold)"/><rect x="8.5" y="10.5" width="7" height="3" fill="#fff"/>',
  drop: '<path d="M12 2.5c3.6 4.3 7 8 7 12a7 7 0 0 1-14 0c0-4 3.4-7.7 7-12z" fill="#4fc3f7"/><path d="M9 14.5a3 3 0 0 0 2.5 3" stroke="#fff" stroke-width="1.8"/>',
  trophy: '<path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="var(--gold)"/><path d="M7 5H3.5a3.5 3.5 0 0 0 3.8 4M17 5h3.5a3.5 3.5 0 0 1-3.8 4" fill="none"/><path d="M10.5 13.5h3v3.5h-3z" fill="var(--gold)"/><rect x="7" y="17" width="10" height="3.5" rx="1" fill="var(--gold)"/>',
  hourglass: '<path d="M6 2.5h12M6 21.5h12" stroke-width="3"/><path d="M7 2.5c0 5 5 6.5 5 9.5s-5 4.5-5 9.5h10c0-5-5-6.5-5-9.5s5-4.5 5-9.5z" fill="#fff"/><path d="M9.5 19.5c.8-2.2 2.5-3 2.5-3s1.7.8 2.5 3z" fill="var(--gold)" stroke="none"/>',
};

export const icon = (name, size = 24, stroke = 2.4) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="var(--ink)" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
