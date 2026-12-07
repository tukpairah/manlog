// Тексты интерфейса и форматирование на русском и французском.

export const LANGS = ['ru', 'fr'];

const STRINGS = {
  ru: {
    locale: 'ru-RU',
    days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    tabs: ['Тренировка', 'Режим', 'Прогресс'],
    weeks: ['Тяжёлая', 'Объёмная', 'Памп', 'Разгрузка'],
    weekOf: (i, name) => `Неделя ${i} из 4 · ${name}`,
    rest: 'Отдых',
    restNote: 'Сон, еда и добавки. В понедельник снова ноги.',
    exercises: 'Упражнения',
    examBadge: 'Режим экзаменов',
    examTitle: 'Идёт подготовка к экзаменам',
    examText: 'Обновление — 11 декабря.',
    examLocked: 'Откроется 11 декабря',
    examDays: 'дней', examHours: 'часов', examMinutes: 'минут', examSeconds: 'секунд',
    examEveryDay: 'Каждый день',
    edit: 'Изменить',
    addExercise: 'Добавить упражнение',
    exercise: 'Упражнение',
    sets: 'Подходы',
    reps: 'Повторы',
    workout: 'Тренировка',
    homeEveryDay: 'Дома · каждый день',
    alreadyAdded: 'Уже есть в этом дне',
    noExercises: 'Сегодня ничего. Нажми «Изменить», чтобы добавить.',
    of: 'из',
    last: 'было',
    lighter: 'вес −15%',
    max: 'макс',
    kg: 'кг',
    liter: 'л',
    hours: 'ч',
    duration: (h, m) => `${h} ч ${m} мин`,
    durationShort: (h, m) => `${h}:${m}`,

    daily: 'Режим',
    water: 'Вода',
    waterLeft: x => `осталось ${x}`,
    waterDone: 'норма выполнена',
    undo: 'Отменить',
    supplements: 'Добавки',
    nothingToday: 'Сегодня ничего не запланировано',
    sleep: 'Сон',
    lastNight: 'прошлая ночь',
    bedtime: 'Лёг',
    wakeup: 'Проснулся',
    logSleep: x => `Записать · ${x}`,
    sleepSaved: x => `Записано · ${x}`,
    times: ['Утро', 'До тренировки', 'После тренировки', 'Вечер', 'Перед сном'],

    progress: 'Прогресс',
    bodyWeight: 'Вес тела',
    log: 'Записать',
    sinceStart: 'с первой записи',
    lastMonth: 'За 30 дней',
    workouts: 'Тренировки',
    avgSleep: 'Сон в среднем',
    avgWater: 'Вода в среднем',
    supplementsTaken: 'Добавки',
    workoutsPerWeek: 'Тренировки по неделям',
    sleepMonth: 'Сон · 30 ночей',
    waterMonth: 'Вода · 30 дней',
    lifts: 'Рабочие веса',
    notEnoughData: 'Пока мало данных',
    noEntries: 'нет записей',

    settings: 'Настройки',
    done: 'Готово',
    language: 'Язык',
    theme: 'Тема',
    dark: 'Тёмная',
    light: 'Светлая',
    snow: 'Снег',
    cycleWeek: 'Неделя цикла',
    cycleNote: 'Меняется сама каждый понедельник.',
    waterGoal: 'Норма воды, мл',
    mySupplements: 'Мои добавки',
    name: 'Название',
    dose: 'Дозировка',
    everyDay: 'каждый день',
    add: 'Добавить',
    sync: 'Синхронизация',
    accessCode: 'Код доступа',
    connect: 'Подключить',
    disconnect: 'Отключить',
    fullAccess: 'Полный доступ',
    viewOnly: 'Только просмотр',
    localOnly: 'Данные только на этом устройстве',
    offline: 'Нет связи с сервером',
    wrongCode: 'Неверный код',
    synced: 'Синхронизировано',
    backup: 'Резервная копия',
    saveBackup: 'Сохранить копию',
    restoreBackup: 'Загрузить копию',
    copied: 'Скопировано в буфер',
    backupSaved: 'Копия сохранена',
    failed: 'Не получилось',
    restored: 'Данные загружены',
    notBackup: 'Это не копия ManLog',
    saved: 'Записано',
    enterWeight: 'Введи вес',
    enterName: 'Напиши название',
    viewing: 'Журнал Рахата · только просмотр',
  },

  fr: {
    locale: 'fr-FR',
    days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    tabs: ['Séance', 'Routine', 'Progrès'],
    weeks: ['Lourde', 'Volume', 'Pump', 'Décharge'],
    weekOf: (i, name) => `Semaine ${i} sur 4 · ${name}`,
    rest: 'Repos',
    restNote: 'Sommeil, repas et compléments. Les jambes reviennent lundi.',
    exercises: 'Exercices',
    examBadge: 'Mode examens',
    examTitle: 'Préparation aux examens',
    examText: 'Mise à jour le 11 décembre.',
    examLocked: 'Disponible le 11 décembre',
    examDays: 'jours', examHours: 'heures', examMinutes: 'min', examSeconds: 'sec',
    examEveryDay: 'Chaque jour',
    edit: 'Modifier',
    addExercise: 'Ajouter un exercice',
    exercise: 'Exercice',
    sets: 'Séries',
    reps: 'Répétitions',
    workout: 'Séance',
    homeEveryDay: 'À la maison · chaque jour',
    alreadyAdded: 'Déjà dans cette journée',
    noExercises: 'Rien aujourd’hui. Touchez Modifier pour ajouter.',
    of: 'sur',
    last: 'dernier',
    lighter: 'charge −15 %',
    max: 'max',
    kg: 'kg',
    liter: 'L',
    hours: 'h',
    duration: (h, m) => `${h} h ${m}`,
    durationShort: (h, m) => `${h} h ${m}`,

    daily: 'Routine',
    water: 'Eau',
    waterLeft: x => `encore ${x}`,
    waterDone: 'objectif atteint',
    undo: 'Annuler',
    supplements: 'Compléments',
    nothingToday: 'Rien de prévu aujourd’hui',
    sleep: 'Sommeil',
    lastNight: 'nuit dernière',
    bedtime: 'Coucher',
    wakeup: 'Réveil',
    logSleep: x => `Enregistrer · ${x}`,
    sleepSaved: x => `Enregistré · ${x}`,
    times: ['Matin', 'Avant la séance', 'Après la séance', 'Soir', 'Avant de dormir'],

    progress: 'Progrès',
    bodyWeight: 'Poids',
    log: 'Noter',
    sinceStart: 'depuis le début',
    lastMonth: '30 derniers jours',
    workouts: 'Séances',
    avgSleep: 'Sommeil moyen',
    avgWater: 'Eau moyenne',
    supplementsTaken: 'Compléments',
    workoutsPerWeek: 'Séances par semaine',
    sleepMonth: 'Sommeil · 30 nuits',
    waterMonth: 'Eau · 30 jours',
    lifts: 'Charges de travail',
    notEnoughData: 'Pas encore assez de données',
    noEntries: 'aucune donnée',

    settings: 'Réglages',
    done: 'OK',
    language: 'Langue',
    theme: 'Thème',
    dark: 'Sombre',
    light: 'Clair',
    snow: 'Neige',
    cycleWeek: 'Semaine du cycle',
    cycleNote: 'Change toute seule chaque lundi.',
    waterGoal: 'Objectif d’eau, ml',
    mySupplements: 'Mes compléments',
    name: 'Nom',
    dose: 'Dose',
    everyDay: 'tous les jours',
    add: 'Ajouter',
    sync: 'Synchronisation',
    accessCode: 'Code d’accès',
    connect: 'Connecter',
    disconnect: 'Déconnecter',
    fullAccess: 'Accès complet',
    viewOnly: 'Lecture seule',
    localOnly: 'Données seulement sur cet appareil',
    offline: 'Serveur injoignable',
    wrongCode: 'Code incorrect',
    synced: 'Synchronisé',
    backup: 'Sauvegarde',
    saveBackup: 'Sauvegarder',
    restoreBackup: 'Restaurer une sauvegarde',
    copied: 'Copié',
    backupSaved: 'Sauvegarde enregistrée',
    failed: 'Échec',
    restored: 'Données restaurées',
    notBackup: 'Ce n’est pas une sauvegarde ManLog',
    saved: 'Enregistré',
    enterWeight: 'Entre un poids',
    enterName: 'Entre un nom',
    viewing: 'Le carnet de Rakhat · lecture seule',
  },
};

let lang = 'ru';

export const setLang = value => { lang = LANGS.includes(value) ? value : 'ru'; };
export const getLang = () => lang;

/** Текст по ключу; если перевода нет, берётся русский. */
export const t = key => STRINGS[lang][key] ?? STRINGS.ru[key];

/** Значение из объекта вида {ru, en, fr}. */
export const pick = obj => obj[lang] ?? obj.ru;

export const detectLang = () => {
  const nav = (navigator.language || 'ru').toLowerCase();
  return nav.startsWith('fr') ? 'fr' : 'ru';
};

export const formatNumber = (n, digits = 1) => {
  const s = String(Math.round(n * 10 ** digits) / 10 ** digits);
  return s.replace('.', ',');
};

export const formatDateLong = d =>
  new Intl.DateTimeFormat(t('locale'), { weekday: 'long', day: 'numeric', month: 'long' }).format(d);

export const formatDateShort = d =>
  new Intl.DateTimeFormat(t('locale'), { day: 'numeric', month: 'short' }).format(d).replace('.', '');

const split = minutes => [Math.floor(minutes / 60), String(minutes % 60).padStart(2, '0')];

export const formatDuration = minutes => t('duration')(...split(minutes));
export const formatDurationShort = minutes => t('durationShort')(...split(minutes));

export const formatLiters = ml => `${formatNumber(ml / 1000, ml % 100 ? 2 : 1)} ${t('liter')}`;
