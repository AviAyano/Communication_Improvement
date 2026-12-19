import { WorldId } from './worlds';

// Keyword echo: when the child names a colour, the character repeats the word
// (so the child feels heard and hears the word said correctly) and adds an object
// or animal in that colour that fits the current world.

type ColorEntry = { forms: string[]; word: string; things: Partial<Record<WorldId | 'any', { text: string; emoji: string }[]>> };

const colors: ColorEntry[] = [
  { forms: ['כתום', 'כתומה', 'כתומים', 'כתומות'], word: 'כתום', things: {
    any: [{ text: 'תפוז כתום', emoji: '🍊' }, { text: 'גזר כתום', emoji: '🥕' }],
    ocean: [{ text: 'דג קטן וכתום', emoji: '🐠' }], forest: [{ text: 'שועל כתום', emoji: '🦊' }],
    space: [{ text: 'כוכב לכת כתום', emoji: '🪐' }], sky: [{ text: 'שמש כתומה של שקיעה', emoji: '🌅' }],
    house: [{ text: 'כרית כתומה', emoji: '🧡' }], nightCity: [{ text: 'פנס כתום', emoji: '🏮' }] } },
  { forms: ['אדום', 'אדומה', 'אדומים', 'אדומות'], word: 'אדום', things: {
    any: [{ text: 'תפוח אדום', emoji: '🍎' }, { text: 'תות אדום', emoji: '🍓' }],
    ocean: [{ text: 'סרטן אדום', emoji: '🦀' }], forest: [{ text: 'פטרייה אדומה', emoji: '🍄' }],
    space: [{ text: 'כוכב לכת אדום', emoji: '🔴' }], sky: [{ text: 'בלון אדום', emoji: '🎈' }],
    house: [{ text: 'לב אדום', emoji: '❤️' }], nightCity: [{ text: 'רמזור אדום', emoji: '🚦' }] } },
  { forms: ['צהוב', 'צהובה', 'צהובים', 'צהובות'], word: 'צהוב', things: {
    any: [{ text: 'בננה צהובה', emoji: '🍌' }, { text: 'שמש צהובה', emoji: '☀️' }],
    ocean: [{ text: 'דג צהוב', emoji: '🐡' }], forest: [{ text: 'פרח צהוב', emoji: '🌼' }],
    space: [{ text: 'כוכב צהוב', emoji: '⭐' }], sky: [{ text: 'שמש צהובה', emoji: '☀️' }],
    house: [{ text: 'מנורה צהובה', emoji: '💡' }], nightCity: [{ text: 'חלון מואר בצהוב', emoji: '🪟' }] } },
  { forms: ['ירוק', 'ירוקה', 'ירוקים', 'ירוקות'], word: 'ירוק', things: {
    any: [{ text: 'צפרדע ירוקה', emoji: '🐸' }, { text: 'עלה ירוק', emoji: '🍃' }],
    ocean: [{ text: 'צב ים ירוק', emoji: '🐢' }], forest: [{ text: 'עץ ירוק', emoji: '🌳' }],
    space: [{ text: 'חייזר ירוק', emoji: '👽' }], sky: [{ text: 'עפיפון ירוק', emoji: '🪁' }],
    house: [{ text: 'עציץ ירוק', emoji: '🪴' }], nightCity: [{ text: 'רמזור ירוק', emoji: '🚦' }] } },
  { forms: ['כחול', 'כחולה', 'כחולים', 'כחולות'], word: 'כחול', things: {
    any: [{ text: 'פרפר כחול', emoji: '🦋' }, { text: 'שמיים כחולים', emoji: '🌤️' }],
    ocean: [{ text: 'לווייתן כחול', emoji: '🐳' }], forest: [{ text: 'ציפור כחולה', emoji: '🐦' }],
    space: [{ text: 'כדור הארץ הכחול', emoji: '🌍' }], sky: [{ text: 'שמיים כחולים', emoji: '🌤️' }],
    house: [{ text: 'כוס כחולה', emoji: '🥤' }], nightCity: [{ text: 'מכונית כחולה', emoji: '🚙' }] } },
  { forms: ['סגול', 'סגולה', 'סגולים', 'סגולות'], word: 'סגול', things: {
    any: [{ text: 'ענבים סגולים', emoji: '🍇' }], ocean: [{ text: 'תמנון סגול', emoji: '🐙' }],
    space: [{ text: 'כוכב לכת סגול', emoji: '🔮' }], forest: [{ text: 'פרח סגול', emoji: '🌸' }] } },
  { forms: ['ורוד', 'ורודה', 'ורודים', 'ורודות'], word: 'ורוד', things: {
    any: [{ text: 'חזיר קטן וורוד', emoji: '🐷' }, { text: 'פרח ורוד', emoji: '🌸' }],
    ocean: [{ text: 'מדוזה ורודה', emoji: '🪼' }], sky: [{ text: 'ענן ורוד', emoji: '☁️' }] } },
  { forms: ['חום', 'חומה', 'חומים', 'חומות'], word: 'חום', things: {
    any: [{ text: 'דובי חום', emoji: '🧸' }], forest: [{ text: 'דוב חום', emoji: '🐻' }], ocean: [{ text: 'כוכב ים חום', emoji: '⭐' }] } },
  { forms: ['שחור', 'שחורה', 'שחורים', 'שחורות'], word: 'שחור', things: {
    any: [{ text: 'חתול שחור', emoji: '🐈‍⬛' }], space: [{ text: 'חלל שחור ומלא כוכבים', emoji: '🌌' }], nightCity: [{ text: 'שמיים שחורים של לילה', emoji: '🌃' }] } },
  { forms: ['לבן', 'לבנה', 'לבנים', 'לבנות'], word: 'לבן', things: {
    any: [{ text: 'ענן לבן', emoji: '☁️' }, { text: 'ארנב לבן', emoji: '🐇' }], space: [{ text: 'ירח לבן', emoji: '🌕' }] } },
];

export function colorEcho(words: string[], world: WorldId, turn: number): { text: string; show: string } | null {
  const c = colors.find((e) => words.some((w) => e.forms.includes(w.replace(/^[וב]?ה?/, '')) || e.forms.includes(w)));
  if (!c) return null;
  const list = c.things[world] ?? c.things.any!;
  const thing = list[turn % list.length];
  return {
    text: `${c.word}! איזה צבע יפה. כמו ${thing.text}! מה עוד יש בצבע ${c.word}?`,
    show: thing.emoji,
  };
}
