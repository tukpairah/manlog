// Программа тренировок. Чтобы поменять упражнение, достаточно поправить этот файл.
import { fromISO, weekday } from './utils.js';

export const EXERCISES = {
  squat:     { ru: 'Присед со штангой',            en: 'Barbell squat',          fr: 'Squat à la barre' },
  legpress:  { ru: 'Жим ногами',                   en: 'Leg press',              fr: 'Presse à cuisses' },
  legext:    { ru: 'Разгибание ног',               en: 'Leg extension',          fr: 'Leg extension' },
  legcurl:   { ru: 'Сгибание ног',                 en: 'Leg curl',               fr: 'Leg curl' },
  legcurl1:  { ru: 'Сгибание одной ногой',         en: 'Single-leg curl',        fr: 'Leg curl unilatéral' },
  calf:      { ru: 'Икры',                         en: 'Calf raises',            fr: 'Mollets' },
  smithsq:   { ru: 'Присед в Смите',               en: 'Smith machine squat',    fr: 'Squat au Smith' },
  kickback:  { ru: 'Отведение ноги на кроссовере', en: 'Cable glute kickback',   fr: 'Kickback à la poulie' },
  abdadd:    { ru: 'Абдуктор и аддуктор',          en: 'Abductor & adductor',    fr: 'Abducteurs et adducteurs' },
  pullup:    { ru: 'Подтягивания широким хватом',  en: 'Pull-ups',               fr: 'Tractions prise large', bar: true },
  bbrow:     { ru: 'Тяга штанги в наклоне',        en: 'Bent-over barbell row',  fr: 'Rowing barre penché' },
  latpd:     { ru: 'Верхняя тяга',                 en: 'Lat pulldown',           fr: 'Tirage vertical' },
  lowrow:    { ru: 'Нижняя тяга',                  en: 'Seated cable row',       fr: 'Tirage horizontal' },
  dbrow:     { ru: 'Тяга гантели одной рукой',     en: 'One-arm dumbbell row',   fr: 'Rowing haltère unilatéral' },
  revfly:    { ru: 'Обратные разведения',          en: 'Reverse cable fly',      fr: 'Oiseau à la poulie' },
  smithinc:  { ru: 'Жим в Смите на наклонной',     en: 'Incline Smith press',    fr: 'Développé incliné au Smith' },
  latmach:   { ru: 'Тренажёр на средние дельты',   en: 'Lateral raise machine',  fr: 'Machine élévations latérales' },
  latdb:     { ru: 'Махи в стороны',               en: 'Dumbbell lateral raise', fr: 'Élévations latérales' },
  incbench:  { ru: 'Жим штанги на наклонной',      en: 'Incline barbell press',  fr: 'Développé incliné à la barre' },
  dips:      { ru: 'Брусья',                       en: 'Dips',                   fr: 'Dips' },
  scott:     { ru: 'Скамья Скотта',                en: 'Preacher curl',          fr: 'Curl au pupitre' },
  hammer:    { ru: 'Молотки',                      en: 'Hammer curls',           fr: 'Curl marteau' },
  revcurl:   { ru: 'Обратные подъёмы штанги',      en: 'Reverse barbell curl',   fr: 'Curl inversé à la barre' },
  wristcurl: { ru: 'Сгибания кистей',              en: 'Wrist curls',            fr: 'Curl poignets' },
  chinup:    { ru: 'Подтягивания обратным хватом', en: 'Chin-ups',               fr: 'Tractions en supination', bar: true },
  negpull:   { ru: 'Негативные подтягивания',      en: 'Negative pull-ups',      fr: 'Tractions négatives', bar: true },
  scappull:  { ru: 'Лопаточные подтягивания',      en: 'Scapular pull-ups',      fr: 'Tractions scapulaires', bar: true },
  chinhold:  { ru: 'Вис в верхней точке',          en: 'Chin-up hold',           fr: 'Maintien en haut de la barre', bar: true },
  deadhang:  { ru: 'Вис на турнике',               en: 'Dead hang',              fr: 'Suspension à la barre', bar: true },
  closepull: { ru: 'Подтягивания узким хватом',    en: 'Close-grip pull-ups',    fr: 'Tractions prise serrée', bar: true },
  armhang:   { ru: 'Вис на одной руке',            en: 'One-arm hang',           fr: 'Suspension à un bras', bar: true },
};

// compound: базовое упражнение (меняет повторы в тяжёлую неделю и в памп)
const ex = (id, sets, reps, compound = false) => ({ id, sets, reps, compound });

/** Индекс = день недели: 0 понедельник … 4 пятница. */
export const PROGRAM = [
  {
    title: { ru: 'Ноги и предплечья', en: 'Legs & forearms', fr: 'Jambes et avant-bras' },
    exercises: [ex('squat', 4, '6–8', true), ex('legpress', 3, '10–12', true), ex('legext', 3, '12–15'), ex('legcurl', 4, '10–12'), ex('calf', 4, '15'), ex('revcurl', 3, '12')],
  },
  {
    title: { ru: 'Спина и задняя дельта', en: 'Back & rear delts', fr: 'Dos et deltoïdes arrière' },
    exercises: [ex('pullup', 4, '6–10', true), ex('bbrow', 4, '8', true), ex('latpd', 3, '10–12', true), ex('lowrow', 3, '10–12', true), ex('revfly', 3, '15'), ex('scott', 3, '10')],
  },
  {
    title: { ru: 'Плечи и грудь', en: 'Shoulders & chest', fr: 'Épaules et pectoraux' },
    exercises: [ex('smithinc', 4, '8–10', true), ex('latmach', 4, '12–15'), ex('latdb', 3, '15'), ex('revfly', 3, '15'), ex('incbench', 3, '8', true), ex('dips', 3, 'max', true), ex('wristcurl', 3, '15')],
  },
  {
    title: { ru: 'Ноги', en: 'Legs', fr: 'Jambes' },
    exercises: [ex('legpress', 4, '10', true), ex('smithsq', 3, '8–10', true), ex('legcurl', 4, '10–12'), ex('legcurl1', 2, '12'), ex('kickback', 3, '12'), ex('abdadd', 2, '15'), ex('calf', 4, '15')],
  },
  {
    title: { ru: 'Спина и плечи', en: 'Back & shoulders', fr: 'Dos et épaules' },
    exercises: [ex('latpd', 3, '10', true), ex('dbrow', 3, '10', true), ex('latdb', 4, '15'), ex('revfly', 3, '15'), ex('hammer', 3, '10'), ex('wristcurl', 3, '15')],
  },
];

/** С этой даты вместо зала — турник дома, каждый день. Чтобы вернуться в зал, поставь сюда дату возвращения в будущем. */
export const HOME_FROM = '2026-12-02';

export const HOME_DAY = {
  title: { ru: 'Турник', en: 'Pull-up bar', fr: 'Barre de traction' },
  home: true, // без недель цикла
  exercises: [ex('pullup', 3, 'max')],
};

/** С этой даты на турнике — спина и бицепс с собственным весом, каждый день. */
export const BAR_FROM = '2026-12-11';

export const BAR_DAY = {
  title: { ru: 'Спина и бицепс', en: 'Back & biceps', fr: 'Dos et biceps' },
  home: true,
  exercises: [
    ex('scappull', 2, '12'),  // разминка: включаем лопатки
    ex('pullup', 4, 'max'),   // широчайшие
    ex('chinup', 3, 'max'),   // бицепс и низ широчайших
    ex('negpull', 3, '5'),    // медленно вниз, по 4–5 секунд
    ex('chinhold', 3, 'max'), // держим подбородок над турником — бицепс
    ex('deadhang', 2, 'max'), // хват и предплечья
  ],
};

/** С этой даты план пуст: тренировки строим заново после сессии. */
export const PLAN_CLEARED_FROM = '2026-12-14';

/** Планы на конкретные даты: важнее всего остального. */
export const DATED = {
  '2026-12-18': {
    title: { ru: 'Спина и руки · час', en: 'Back & arms · 1 h', fr: 'Dos et bras · 1 h' },
    home: true,
    exercises: [
      ex('scappull', 2, '12'),  // разминка
      ex('pullup', 5, 'max'),   // широчайшие, отдых 2–2,5 мин
      ex('chinup', 4, 'max'),   // бицепс, отдых 2 мин
      ex('closepull', 3, 'max'),// середина спины, отдых 90 сек
      ex('negpull', 3, '5'),    // вниз 4–5 секунд
      ex('chinhold', 3, 'max'), // подбородок над турником
      ex('deadhang', 3, 'max'), // хват и предплечья
      ex('armhang', 2, 'max'),  // на каждую руку
    ],
  },
};

/** Базовый план на дату: зал по будням до HOME_FROM, потом турник, с PLAN_CLEARED_FROM — пусто. */
export const planFor = date =>
  DATED[date] ?? (date >= PLAN_CLEARED_FROM ? null
    : date >= BAR_FROM ? BAR_DAY : date >= HOME_FROM ? HOME_DAY : PROGRAM[weekday(fromISO(date))] ?? null);

/** Недели цикла по порядку. */
export const WEEK = { HEAVY: 0, VOLUME: 1, PUMP: 2, DELOAD: 3 };

/** Подходы и повторы с учётом недели цикла. */
export function prescription({ sets, reps, compound }, week) {
  const isMax = reps === 'max';
  if (week == null) return { sets, reps };
  if (week === WEEK.HEAVY && compound && !isMax) return { sets, reps: '4–6' };
  if (week === WEEK.PUMP) return compound ? { sets: 3, reps: '12–15' } : { sets, reps: '15–20' };
  if (week === WEEK.DELOAD) return { sets: Math.ceil(sets / 2), reps, lighter: true };
  return { sets, reps };
}
