export interface WordSegment {
  wordIndex: number; // 1-based from Quran.com API
  startMs: number;
  endMs: number;
}

export interface AyahTiming {
  ayahNumber: number;
  startMs: number;
  endMs: number;
  segments: WordSegment[];
}

export interface SyncedSurahAudioData {
  sourceType: 'chapter_segments' | 'ayah_files';
  chapterAudioUrl?: string;
  timings: AyahTiming[];
  ayahAudioUrls?: Record<number, string>;
  supportsWordSync: boolean;
}

export interface SyncedReciterOption {
  label: string;
  quranComId?: number;
  alquranCloudEdition?: string;
}

const TIMINGS_CACHE_PREFIX = 'mihrab_synced_timings_v1_';

/**
 * Maps our app reciter/moshaf IDs (or Arabic names) to Quran.com v4 recitation IDs
 * (which include word + ayah timestamps) and/or AlQuran Cloud ayah-by-ayah editions.
 */
export function resolveSyncedReciterConfig(
  reciterId: number,
  moshafId: number,
  reciterName: string
): SyncedReciterOption | null {
  // Exact ID / Moshaf mappings
  if (reciterId === 123) return { label: 'مشاري راشد العفاسي', quranComId: 7 };
  if (reciterId === 118) {
    if (moshafId === 119) return { label: 'محمود خليل الحصري (المجود)', alquranCloudEdition: 'ar.husarymujawwad' };
    return { label: 'محمود خليل الحصري', quranComId: 6 };
  }
  if (reciterId === 51) {
    if (moshafId === 51) return { label: 'عبد الباسط عبد الصمد (المجود)', quranComId: 1 };
    return { label: 'عبد الباسط عبد الصمد (مرتل)', quranComId: 2 };
  }
  if (reciterId === 112) {
    if (moshafId === 113) return { label: 'محمد صديق المنشاوي (المجود)', quranComId: 8 };
    return { label: 'محمد صديق المنشاوي', quranComId: 9 };
  }
  if (reciterId === 31) return { label: 'سعود الشريم', quranComId: 10 };
  if (reciterId === 54) return { label: 'عبد الرحمن السديس', quranComId: 3 };
  if (reciterId === 102) return { label: 'ماهر المعيقلي', alquranCloudEdition: 'ar.mahermuaiqly' };
  if (reciterId === 109) return { label: 'محمد أيوب', alquranCloudEdition: 'ar.muhammadayyoub' };
  if (reciterId === 74) return { label: 'علي بن عبد الرحمن الحذيفي', alquranCloudEdition: 'ar.hudhaify' };
  if (reciterId === 5) return { label: 'أحمد بن علي العجمي', alquranCloudEdition: 'ar.ahmedajamy' };

  // Name-based fallback for full API catalog reciters
  if (reciterName.includes('الشاطري')) return { label: reciterName, quranComId: 4 };
  if (reciterName.includes('هاني الرفاعي')) return { label: reciterName, quranComId: 5 };
  if (reciterName.includes('الطبلاوي')) return { label: reciterName, quranComId: 11 };

  return null;
}

export const FALLBACK_SYNCED_RECITER: SyncedReciterOption = {
  label: 'مشاري راشد العفاسي (متزامن)',
  quranComId: 7,
};

export async function fetchSyncedSurahAudio(
  config: SyncedReciterOption,
  surahId: number
): Promise<SyncedSurahAudioData> {
  const cacheId = config.quranComId ? `qc_${config.quranComId}` : `ac_${config.alquranCloudEdition}`;
  const cacheKey = `${TIMINGS_CACHE_PREFIX}${cacheId}_${surahId}`;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached) as SyncedSurahAudioData;
    }
  } catch {
    // ignore storage errors
  }

  if (config.quranComId) {
    const res = await fetch(
      `https://api.quran.com/api/v4/chapter_recitations/${config.quranComId}/${surahId}?segments=true`
    );
    if (!res.ok) {
      throw new Error('تعذر جلب توقيتات التلاوة المتزامنة');
    }
    const json = (await res.json()) as {
      audio_file?: {
        audio_url: string;
        timestamps?: {
          verse_key: string;
          timestamp_from: number;
          timestamp_to: number;
          segments?: number[][];
        }[];
      };
    };

    const file = json.audio_file;
    if (!file?.audio_url || !file.timestamps) {
      throw new Error('بيانات التوقيتات غير مكتملة');
    }

    const timings: AyahTiming[] = file.timestamps.map((t) => {
      const ayahNum = parseInt(t.verse_key.split(':')[1] || '1', 10);
      const validSegments: WordSegment[] = (t.segments || [])
        .filter((seg) => Array.isArray(seg) && seg.length >= 3)
        .map((seg) => ({
          wordIndex: seg[0],
          startMs: seg[1],
          endMs: seg[2],
        }));

      return {
        ayahNumber: ayahNum,
        startMs: t.timestamp_from,
        endMs: t.timestamp_to,
        segments: validSegments,
      };
    });

    const data: SyncedSurahAudioData = {
      sourceType: 'chapter_segments',
      chapterAudioUrl: file.audio_url,
      timings,
      supportsWordSync: timings.some((t) => t.segments.length > 0),
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }

    return data;
  }

  if (config.alquranCloudEdition) {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahId}/${config.alquranCloudEdition}`
    );
    if (!res.ok) {
      throw new Error('تعذر جلب تلاوة الآيات');
    }
    const json = (await res.json()) as {
      code: number;
      data?: {
        ayahs: { numberInSurah: number; audio: string }[];
      };
    };

    if (json.code !== 200 || !json.data?.ayahs?.[0]?.audio) {
      throw new Error('تلاوة الآيات غير متوفرة لهذا القارئ');
    }

    const ayahAudioUrls: Record<number, string> = {};
    const timings: AyahTiming[] = json.data.ayahs.map((a) => {
      ayahAudioUrls[a.numberInSurah] = a.audio;
      return {
        ayahNumber: a.numberInSurah,
        startMs: 0,
        endMs: 0,
        segments: [],
      };
    });

    const data: SyncedSurahAudioData = {
      sourceType: 'ayah_files',
      timings,
      ayahAudioUrls,
      supportsWordSync: false,
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }

    return data;
  }

  throw new Error('لا تتوفر بيانات تزامن لهذا القارئ');
}
