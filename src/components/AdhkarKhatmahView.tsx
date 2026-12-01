import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Check,
  Moon,
  Play,
  Radio,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { ADHKAR_LIST } from '../data/adhkar';
import { toArabicDigits } from '../data/quranText';
import type { ScheduleTriggerType } from '../hooks/useAdhkarScheduler';
import type { DailyScheduleConfig, RadioStation, Reciter, Surah } from '../types/quran';

interface AdhkarKhatmahViewProps {
  currentReciter: Reciter;
  currentSurah: Surah;
  isPlaying: boolean;
  onStartKhatmah24h: () => void;
  onPlayAdhkarRadio: (station: RadioStation) => void;
  scheduleConfig: DailyScheduleConfig;
  onUpdateScheduleConfig: React.Dispatch<React.SetStateAction<DailyScheduleConfig>>;
  onTriggerScheduleNow: (type: ScheduleTriggerType) => void;
  onToggleScheduleNotifications: () => void;
  notificationsSupported: boolean;
}

const KHATMAH_JUZ_KEY = 'mihrab_khatmah_juz_v1';
const ADHKAR_COUNTS_KEY = 'mihrab_adhkar_counts_v1';

export const AdhkarKhatmahView: React.FC<AdhkarKhatmahViewProps> = ({
  currentReciter,
  currentSurah,
  isPlaying,
  onStartKhatmah24h,
  onPlayAdhkarRadio,
  scheduleConfig,
  onUpdateScheduleConfig,
  onTriggerScheduleNow,
  onToggleScheduleNotifications,
  notificationsSupported,
}) => {
  const [period, setPeriod] = useState<'morning' | 'evening'>(() => {
    const hour = new Date().getHours();
    return hour >= 15 || hour < 3 ? 'evening' : 'morning';
  });

  const [completedJuz, setCompletedJuz] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(KHATMAH_JUZ_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [dhikrCounts, setDhikrCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(ADHKAR_COUNTS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KHATMAH_JUZ_KEY, JSON.stringify(completedJuz));
    } catch {
      // ignore
    }
  }, [completedJuz]);

  useEffect(() => {
    try {
      localStorage.setItem(ADHKAR_COUNTS_KEY, JSON.stringify(dhikrCounts));
    } catch {
      // ignore
    }
  }, [dhikrCounts]);

  const toggleJuz = (juzNum: number) => {
    setCompletedJuz((prev) =>
      prev.includes(juzNum) ? prev.filter((j) => j !== juzNum) : [...prev, juzNum]
    );
  };

  const visibleAdhkar = ADHKAR_LIST.filter((d) => d.period === 'both' || d.period === period);

  const incrementDhikr = (id: string, target: number) => {
    setDhikrCounts((prev) => {
      const current = prev[id] || 0;
      if (current >= target) return prev;
      return { ...prev, [id]: current + 1 };
    });
  };

  const scheduleRows: {
    key: ScheduleTriggerType;
    title: string;
    subtitle: string;
  }[] = [
    {
      key: 'morningAdhkar',
      title: 'أذكار الصباح تلقائياً',
      subtitle: 'يشغّل بث أذكار الصباح في الموعد المحدد يومياً',
    },
    {
      key: 'eveningAdhkar',
      title: 'أذكار المساء تلقائياً',
      subtitle: 'يشغّل بث أذكار المساء في الموعد المحدد يومياً',
    },
    {
      key: 'khatmahResume',
      title: 'العودة للختمة المتواصلة',
      subtitle: 'يعيد التشغيل إلى تلاوة القرآن المتواصلة ٢٤ ساعة',
    },
  ];

  const khatmahPct = Math.round((completedJuz.length / 30) * 100);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 space-y-8">
      {/* 1. 24-Hour Continuous Khatmah & 30-Juz Tracker */}
      <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F0EDE5] pb-5 sm:flex-row sm:items-center dark:border-[#1E2B26]">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-quran text-2xl font-bold text-[#17201C] sm:text-3xl dark:text-[#EEF2EF]">
                الختمة المتواصلة والورد اليومي
              </h2>
              <p className="mt-1 text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                الختمة الصوتية الآن عند سورة {currentSurah.name} <span aria-hidden="true">·</span>{' '}
                جزء {toArabicDigits(currentSurah.juz)} <span aria-hidden="true">·</span> بصوت{' '}
                {currentReciter.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onStartKhatmah24h}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F5C46] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isPlaying ? 'متابعة الختمة ٢٤ ساعة' : 'بدء الختمة المتواصلة ٢٤ ساعة'}</span>
            </button>
          </div>
        </div>

        {/* 30 Juz Checklist */}
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-[#17201C] tabular-nums dark:text-[#EEF2EF]">
              متابعة أجزاء الختمة ({toArabicDigits(completedJuz.length)} من ٣٠ جزءاً —{' '}
              {toArabicDigits(khatmahPct)}%)
            </p>
            {completedJuz.length > 0 && (
              <button
                type="button"
                onClick={() => setCompletedJuz([])}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] px-3 text-xs font-medium text-[#526059] hover:bg-[#F7F5F0] dark:border-[#24322D] dark:text-[#9AA8A0] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ختمة جديدة</span>
              </button>
            )}
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#1C2824]">
            <div
              className="h-full bg-[#0F5C46] transition-all duration-300 dark:bg-[#2D9F7C]"
              style={{ width: `${khatmahPct}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
              const done = completedJuz.includes(juz);
              return (
                <button
                  key={juz}
                  type="button"
                  onClick={() => toggleJuz(juz)}
                  className={`flex min-h-[42px] items-center justify-center gap-1 rounded-xl border text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    done
                      ? 'border-[#0F5C46] bg-[#0F5C46] text-white dark:border-[#2D9F7C] dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                      : 'border-[#E4DFD3] bg-[#F7F5F0] text-[#425049] hover:border-[#0F5C46] dark:border-[#212E29] dark:bg-[#0E1613] dark:text-[#C4CEC8]'
                  }`}
                >
                  {done && <Check className="h-3 w-3" />}
                  <span>ج {toArabicDigits(juz)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Morning & Evening Adhkar (Read with Counter + Audio Radio) */}
      <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F0EDE5] pb-5 lg:flex-row lg:items-center dark:border-[#1E2B26]">
          <div>
            <h2 className="font-quran text-2xl font-bold text-[#17201C] sm:text-3xl dark:text-[#EEF2EF]">
              أذكار الصباح والمساء
            </h2>
            <p className="mt-1 text-xs text-[#5D6B64] dark:text-[#9AA8A0]">
              اضغط على الذكر لحساب التكرار، أو استمع مباشرة لبث أذكار الصباح والمساء على مدار الساعة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onPlayAdhkarRadio({
                  id: 10906,
                  name: 'أذكار الصباح',
                  url: 'https://backup.qurango.net/radio/athkar_sabah',
                  isReciterRadio: false,
                })
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#192420] dark:text-[#EEF2EF] cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5 text-[#A67C37]" />
              <span>استماع: أذكار الصباح</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onPlayAdhkarRadio({
                  id: 10907,
                  name: 'أذكار المساء',
                  url: 'https://backup.qurango.net/radio/athkar_masa',
                  isReciterRadio: false,
                })
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#192420] dark:text-[#EEF2EF] cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5 text-[#0F5C46] dark:text-[#2D9F7C]" />
              <span>استماع: أذكار المساء</span>
            </button>
          </div>
        </div>

        {/* Period Switcher + Reset */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-[#EAE5D8] p-1 dark:bg-[#17231F]">
            <button
              type="button"
              onClick={() => setPeriod('morning')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors cursor-pointer ${
                period === 'morning'
                  ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#22322C] dark:text-[#2D9F7C]'
                  : 'text-[#526059] dark:text-[#9AA8A0]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>أذكار الصباح</span>
            </button>
            <button
              type="button"
              onClick={() => setPeriod('evening')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors cursor-pointer ${
                period === 'evening'
                  ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#22322C] dark:text-[#2D9F7C]'
                  : 'text-[#526059] dark:text-[#9AA8A0]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>أذكار المساء</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDhikrCounts({})}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] px-3 text-xs font-medium text-[#526059] hover:bg-[#F7F5F0] dark:border-[#24322D] dark:text-[#9AA8A0] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>تصفير عداد الأذكار</span>
          </button>
        </div>

        {/* Adhkar Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleAdhkar.map((item) => {
            const count = dhikrCounts[item.id] || 0;
            const done = count >= item.count;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => incrementDhikr(item.id, item.count)}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 text-right transition-colors cursor-pointer ${
                  done
                    ? 'border-[#0F5C46]/50 bg-[#0F5C46]/5 dark:border-[#2D9F7C]/50 dark:bg-[#2D9F7C]/10'
                    : 'border-[#EAE6DC] bg-[#FBF9F4] hover:border-[#0F5C46] dark:border-[#212E29] dark:bg-[#0E1613] dark:hover:border-[#2D9F7C]'
                }`}
              >
                <p className="font-quran text-xl leading-[2] text-[#17201C] dark:text-[#EEF2EF]">
                  {item.text}
                </p>
                <div className="flex w-full items-center justify-between gap-3 border-t border-[#E4DFD3]/70 pt-3 dark:border-[#212E29]">
                  <span className="text-xs text-[#5D6B64] dark:text-[#9AA8A0]">{item.note}</span>
                  <span
                    className={`shrink-0 rounded-xl px-3 py-1 text-xs font-semibold tabular-nums ${
                      done
                        ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                        : 'bg-[#EAE5D8] text-[#17201C] dark:bg-[#1E2B26] dark:text-[#EEF2EF]'
                    }`}
                  >
                    {done
                      ? 'تم ✓'
                      : `${toArabicDigits(count)} / ${toArabicDigits(item.count)}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Automated Daily Adhkar & Khatmah Scheduler */}
      <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EDE5] pb-4 dark:border-[#1E2B26]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A67C37]/10 text-[#A67C37] dark:bg-[#C89D54]/15 dark:text-[#C89D54]">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                المنبّه التلقائي للأذكار والختمة اليومية
              </h3>
              <p className="text-xs text-[#5D6B64] dark:text-[#9AA8A0]">
                ينتقل تلقائياً في الأوقات المحددة ما دام التطبيق مفتوحاً أو يعمل في الخلفية
              </p>
            </div>
          </div>

          {notificationsSupported && (
            <button
              type="button"
              onClick={onToggleScheduleNotifications}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                scheduleConfig.notificationsEnabled
                  ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                  : 'border border-[#D8D2C5] bg-[#F7F5F0] text-[#17201C] dark:border-[#2A3932] dark:bg-[#192420] dark:text-[#EEF2EF]'
              }`}
            >
              {scheduleConfig.notificationsEnabled ? 'إشعارات التذكير: مفعلة' : 'تفعيل إشعارات التذكير'}
            </button>
          )}
        </div>

        <div className="mt-4 divide-y divide-[#F0EDE5] dark:divide-[#1E2B26]">
          {scheduleRows.map((row) => {
            const rule = scheduleConfig[row.key];
            return (
              <div
                key={row.key}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-sm text-[#17201C] dark:text-[#EEF2EF]">
                    {row.title}
                  </p>
                  <p className="text-xs text-[#5D6B64] dark:text-[#9AA8A0]">{row.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="time"
                    value={rule.time}
                    aria-label={`وقت ${row.title}`}
                    onChange={(e) =>
                      onUpdateScheduleConfig((prev) => ({
                        ...prev,
                        [row.key]: { ...prev[row.key], time: e.target.value },
                      }))
                    }
                    className="min-h-[40px] rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3 text-xs font-medium text-[#17201C] tabular-nums dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateScheduleConfig((prev) => ({
                        ...prev,
                        [row.key]: { ...prev[row.key], enabled: !prev[row.key].enabled },
                      }))
                    }
                    className={`min-h-[40px] min-w-[78px] rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer ${
                      rule.enabled
                        ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                        : 'bg-[#EFECE4] text-[#526059] dark:bg-[#192420] dark:text-[#9AA8A0]'
                    }`}
                  >
                    {rule.enabled ? 'مفعّل' : 'متوقف'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTriggerScheduleNow(row.key)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#D8D2C5] bg-white px-3 text-xs font-medium text-[#17201C] hover:bg-[#F7F5F0] dark:border-[#273630] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>تشغيل الآن</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
