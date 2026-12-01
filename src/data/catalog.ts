import type { Moshaf, RadioStation, Reciter } from '../types/quran';

const FULL_SURAH_LIST = Array.from({ length: 114 }, (_, i) => i + 1);
const AHMAD_TALIB_SURAH_LIST = FULL_SURAH_LIST.filter(
  (id) => ![9, 14, 16, 17, 23, 24, 33].includes(id)
);

function makeMoshaf(
  id: number,
  name: string,
  server: string,
  surahList: number[] = FULL_SURAH_LIST
): Moshaf {
  return {
    id,
    name,
    rewaya: name.split(' - ')[0] || name,
    server: server.endsWith('/') ? server : `${server}/`,
    surahTotal: surahList.length,
    surahList,
  };
}

export const FEATURED_RECITERS: Reciter[] = [
  {
    id: 123,
    name: 'مشاري راشد العفاسي',
    letter: 'م',
    country: 'الكويت',
    radioUrl: 'https://backup.qurango.net/radio/mishary_alafasi',
    isFeatured: true,
    moshaf: [
      makeMoshaf(123, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/'),
    ],
  },
  {
    id: 51,
    name: 'عبد الباسط عبد الصمد',
    letter: 'ع',
    country: 'مصر',
    radioUrl: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad',
    isFeatured: true,
    moshaf: [
      makeMoshaf(51, 'حفص عن عاصم - المصحف المجود', 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/'),
      makeMoshaf(53, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/'),
      makeMoshaf(52, 'ورش عن نافع - مرتل', 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/'),
    ],
  },
  {
    id: 112,
    name: 'محمد صديق المنشاوي',
    letter: 'م',
    country: 'مصر',
    radioUrl: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',
    isFeatured: true,
    moshaf: [
      makeMoshaf(112, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/'),
      makeMoshaf(113, 'حفص عن عاصم - المصحف المجود', 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/'),
      makeMoshaf(114, 'حفص عن عاصم - المصحف المعلم', 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r3/'),
    ],
  },
  {
    id: 118,
    name: 'محمود خليل الحصري',
    letter: 'م',
    country: 'مصر',
    radioUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary',
    isFeatured: true,
    moshaf: [
      makeMoshaf(118, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/'),
      makeMoshaf(119, 'حفص عن عاصم - المصحف المجود', 'https://cdn.mp3quran.net/audio/mahmoud-husary/r2/'),
      makeMoshaf(120, 'ورش عن نافع - مرتل', 'https://cdn.mp3quran.net/audio/mahmoud-husary/r3/'),
      makeMoshaf(270, 'قالون عن نافع - مرتل', 'https://cdn.mp3quran.net/audio/mahmoud-husary/r5/'),
    ],
  },
  {
    id: 102,
    name: 'ماهر المعيقلي',
    letter: 'م',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/maher',
    isFeatured: true,
    moshaf: [
      makeMoshaf(102, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/'),
    ],
  },
  {
    id: 92,
    name: 'ياسر الدوسري',
    letter: 'ي',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/yasser_aldosari',
    isFeatured: true,
    moshaf: [
      makeMoshaf(92, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/'),
    ],
  },
  {
    id: 217,
    name: 'بندر بليلة',
    letter: 'ب',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/bandar_balilah',
    isFeatured: true,
    moshaf: [
      makeMoshaf(217, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/bandar-baleela/r1/'),
    ],
  },
  {
    id: 137,
    name: 'أحمد طالب بن حميد',
    letter: 'أ',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/a_binhameed',
    isFeatured: true,
    moshaf: [
      makeMoshaf(
        137,
        'حفص عن عاصم - مرتل',
        'https://cdn.mp3quran.net/audio/ahmad-humaid/r1/',
        AHMAD_TALIB_SURAH_LIST
      ),
    ],
  },
  {
    id: 86,
    name: 'ناصر القطامي',
    letter: 'ن',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/nasser_alqatami',
    isFeatured: true,
    moshaf: [
      makeMoshaf(86, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/'),
    ],
  },
  {
    id: 30,
    name: 'سعد الغامدي',
    letter: 'س',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/saad_alghamdi',
    isFeatured: true,
    moshaf: [
      makeMoshaf(30, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/'),
    ],
  },
  {
    id: 54,
    name: 'عبد الرحمن السديس',
    letter: 'ع',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/abdulrahman_alsudaes',
    isFeatured: true,
    moshaf: [
      makeMoshaf(54, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/'),
    ],
  },
  {
    id: 31,
    name: 'سعود الشريم',
    letter: 'س',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/saud_alshuraim',
    isFeatured: true,
    moshaf: [
      makeMoshaf(31, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/saud-shuraim/r1/'),
    ],
  },
  {
    id: 109,
    name: 'محمد أيوب',
    letter: 'م',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/mohammed_ayyub',
    isFeatured: true,
    moshaf: [
      makeMoshaf(109, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/'),
      makeMoshaf(320, 'حفص عن عاصم - تلاوة مميزة', 'https://cdn.mp3quran.net/audio/muhammad-ayyub/r2/'),
    ],
  },
  {
    id: 12,
    name: 'إدريس أبكر',
    letter: 'إ',
    country: 'اليمن',
    radioUrl: 'https://backup.qurango.net/radio/idrees_abkr',
    isFeatured: true,
    moshaf: [
      makeMoshaf(12, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/idrees-abkar/r1/'),
    ],
  },
  {
    id: 81,
    name: 'فارس عباد',
    letter: 'ف',
    country: 'اليمن',
    radioUrl: 'https://backup.qurango.net/radio/fares_abbad',
    isFeatured: true,
    moshaf: [
      makeMoshaf(81, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/fares-abbad/r1/'),
    ],
  },
  {
    id: 5,
    name: 'أحمد بن علي العجمي',
    letter: 'أ',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/ahmad_alajmy',
    isFeatured: true,
    moshaf: [
      makeMoshaf(5, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/'),
    ],
  },
  {
    id: 74,
    name: 'علي بن عبد الرحمن الحذيفي',
    letter: 'ع',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/ali_alhuthaifi',
    isFeatured: true,
    moshaf: [
      makeMoshaf(75, 'قالون عن نافع - مرتل', 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r2/'),
      makeMoshaf(305, 'شعبة عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r3/'),
    ],
  },
  {
    id: 178,
    name: 'إبراهيم الدوسري',
    letter: 'إ',
    country: 'السعودية',
    radioUrl: 'https://backup.qurango.net/radio/ibrahim_aldosari',
    isFeatured: true,
    moshaf: [
      makeMoshaf(232, 'حفص عن عاصم - مرتل', 'https://cdn.mp3quran.net/audio/ibrahim-dosari/r2/'),
      makeMoshaf(178, 'ورش عن نافع - مرتل', 'https://cdn.mp3quran.net/audio/ibrahim-dosari/r1/'),
    ],
  },
];

// Custom curated general & Haramain/Adhkar stations guaranteed to appear in the bottom section
const PRIORITY_GENERAL_RADIOS: RadioStation[] = [
  {
    id: 90001,
    name: 'إذاعة القرآن الكريم — مكة المكرمة',
    url: 'https://stream.radiojar.com/4wqre23fytzuv',
    category: 'الحرم المكي والأذكار',
    isReciterRadio: false,
  },
  {
    id: 109082,
    name: 'إذاعة القرآن الكريم — السعودية',
    url: 'https://stream.radiojar.com/0tpy1h0kxtzuv',
    category: 'الحرم المكي والأذكار',
    isReciterRadio: false,
  },
  {
    id: 10906,
    name: 'أذكار الصباح',
    url: 'https://backup.qurango.net/radio/athkar_sabah',
    category: 'الحرم المكي والأذكار',
    isReciterRadio: false,
  },
  {
    id: 10907,
    name: 'أذكار المساء',
    url: 'https://backup.qurango.net/radio/athkar_masa',
    category: 'الحرم المكي والأذكار',
    isReciterRadio: false,
  },
];

const NON_RECITER_KEYWORDS = [
  'أذكار',
  'اذكار',
  'إذاعة القرآن',
  'القرآن الكريم',
  'العامة',
  'تلاوات خاشعة',
  'تراتيل',
  'تكبيرات',
  'الفتاوى',
  'الرقية',
  'سورة البقرة',
  'سورة الملك',
  'تفسير',
  'المختصر',
  'آيات السكينة',
  'صور من حياة',
  'في ظلال',
  'الاختيارات',
  'ترجمة',
  'فضل شهر رمضان',
  'صحيح مسلم',
  'صحيح البخاري',
  'قصص الأنبياء',
  'رياض الصالحين',
  'الشمائل المحمدية',
];

function isNonReciterStation(name: string): boolean {
  return NON_RECITER_KEYWORDS.some((kw) => name.includes(kw));
}

function cleanRadioDisplayName(name: string, url: string): string {
  const cleaned = name
    .replace(/\*+/g, '')
    .replace(/-+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (url.includes('_mojawwad') && !cleaned.includes('مجود') && !cleaned.includes('المجود')) {
    return `${cleaned} (المجود)`;
  }
  if (url.includes('_warsh') && !cleaned.includes('ورش')) {
    return `${cleaned} (ورش)`;
  }
  if (url.includes('_qalon') && !cleaned.includes('قالون')) {
    return `${cleaned} (قالون)`;
  }
  if (url.includes('aldori') && !cleaned.includes('الدوري')) {
    return `${cleaned} (الدوري)`;
  }
  if (url.includes('ibn_thakwan') && !cleaned.includes('ابن ذكوان')) {
    return `${cleaned} (ابن ذكوان)`;
  }
  return cleaned;
}

function sortKeyForArabicReciter(name: string): string {
  return name
    .replace(/^(إذاعة|أذاعة|الشيخ|شيخ|القارئ)\s+/g, '')
    .replace(/[إأآ]/g, 'ا')
    .trim();
}

export function sortAndOrganizeRadios(rawRadios: RadioStation[]): RadioStation[] {
  const reciterRadios: RadioStation[] = [];
  const generalRadios: RadioStation[] = [...PRIORITY_GENERAL_RADIOS];
  const priorityIds = new Set(PRIORITY_GENERAL_RADIOS.map((r) => r.id));

  for (const r of rawRadios) {
    if (priorityIds.has(r.id)) continue;
    if (isNonReciterStation(r.name)) {
      generalRadios.push({
        ...r,
        name: cleanRadioDisplayName(r.name, r.url),
        category: 'أذكار وإذاعات منوعة',
        isReciterRadio: false,
      });
    } else {
      reciterRadios.push({
        ...r,
        name: cleanRadioDisplayName(r.name, r.url),
        category: 'إذاعات القراء',
        isReciterRadio: true,
      });
    }
  }

  // Sort ALL reciter radio stations strictly alphabetically in Arabic
  reciterRadios.sort((a, b) =>
    sortKeyForArabicReciter(a.name).localeCompare(sortKeyForArabicReciter(b.name), 'ar')
  );

  // Reciters first (alphabetical), then Adhkar / Makkah / General below
  return [...reciterRadios, ...generalRadios];
}

export const FEATURED_RADIOS: RadioStation[] = sortAndOrganizeRadios([
  { id: 137, name: 'أحمد طالب بن حميد', url: 'https://backup.qurango.net/radio/a_binhameed' },
  { id: 8, name: 'إدريس أبكر', url: 'https://backup.qurango.net/radio/idrees_abkr' },
  { id: 217, name: 'بندر بليلة', url: 'https://backup.qurango.net/radio/bandar_balilah' },
  { id: 17, name: 'سعد الغامدي', url: 'https://backup.qurango.net/radio/saad_alghamdi' },
  { id: 18, name: 'سعود الشريم', url: 'https://backup.qurango.net/radio/saud_alshuraim' },
  { id: 30, name: 'عبد الباسط عبد الصمد', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad' },
  { id: 33, name: 'عبد الرحمن السديس', url: 'https://backup.qurango.net/radio/abdulrahman_alsudaes' },
  { id: 46, name: 'علي بن عبد الرحمن الحذيفي', url: 'https://backup.qurango.net/radio/ali_alhuthaifi' },
  { id: 52, name: 'فارس عباد', url: 'https://backup.qurango.net/radio/fares_abbad' },
  { id: 63, name: 'ماهر المعيقلي', url: 'https://backup.qurango.net/radio/maher' },
  { id: 66, name: 'محمد أيوب', url: 'https://backup.qurango.net/radio/mohammed_ayyub' },
  { id: 69, name: 'محمد صديق المنشاوي', url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi' },
  { id: 74, name: 'محمود خليل الحصري', url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary' },
  { id: 79, name: 'مشاري راشد العفاسي', url: 'https://backup.qurango.net/radio/mishary_alafasi' },
  { id: 53, name: 'ناصر القطامي', url: 'https://backup.qurango.net/radio/nasser_alqatami' },
  { id: 58, name: 'ياسر الدوسري', url: 'https://backup.qurango.net/radio/yasser_aldosari' },
  { id: 109, name: 'تلاوات خاشعة مختارة', url: 'https://backup.qurango.net/radio/salma' },
]);

export function getSurahAudioUrl(server: string, surahId: number): string {
  const padded = String(surahId).padStart(3, '0');
  const cleanServer = server.endsWith('/') ? server : `${server}/`;
  return `${cleanServer}${padded}.mp3`;
}

interface ApiMoshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  surah_list: string;
}

interface ApiReciter {
  id: number;
  name: string;
  letter: string;
  moshaf: ApiMoshaf[];
}

interface ApiRadio {
  id: number;
  name: string;
  url: string;
}

const RECITERS_CACHE_KEY = 'mihrab_reciters_api_v2';
const RADIOS_CACHE_KEY = 'mihrab_radios_api_v2';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function normalizeArabicName(name: string): string {
  return name.replace(/\s+/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي');
}

export async function fetchFullQuranCatalog(): Promise<{
  reciters: Reciter[];
  radios: RadioStation[];
}> {
  try {
    const cachedRecRaw = localStorage.getItem(RECITERS_CACHE_KEY);
    const cachedRadRaw = localStorage.getItem(RADIOS_CACHE_KEY);
    if (cachedRecRaw && cachedRadRaw) {
      const parsedRec = JSON.parse(cachedRecRaw) as { ts: number; data: Reciter[] };
      const parsedRad = JSON.parse(cachedRadRaw) as { ts: number; data: RadioStation[] };
      if (Date.now() - parsedRec.ts < CACHE_TTL_MS && Date.now() - parsedRad.ts < CACHE_TTL_MS) {
        return { reciters: parsedRec.data, radios: parsedRad.data };
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const [recRes, radRes] = await Promise.all([
      fetch('https://www.mp3quran.net/api/v3/reciters?language=ar'),
      fetch('https://www.mp3quran.net/api/v3/radios?language=ar'),
    ]);

    if (!recRes.ok || !radRes.ok) {
      throw new Error('Failed to load API');
    }

    const recJson = (await recRes.json()) as { reciters: ApiReciter[] };
    const radJson = (await radRes.json()) as { radios: ApiRadio[] };

    const rawRadios: RadioStation[] = (radJson.radios || [])
      .filter((r) => r.url && r.name)
      .map((r) => ({
        id: r.id,
        name: r.name,
        url: r.url,
      }));

    const radios = sortAndOrganizeRadios(rawRadios);

    const radioByName = new Map<string, string>();
    for (const radio of radios) {
      if (radio.isReciterRadio) {
        radioByName.set(normalizeArabicName(radio.name), radio.url);
      }
    }

    const featuredById = new Map<number, Reciter>(FEATURED_RECITERS.map((r) => [r.id, r]));

    const reciters: Reciter[] = (recJson.reciters || [])
      .filter((r) => r.moshaf && r.moshaf.length > 0)
      .map((r) => {
        const featured = featuredById.get(r.id);
        const normName = normalizeArabicName(r.name);
        const matchedRadio = featured?.radioUrl || radioByName.get(normName);

        return {
          id: r.id,
          name: featured?.name || r.name.trim(),
          letter: r.letter || r.name.trim().charAt(0),
          country: featured?.country,
          radioUrl: matchedRadio,
          isFeatured: Boolean(featured),
          moshaf: r.moshaf.map((m) => ({
            id: m.id,
            name: m.name.trim(),
            rewaya: m.name.split(' - ')[0]?.trim() || m.name.trim(),
            server: m.server.endsWith('/') ? m.server : `${m.server}/`,
            surahTotal: m.surah_total,
            surahList: m.surah_list
              ? m.surah_list
                  .split(',')
                  .map((n) => parseInt(n.trim(), 10))
                  .filter((n) => !Number.isNaN(n))
              : FULL_SURAH_LIST,
          })),
        };
      });

    reciters.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return a.name.localeCompare(b.name, 'ar');
    });

    try {
      localStorage.setItem(RECITERS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: reciters }));
      localStorage.setItem(RADIOS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: radios }));
    } catch {
      // ignore quota errors
    }

    return { reciters, radios };
  } catch {
    return { reciters: FEATURED_RECITERS, radios: FEATURED_RADIOS };
  }
}
