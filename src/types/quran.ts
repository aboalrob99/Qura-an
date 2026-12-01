export interface Surah {
  id: number;
  name: string;
  ayahs: number;
  type: 'مكية' | 'مدنية';
  juz: number;
}

export interface Moshaf {
  id: number;
  name: string;
  rewaya: string;
  server: string;
  surahTotal: number;
  surahList: number[];
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  country?: string;
  radioUrl?: string;
  isFeatured?: boolean;
  isCustom?: boolean;
  moshaf: Moshaf[];
}

export interface RadioStation {
  id: number;
  name: string;
  url: string;
  category?: string;
  isReciterRadio?: boolean;
}

export type PlaybackMode = 'khatmah' | 'rotation' | 'radio';

export type SleepTimerMode =
  | { type: 'off' }
  | { type: 'minutes'; minutes: number; endsAt: number }
  | { type: 'surah_end' };

export type AppTab = 'reciters' | 'mushaf' | 'adhkar' | 'radios' | 'collection' | 'background';

export interface DownloadedSurah {
  key: string; // `${moshafId}-${surahId}`
  reciterId: number;
  reciterName: string;
  moshafId: number;
  moshafName: string;
  surahId: number;
  surahName: string;
  url: string;
  sizeBytes: number;
  savedAt: number;
}

export interface DailyScheduleRule {
  enabled: boolean;
  time: string; // "HH:MM"
}

export interface DailyScheduleConfig {
  morningAdhkar: DailyScheduleRule;
  eveningAdhkar: DailyScheduleRule;
  khatmahResume: DailyScheduleRule;
  notificationsEnabled: boolean;
}
