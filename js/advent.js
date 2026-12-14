// Адвент-календарь: одно письмо в день с 7 по 25 декабря. Вкладка временная — исчезает после 31 декабря.
import { todayISO } from './utils.js';

export const ADVENT_FROM = '2026-12-07';
export const ADVENT_UNTIL = '2026-12-25';
const TAB_UNTIL = '2026-12-31';

/** Календарь исчезает в полночь на 1 января. */
export const ADVENT_CLOSES = new Date('2027-01-01T00:00:00+05:00');
export const adventActive = () => todayISO() >= ADVENT_FROM && todayISO() <= TAB_UNTIL;

/** Письма по датам (французский, абзацы через пустую строку). Пишем по одному в день. */
export const LETTERS = {
  '2026-12-07': "Irulan, mon amour.\n\nAujourd'hui, cela fait 9 mois. J'ai longtemps réfléchi à ce que je pourrais t'offrir pour ce jour, et j'ai compris que je ne voulais pas t'offrir une seule chose, mais un petit moment chaque jour. Alors voici mon cadeau : un calendrier où, jusqu'à Noël, une nouvelle fenêtre s'allumera chaque jour.\n\nMerci pour ta lettre. Je la relis encore et encore, et à chaque fois, j'y découvre quelque chose de nouveau. Elle est remplie d'amour, et la recevoir de toi est un vrai trésor. J'ai été particulièrement touché par le début, où tu écris que 9 mois, c'est le temps qu'il faut pour qu'une nouvelle vie voie le jour.\n\nEt tu sais, j'ai tout de suite pensé à nous. Un jour, nos enfants, nos petits « nous », nous demanderont comment nous nous sommes rencontrés. Et nous leur raconterons tout. Le Milo en février, pour lequel maman a dit merci trois fois. Le test des crêpes de Fanny, que leur papa a réussi ^^ Le croissant aux amandes et le pain au chocolat que nous avions achetés le jour où nous avons acheté l'iPhone, et que tu m'as fait apporter à l'hôtel par Dilhan, parce que tu devais prendre l'avion. Ce matin où je me suis réveillé très tôt, juste pour te dire « Жолың болсын », alors que j'attendais déjà ton retour et que je t'avais préparé tes mini-shawarmas préférés pour ton arrivée.\n\nEt je leur dirai aussi quelle maman ils ont. La fille la plus intelligente et la plus belle à mes yeux. Ma Française aux racines espagnoles. Sincère, fidèle, bienveillante et pleine de douceur. Une fille qui travaille énormément et qui, malgré tout, trouve chaque matin les mots les plus doux pour moi. Tes parents ont élevé une fille formidable, et je remercie le destin de l'avoir rencontrée.\n\nDepuis, des milliers de kilomètres nous séparent, mais avec toi, je les sens à peine. Tes messages du matin, nos heures sur Discord, ta voix, et ton russe, que tu apprends et qui a fait fondre la glace de mon cœur. Tu es devenue mon soleil le jour et ma lune la nuit.\n\nUn jour, nous nous souviendrons de ces 9 mois non pas depuis deux pays différents, mais assis l'un à côté de l'autre. Peut-être en regardant les montagnes d'Almaty. En attendant, ouvre une fenêtre par jour, et sache que derrière chacune d'elles, il y a moi.\n\nJe t'aime, жаным ❤️",
  '2026-12-08': "Tu te souviens de la première fois où je t'ai apporté un Milo ? J'ai tellement hésité avant de prendre le deuxième gobelet. Au début, je pensais n'en prendre qu'un, puis j'ai pensé à toi, et ensuite je me suis même demandé ce que j'allais faire pour Fanny. Finalement, je me suis dit : on ne vit qu'une fois !\n\nEt tu sais, je suis vraiment heureux d'avoir osé le faire. Parfois, les plus petits gestes deviennent le début de quelque chose d'immense.\n\nJe t'aime, Iru.",
  '2026-12-09': "https://www.youtube.com/watch?v=U-C3hIgkHzw",
  '2026-12-10': "Mon amour,\n\nAujourd'hui, je veux simplement te dire merci. Merci d'être là, à mes côtés, dans les jours faciles comme dans les plus difficiles. Ta présence rend tout plus léger, même à des milliers de kilomètres.\n\nEt je veux que tu saches une chose : chaque matin, je te choisis. Et chaque soir, je te choisis encore. Hier, aujourd'hui, demain : c'est toujours toi.\n\nJe t'aime, жаным ❤️",
  '2026-12-11': "Mon amour,\n\nJe voulais juste te dire que je suis tellement fier de ma fille forte, travailleuse et érudite ^^ Tu portes tant de choses en même temps, et tu continues d'avancer. Je crois en toi, toujours.\n\nTon petit ami pense à toi toute la journée.\nJe t'aime, жаным ❤️",
  '2026-12-12': "Mon amour,\n\nParfois, je m'arrête et j'imagine notre futur nous ^^ Notre petit chez-nous sous le même toit, les meubles qu'on choisira ensemble, et un jour nos enfants, ce beau mélange de nos deux cultures, qui courront partout en riant. Je nous vois leur lire Harry Potter le soir, puis regarder les films tous ensemble, nous promener, les regarder grandir et être fiers d'eux.\n\nC'est pour ça que tous nos efforts d'aujourd'hui, la distance, les examens, les longues journées sans toi, en valent vraiment la peine. Chaque jour, je travaille pour ce futur nous et pour notre famille.\n\nJe t'aime, жаным 🫶",
  '2026-12-13': "Mon amour,\n\nMa petite guerrière ^^ Encore quelques batailles : lundi les examens, puis mardi et mercredi ton projet. Et jeudi, tu poseras enfin ton épée.\n\nNoël arrive bientôt. Ta famille, le repos, et nous deux qui retrouverons nos longues conversations et nos rires, comme au bord du lac en Malaisie.\n\nPrends soin de toi, mange bien et dors bien. Ton petit ami croit en toi.\nJe t'aime, жаным ❤️",
  '2026-12-14': "Mon amour,\n\nCinq examens en une seule journée. Rien que d'y penser, ça fait peur. Pas tout le monde en serait capable. Toi, tu t'en sors, avec courage et sans jamais abandonner.\n\nJe suis tellement fier de toi, ma Française ^^ Quoi qu'il arrive aujourd'hui, à mes yeux, tu as déjà gagné. Je suis avec toi.\n\nJe t'aime, жаным ❤️",
};

/** Все дни календаря: с 7 по 25 декабря. */
export const adventDays = () => {
  const days = [];
  for (let d = 7; d <= 25; d++) days.push(`2026-12-${String(d).padStart(2, '0')}`);
  return days;
};
