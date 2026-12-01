export interface AyahWordToken {
  display: string;
  normalized: string;
  ayahNumber: number;
  wordIndex: number; // 0-based within ayah
  globalIndex: number; // 0-based across active range
}

const TASHKEEL_AND_MARKS_RE =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g;

const NON_ARABIC_LETTERS_RE = /[^\u0621-\u064A0-9\s]/g;

/**
 * Normalizes Uthmani Quranic script & standard Arabic STT transcripts
 * into a unified root letter form so spoken words match Quranic spelling.
 */
export function normalizeArabicWord(input: string): string {
  if (!input) return '';

  let s = input
    .replace(/\u0671/g, 'ا') // Alef Wasla -> Alef
    .replace(/\u0670/g, '') // Dagger Alef (handled below for common words or stripped)
    .replace(TASHKEEL_AND_MARKS_RE, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(NON_ARABIC_LETTERS_RE, '')
    .trim();

  // Map common Uthmani rasm omissions (where dagger alef replaces full alif in Uthmani)
  const uthmaniAliases: Record<string, string> = {
    الرحمن: 'الرحمن',
    رحمن: 'رحمن',
    ملك: 'مالك', // مَٰلِكِ in Al-Fatiha often matches مالك or ملك
    السموت: 'السماوات',
    سموت: 'سماوات',
    الصلوه: 'الصلاه',
    صلوه: 'صلاه',
    الزكوه: 'الزكاه',
    زكوه: 'زكاه',
    الحيوه: 'الحياه',
    حيوه: 'حياه',
    ذلك: 'ذلك',
    ذالك: 'ذلك',
    هذا: 'هذا',
    هاذا: 'هذا',
    هؤلاء: 'هؤلاء',
    اولئك: 'اولئك',
    الذين: 'الذين',
    الذي: 'الذي',
    ابرهم: 'ابراهيم',
    ابرهيم: 'ابراهيم',
    اسمعيل: 'اسماعيل',
    اسحق: 'اسحاق',
    سليمن: 'سليمان',
    هرون: 'هارون',
    الكتاب: 'الكتاب',
    الكتب: 'الكتاب',
    العلمين: 'العالمين',
    علمين: 'عالمين',
    الشيطن: 'الشيطان',
    شيطن: 'شيطان',
    سبحن: 'سبحان',
    قران: 'قران',
    ءامنوا: 'امنوا',
    ءامن: 'امن',
    يايها: 'ياايها',
    ياأيها: 'ياايها',
  };

  if (uthmaniAliases[s]) {
    s = uthmaniAliases[s];
  }

  return s;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

export function wordsMatchArabic(spokenRaw: string, expectedNormalized: string): boolean {
  const spoken = normalizeArabicWord(spokenRaw);
  if (!spoken || !expectedNormalized) return false;
  if (spoken === expectedNormalized) return true;

  // Handle Uthmani "مالك" vs "ملك"
  if (
    (spoken === 'مالك' && expectedNormalized === 'ملك') ||
    (spoken === 'ملك' && expectedNormalized === 'مالك')
  ) {
    return true;
  }

  // Handle "يا أيها" spoken as two words or one merged word
  if (
    (spoken === 'ايها' || spoken === 'ياايها') &&
    (expectedNormalized === 'ياايها' || expectedNormalized === 'يأيها')
  ) {
    return true;
  }

  // Allow 1-character tolerance for longer words (e.g. missing hamza/dagger alef in STT)
  if (expectedNormalized.length >= 4 && spoken.length >= 4) {
    return levenshtein(spoken, expectedNormalized) <= 1;
  }

  return false;
}

/**
 * Strips Quranic stop-sign symbols that are not spoken words
 */
export function isSpokenQuranToken(word: string): boolean {
  const cleaned = normalizeArabicWord(word);
  return cleaned.length > 0;
}

export function tokenizeAyahText(
  text: string,
  ayahNumber: number,
  startingGlobalIndex = 0
): AyahWordToken[] {
  const rawWords = text
    .trim()
    .split(/\s+/)
    .filter((w) => isSpokenQuranToken(w));

  return rawWords.map((display, idx) => ({
    display,
    normalized: normalizeArabicWord(display),
    ayahNumber,
    wordIndex: idx,
    globalIndex: startingGlobalIndex + idx,
  }));
}
