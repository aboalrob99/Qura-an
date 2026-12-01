export interface QuranAyah {
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
}

export interface SurahTextData {
  surahId: number;
  name: string;
  ayahs: QuranAyah[];
}

const TEXT_CACHE_PREFIX = 'mihrab_surah_text_v1_';

export async function fetchSurahText(surahId: number): Promise<SurahTextData> {
  const cacheKey = `${TEXT_CACHE_PREFIX}${surahId}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as SurahTextData;
    }
  } catch {
    // ignore storage errors
  }

  const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`);
  if (!res.ok) {
    throw new Error('تعذر تحميل نص السورة');
  }

  const json = (await res.json()) as {
    code: number;
    data: {
      number: number;
      name: string;
      ayahs: { numberInSurah: number; text: string; juz: number; page: number }[];
    };
  };

  if (json.code !== 200 || !json.data) {
    throw new Error('تعذر قراءة نص السورة');
  }

  const result: SurahTextData = {
    surahId: json.data.number,
    name: json.data.name,
    ayahs: json.data.ayahs.map((a) => ({
      numberInSurah: a.numberInSurah,
      text: a.text.replace(/^\uFEFF/, ''),
      juz: a.juz,
      page: a.page,
    })),
  };

  try {
    localStorage.setItem(cacheKey, JSON.stringify(result));
  } catch {
    // ignore storage quota errors
  }

  return result;
}

export function toArabicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}
