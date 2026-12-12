// Interest worlds (v0.4).
// When the child mentions something they love, the child's OWN character travels
// to an original themed world and plays along as itself. It can chat about the
// show or hero the child names, as a fellow fan, but it never pretends to be that
// character, copies its catchphrases, or recreates its recognisable world.
// This keeps the app clear of licensed characters (App Store / Google Play).

export type WorldId = 'plain' | 'ocean' | 'house' | 'nightCity' | 'sky' | 'space' | 'forest';

export type World = {
  id: WorldId;
  emoji: string;
  labelHe: string;
  keywords: string[];
  enter: string[]; // first line when arriving in the world
  chat: string[]; // follow-up lines while there
};

export const worlds: World[] = [
  {
    id: 'ocean',
    emoji: '🫧',
    labelHe: 'מתחת לים',
    keywords: ['בובספוג', 'בוב ספוג', 'ספוג', 'קציצת סרטן', 'קציצה', 'פטריק', 'סרטן', 'ים', 'דג', 'דגים', 'צוללת', 'דולפין', 'כריש', 'תמנון', 'מתחת למים', 'לשחות', 'אוקיינוס'],
    enter: [
      'בלוב בלוב! צללנו מתחת לים! תראו כמה בועות ודגים צבעוניים.',
      'הופ, קפצנו לים! אני שוחה עם הדגים. מה עוד יש מתחת למים?',
    ],
    chat: [
      'איזה דג הכי מצחיק בעיניך?',
      'אם היה לך בית מתחת לים, איך הוא היה נראה?',
      'מה אוכלים לארוחת בוקר מתחת למים?',
      'תספרו לי מה הכי אהוב עליכם בסדרה?',
    ],
  },
  {
    id: 'house',
    emoji: '🏡',
    labelHe: 'בית מצויר',
    keywords: ['מיקי', 'מיקי מאוס', 'מיני', 'דונלד', 'פלוטו', 'עכבר', 'בית', 'חדר', 'מטבח', 'מסיבה', 'יום הולדת'],
    enter: [
      'ברוכים הבאים לבית המצויר שלי! יש פה שטיח עגול וחלון עם וילונות.',
      'הגענו הביתה! בואו נשב ביחד ליד החלון.',
    ],
    chat: [
      'מי הדמות שהכי אהוב עליך בסדרה? למה?',
      'מה הכי כיף לעשות בבית?',
      'אם היינו עושים מסיבה, את מי היינו מזמינים?',
      'מה יש בחדר שלך?',
    ],
  },
  {
    id: 'nightCity',
    emoji: '🕸️',
    labelHe: 'עיר בלילה',
    keywords: ['ספיידרמן', 'ספיידר מן', 'ספיידר', 'עכביש', 'קורים', 'קורי עכביש', 'רשת', 'לטפס', 'באטמן'],
    enter: [
      'שששש... יורד לילה על העיר. תראו, אני יורה קורים ומטפס על הבניינים!',
      'וווש! קורי עכביש! אני מטפס הכי גבוה בעיר.',
    ],
    chat: [
      'אם היה לך כוח-על, מה הוא היה?',
      'את מי היית רוצה להציל היום?',
      'מה הגיבור שלך עושה כשמישהו צריך עזרה?',
      'איך מרגישים כשעוזרים למישהו?',
    ],
  },
  {
    id: 'sky',
    emoji: '🦸',
    labelHe: 'עפים מעל העיר',
    keywords: ['סופרמן', 'סופר מן', 'גיבור על', 'גיבורת על', 'גיבור', 'לעוף', 'עף', 'עפה', 'גלימה', 'שמיים', 'מטוס', 'ציפור'],
    enter: [
      'למעלה, למעלה! יש לי גלימה ואני עף מעל העיר!',
      'וווווש! אנחנו עפים בין העננים. תראו כמה קטנים הבתים מלמעלה!',
    ],
    chat: [
      'לאן היית רוצה לעוף?',
      'מה רואים מלמעלה?',
      'אם היה לך שם של גיבור על, מה הוא היה?',
      'מה הגיבור שלך הכי אוהב לעשות?',
    ],
  },
  {
    id: 'space',
    emoji: '🚀',
    labelHe: 'חלל',
    keywords: ['חלל', 'רקטה', 'חללית', 'כוכב', 'כוכבים', 'ירח', 'שמש', 'אסטרונאוט', 'חייזר', 'כוכב לכת'],
    enter: ['שלוש, שתיים, אחת, שיגור! אנחנו מרחפים בחלל בין הכוכבים.'],
    chat: ['לאיזה כוכב היית רוצה לטוס?', 'מה כדאי לקחת איתנו לחלל?', 'איך נראה חייזר בדמיון שלך?'],
  },
  {
    id: 'forest',
    emoji: '🌳',
    labelHe: 'יער',
    keywords: ['יער', 'עץ', 'עצים', 'חיות', 'אריה', 'דוב', 'ארנב', 'שועל', 'פרפר', 'פרח', 'גינה', 'טבע'],
    enter: ['הגענו ליער! שומעים את הציפורים? יש פה עצים ענקיים.'],
    chat: ['איזו חיה היית רוצה לפגוש ביער?', 'מה החיה הכי אהובה עליך?', 'מה היינו בונים ביער?'],
  },
];

export const plainWorld: World = {
  id: 'plain',
  emoji: '🎨',
  labelHe: 'דף הציור',
  keywords: [],
  enter: ['חזרנו לדף הציור!'],
  chat: [],
};

export function worldById(id: WorldId): World {
  return worlds.find((w) => w.id === id) ?? plainWorld;
}

/** Finds the world that matches what the child said, if any. Longest keyword wins. */
export function detectWorld(text: string): World | null {
  let best: { w: World; len: number } | null = null;
  for (const w of worlds) {
    for (const k of w.keywords) {
      if (text.includes(k) && (!best || k.length > best.len)) best = { w, len: k.length };
    }
  }
  return best?.w ?? null;
}
