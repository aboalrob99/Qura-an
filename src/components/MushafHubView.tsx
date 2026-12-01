import React, { useMemo, useState } from 'react';
import { BookMarked, BookOpen, Mic, Repeat, Search } from 'lucide-react';
import { toArabicDigits } from '../data/quranText';
import { SURAHS } from '../data/surahs';
import type { HifzStatus, SurahHifzRecord } from '../hooks/useHifzProgress';
import type { Moshaf, Reciter } from '../types/quran';

interface MushafHubViewProps {
  reciters: Reciter[];
  selectedReciter: Reciter;
  selectedMoshaf: Moshaf;
  hifzRecords: Record<number, SurahHifzRecord>;
  activeHifzRecords: SurahHifzRecord[];
  onOpenSurah: (
    reciter: Reciter,
    moshaf: Moshaf,
    surahId: number,
    tab: 'read' | 'hifz' | 'test'
  ) => void;
}

type SurahFilter = 'all' | 'hifz' | 'مكية' | 'مدنية';

const STATUS_LABELS: Record<HifzStatus, string> = {
  none: '',
  learning: 'جاري حفظها',
  reviewing: 'للمراجعة',
  mastered: 'مثبّتة',
};

export const MushafHubView: React.FC<MushafHubViewProps> = ({
  reciters,
  selectedReciter,
  selectedMoshaf,
  hifzRecords,
  activeHifzRecords,
  onOpenSurah,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SurahFilter>('all');
  const [chosenReciterId, setChosenReciterId] = useState<number>(selectedReciter.id);

  const activeReciter = useMemo(
    () => reciters.find((r) => r.id === chosenReciterId) || selectedReciter,
    [reciters, chosenReciterId, selectedReciter]
  );
  const activeMoshaf =
    activeReciter.id === selectedReciter.id
      ? selectedMoshaf
      : activeReciter.moshaf[0] || selectedMoshaf;

  const filteredSurahs = useMemo(() => {
    const clean = query.trim();
    return SURAHS.filter((s) => {
      const rec = hifzRecords[s.id];
      if (filter === 'hifz' && (!rec || rec.status === 'none')) return false;
      if ((filter === 'مكية' || filter === 'مدنية') && s.type !== filter) return false;
      if (!clean) return true;
      return s.name.includes(clean) || String(s.id) === clean || toArabicDigits(s.id) === clean;
    });
  }, [query, filter, hifzRecords]);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      {/* Header & Reciter Picker */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 lg:flex-row lg:items-center dark:border-[#212E29] dark:bg-[#131C19]">
        <div>
          <h2 className="font-quran text-3xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
            المصحف الشريف والحفظ والتسميع
          </h2>
          <p className="mt-1.5 text-sm text-[#526059] dark:text-[#9AA8A0]">
            اختر أي سورة للقراءة المتزامنة مع الصوت، أو تكرار المقاطع للحفظ، أو التسميع الصوتي المباشر بالميكروفون.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[260px]">
          <label
            htmlFor="mushaf-reciter-select"
            className="text-xs font-medium text-[#5D6B64] dark:text-[#9AA8A0]"
          >
            القارئ للقراءة المتزامنة والتكرار:
          </label>
          <select
            id="mushaf-reciter-select"
            value={activeReciter.id}
            onChange={(e) => setChosenReciterId(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-sm font-medium text-[#17201C] dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
          >
            {reciters.slice(0, 80).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Hifz Quick Resume Strip */}
      {activeHifzRecords.length > 0 && (
        <div className="mb-6 rounded-2xl border border-[#A67C37]/30 bg-[#FFFFFF] p-5 dark:border-[#C89D54]/25 dark:bg-[#131C19]">
          <div className="mb-3 flex items-center gap-2 text-[#8E692D] dark:text-[#C89D54]">
            <BookMarked className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-sm font-semibold">متابعة الحفظ والمراجعة</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeHifzRecords.slice(0, 6).map((rec) => {
              const surah = SURAHS.find((s) => s.id === rec.surahId);
              if (!surah) return null;
              return (
                <div
                  key={rec.surahId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE6DC] bg-[#F7F5F0] p-3.5 dark:border-[#212E29] dark:bg-[#0E1613]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
                      سورة {surah.name}
                    </p>
                    <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                      {STATUS_LABELS[rec.status]} <span aria-hidden="true">·</span> آية{' '}
                      {toArabicDigits(rec.lastAyah)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenSurah(activeReciter, activeMoshaf, surah.id, 'read')}
                      className="min-h-[38px] rounded-lg border border-[#D8D2C5] bg-white px-2.5 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
                    >
                      قراءة
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSurah(activeReciter, activeMoshaf, surah.id, 'test')}
                      className="min-h-[38px] rounded-lg bg-[#0F5C46] px-2.5 text-xs font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
                    >
                      تسميع
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7972]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            className="min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-white pr-10 pl-4 text-sm text-[#17201C] placeholder:text-[#78857E] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'جميع السور (١١٤)' },
              { id: 'hifz', label: 'قيد الحفظ والمراجعة' },
              { id: 'مكية', label: 'مكية' },
              { id: 'مدنية', label: 'مدنية' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === item.id
                  ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                  : 'border border-[#D8D2C5] bg-white text-[#425049] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#C4CEC8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 114 Surahs Grid */}
      {filteredSurahs.length === 0 ? (
        <div className="rounded-2xl border border-[#E4DFD3] bg-white p-10 text-center text-sm text-[#5D6B64] dark:border-[#212E29] dark:bg-[#131C19] dark:text-[#9AA8A0]">
          لا توجد سور مطابقة للبحث أو التصنيف المحدد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSurahs.map((surah) => {
            const rec = hifzRecords[surah.id];
            const statusText = rec && rec.status !== 'none' ? STATUS_LABELS[rec.status] : null;

            return (
              <div
                key={surah.id}
                className="flex flex-col justify-between gap-3.5 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-4 transition-colors hover:border-[#0F5C46]/50 dark:border-[#212E29] dark:bg-[#131C19] dark:hover:border-[#2D9F7C]/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F0] text-sm font-semibold text-[#0F5C46] tabular-nums dark:bg-[#1A2622] dark:text-[#2D9F7C]">
                      {toArabicDigits(surah.id)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                        سورة {surah.name}
                      </h3>
                      <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                        {surah.type} <span aria-hidden="true">·</span> {toArabicDigits(surah.ayahs)} آية{' '}
                        <span aria-hidden="true">·</span> جزء {toArabicDigits(surah.juz)}
                      </p>
                    </div>
                  </div>
                  {statusText && (
                    <span className="shrink-0 text-xs font-medium text-[#8E692D] dark:text-[#C89D54]">
                      {statusText}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 border-t border-[#F0EDE5] pt-3 dark:border-[#1E2B26]">
                  <button
                    type="button"
                    onClick={() => onOpenSurah(activeReciter, activeMoshaf, surah.id, 'read')}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-[#F7F5F0] px-2 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:bg-[#192420] dark:text-[#EEF2EF] dark:hover:bg-[#22322C] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#0F5C46] dark:text-[#2D9F7C]" />
                    <span>قراءة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenSurah(activeReciter, activeMoshaf, surah.id, 'hifz')}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-[#F7F5F0] px-2 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:bg-[#192420] dark:text-[#EEF2EF] dark:hover:bg-[#22322C] cursor-pointer"
                  >
                    <Repeat className="h-3.5 w-3.5 text-[#A67C37] dark:text-[#C89D54]" />
                    <span>حفظ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenSurah(activeReciter, activeMoshaf, surah.id, 'test')}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-[#0F5C46]/10 px-2 text-xs font-medium text-[#0F5C46] hover:bg-[#0F5C46] hover:text-white dark:bg-[#2D9F7C]/15 dark:text-[#6EE7B7] dark:hover:bg-[#2D9F7C] dark:hover:text-[#0B110F] cursor-pointer"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    <span>تسميع</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
