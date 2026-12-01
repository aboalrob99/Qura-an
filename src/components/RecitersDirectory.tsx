import React, { useMemo, useState } from 'react';
import { BookOpen, Bookmark, BookmarkCheck, Check, Download, ListMusic, Loader2, Play, Radio, Search, X } from 'lucide-react';
import { SURAHS } from '../data/surahs';
import { makeDownloadKey } from '../hooks/useOfflineSurahs';
import type { Moshaf, PlaybackMode, RadioStation, Reciter } from '../types/quran';

interface RecitersDirectoryProps {
  reciters: Reciter[];
  isLoadingCatalog: boolean;
  collectionIds: number[];
  onToggleCollection: (reciterId: number) => void;
  currentReciterId: number;
  currentSurahId: number;
  currentMode: PlaybackMode;
  isPlaying: boolean;
  onPlaySurah: (reciter: Reciter, moshaf: Moshaf, surahId: number, mode?: PlaybackMode) => void;
  onPlayReciterRadio: (station: RadioStation, reciter: Reciter) => void;
  isDownloaded: (moshafId: number, surahId: number) => boolean;
  downloadingKeys: Record<string, number>;
  onDownloadSurah: (reciter: Reciter, moshaf: Moshaf, surahId: number) => void;
  onOpenReader: (reciter: Reciter, moshaf: Moshaf, surahId: number) => void;
}

type ReciterFilter = 'featured' | 'all' | 'mojawwad' | 'warsh_qaloon' | 'radio';

export const RecitersDirectory: React.FC<RecitersDirectoryProps> = ({
  reciters,
  isLoadingCatalog,
  collectionIds,
  onToggleCollection,
  currentReciterId,
  currentSurahId,
  currentMode,
  isPlaying,
  onPlaySurah,
  onPlayReciterRadio,
  isDownloaded,
  downloadingKeys,
  onDownloadSurah,
  onOpenReader,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ReciterFilter>('featured');
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null);
  const [selectedMoshafIndex, setSelectedMoshafIndex] = useState(0);
  const [surahSearch, setSurahSearch] = useState('');
  const [surahTypeFilter, setSurahTypeFilter] = useState<'all' | 'مكية' | 'مدنية'>('all');

  const filteredReciters = useMemo(() => {
    const q = searchQuery.trim();
    return reciters.filter((r) => {
      if (q) {
        const matchName = r.name.includes(q);
        const matchRewaya = r.moshaf.some((m) => m.name.includes(q));
        if (!matchName && !matchRewaya) return false;
      }

      if (filter === 'featured' && !q) {
        return Boolean(r.isFeatured || r.isCustom);
      }
      if (filter === 'mojawwad') {
        return r.moshaf.some((m) => m.name.includes('مجود') || m.name.includes('المجود'));
      }
      if (filter === 'warsh_qaloon') {
        return r.moshaf.some((m) => m.name.includes('ورش') || m.name.includes('قالون'));
      }
      if (filter === 'radio') {
        return Boolean(r.radioUrl);
      }
      return true;
    });
  }, [reciters, searchQuery, filter]);

  const activeDrawerMoshaf = useMemo(() => {
    if (!selectedReciter) return null;
    return selectedReciter.moshaf[selectedMoshafIndex] || selectedReciter.moshaf[0];
  }, [selectedReciter, selectedMoshafIndex]);

  const filteredSurahs = useMemo(() => {
    if (!activeDrawerMoshaf) return [];
    const allowedSet = new Set(activeDrawerMoshaf.surahList);
    const q = surahSearch.trim();
    return SURAHS.filter((s) => {
      if (allowedSet.size > 0 && !allowedSet.has(s.id)) return false;
      if (surahTypeFilter !== 'all' && s.type !== surahTypeFilter) return false;
      if (q) {
        return s.name.includes(q) || String(s.id) === q;
      }
      return true;
    });
  }, [activeDrawerMoshaf, surahSearch, surahTypeFilter]);

  const openReciterDrawer = (reciter: Reciter) => {
    setSelectedReciter(reciter);
    setSelectedMoshafIndex(0);
    setSurahSearch('');
    setSurahTypeFilter('all');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      {/* Toolbar: Search + Interactive Filter Buttons */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E4DFD3] pb-5 dark:border-[#212E29] lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7972]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن اسم القارئ أو الرواية..."
            className="min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-[#FFFFFF] pr-10 pl-4 text-sm text-[#17201C] placeholder-[#7B8881] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] dark:placeholder-[#718078] dark:focus:border-[#2D9F7C]"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#EFECE4] p-1 dark:bg-[#131C19]">
          {(
            [
              { id: 'featured', label: 'كبار القراء' },
              { id: 'all', label: `كل القراء (${reciters.length})` },
              { id: 'mojawwad', label: 'المصحف المجود' },
              { id: 'warsh_qaloon', label: 'ورش وقالون' },
              { id: 'radio', label: 'لديهم بث ٢٤ ساعة' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#0F5C46] shadow-sm dark:bg-[#1E2C27] dark:text-[#2D9F7C]'
                    : 'text-[#526059] hover:text-[#17201C] dark:text-[#9AA8A0] dark:hover:text-[#EEF2EF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading notice when expanding API catalog */}
      {isLoadingCatalog && reciters.length <= 20 && (
        <p className="mb-4 text-xs text-[#6B7972] dark:text-[#8E9C94]">
          جاري تحديث القائمة الشاملة لأكثر من ٢٠٠ قارئ من المكتبة القرآنية...
        </p>
      )}

      {/* Reciters Grid */}
      {filteredReciters.length === 0 ? (
        <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-10 text-center dark:border-[#212E29] dark:bg-[#131C19]">
          <p className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
            لم يتم العثور على قارئ مطابق لبحثك
          </p>
          <p className="mt-2 text-sm text-[#5D6B64] dark:text-[#9AA8A0]">
            جرب البحث باسم آخر أو استعرض كل القراء في القائمة.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl bg-[#0F5C46] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
          >
            عرض جميع القراء
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredReciters.map((reciter) => {
            const primaryMoshaf = reciter.moshaf[0];
            const isInCollection = collectionIds.includes(reciter.id);
            const isCurrentlyPlayingReciter = currentReciterId === reciter.id && isPlaying;

            return (
              <article
                key={reciter.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  isCurrentlyPlayingReciter
                    ? 'border-[#0F5C46] bg-[#FFFFFF] dark:border-[#2D9F7C] dark:bg-[#16221E]'
                    : 'border-[#E4DFD3] bg-[#FFFFFF] hover:border-[#C8C0AE] dark:border-[#212E29] dark:bg-[#131C19] dark:hover:border-[#31453D]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openReciterDrawer(reciter)}
                      className="text-right group cursor-pointer"
                    >
                      <h2 className="font-quran text-xl font-bold text-[#17201C] group-hover:text-[#0F5C46] dark:text-[#EEF2EF] dark:group-hover:text-[#2D9F7C]">
                        {reciter.name}
                      </h2>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleCollection(reciter.id)}
                      aria-label={isInCollection ? `إزالة ${reciter.name} من مجموعتي` : `إضافة ${reciter.name} إلى مجموعتي`}
                      className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors shrink-0 cursor-pointer ${
                        isInCollection
                          ? 'bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]'
                          : 'text-[#6B7972] hover:bg-[#F7F5F0] hover:text-[#17201C] dark:text-[#8E9C94] dark:hover:bg-[#1C2824] dark:hover:text-[#EEF2EF]'
                      }`}
                    >
                      {isInCollection ? (
                        <BookmarkCheck className="h-5 w-5" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {/* Clean unboxed metadata with typographic separator */}
                  <p className="mt-1 text-xs leading-relaxed text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                    {primaryMoshaf?.rewaya || 'حفص عن عاصم'}
                    <span aria-hidden="true"> · </span>
                    {primaryMoshaf?.surahTotal || 114} سورة
                    {reciter.moshaf.length > 1 && (
                      <>
                        <span aria-hidden="true"> · </span>
                        {reciter.moshaf.length} مصاحف
                      </>
                    )}
                    {reciter.radioUrl && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#0F5C46] dark:text-[#2D9F7C]">بث ٢٤ ساعة</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Action Row */}
                <div className="mt-5 flex items-center gap-2 border-t border-[#F0EDE5] pt-4 dark:border-[#1E2B26]">
                  <button
                    type="button"
                    onClick={() =>
                      onPlaySurah(
                        reciter,
                        primaryMoshaf,
                        primaryMoshaf.surahList[0] || 1,
                        'khatmah'
                      )
                    }
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F5C46] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{isCurrentlyPlayingReciter && currentMode !== 'radio' ? 'جاري التلاوة' : 'تشغيل متواصل'}</span>
                  </button>

                  {reciter.radioUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onPlayReciterRadio(
                          {
                            id: reciter.id,
                            name: `إذاعة ${reciter.name} — ٢٤ ساعة`,
                            url: reciter.radioUrl!,
                          },
                          reciter
                        )
                      }
                      aria-label={`تشغيل البث المباشر ٢٤ ساعة للشيخ ${reciter.name}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3 py-2 text-xs font-medium text-[#17201C] transition-colors hover:bg-[#EFECE4] dark:border-[#273630] dark:bg-[#192420] dark:text-[#EEF2EF] dark:hover:bg-[#21302A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Radio className="h-3.5 w-3.5 text-[#A67C37] dark:text-[#C89D54]" aria-hidden="true" />
                      <span>إذاعة</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openReciterDrawer(reciter)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-[#D8D2C5] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#425049] transition-colors hover:bg-[#F7F5F0] dark:border-[#273630] dark:bg-[#131C19] dark:text-[#C4CEC8] dark:hover:bg-[#1C2824] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>السور</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Surah Selection Modal / Drawer */}
      {selectedReciter && activeDrawerMoshaf && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#E4DFD3] bg-[#FFFFFF] shadow-2xl sm:rounded-2xl dark:border-[#212E29] dark:bg-[#131C19]">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DFD3] p-5 dark:border-[#212E29]">
              <div>
                <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                  {selectedReciter.name}
                </h3>
                <p className="mt-1 text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                  {activeDrawerMoshaf.name} <span aria-hidden="true">·</span> {activeDrawerMoshaf.surahTotal} سورة متاحة للتلاوة المتواصلة
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReciter(null)}
                aria-label="إغلاق نافذة السور"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] dark:hover:bg-[#1C2824] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mushaf / Riwayah Switcher + Radio Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EDE5] bg-[#F7F5F0] px-5 py-3 dark:border-[#1E2B26] dark:bg-[#0E1613]">
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedReciter.moshaf.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMoshafIndex(idx)}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      idx === selectedMoshafIndex
                        ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                        : 'bg-white text-[#526059] hover:text-[#17201C] dark:bg-[#182420] dark:text-[#9AA8A0] dark:hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              {selectedReciter.radioUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayReciterRadio(
                      {
                        id: selectedReciter.id,
                        name: `إذاعة ${selectedReciter.name} — ٢٤ ساعة`,
                        url: selectedReciter.radioUrl!,
                      },
                      selectedReciter
                    );
                    setSelectedReciter(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#A67C37] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#8E692D] dark:bg-[#C89D54] dark:text-[#0B110F] whitespace-nowrap cursor-pointer"
                >
                  <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بث الإذاعة المباشر ٢٤ ساعة</span>
                </button>
              )}
            </div>

            {/* Surah Search & Makki/Madani Filter */}
            <div className="flex flex-col gap-3 border-b border-[#F0EDE5] px-5 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E2B26]">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7972]" />
                <input
                  type="search"
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها (مثال: الكهف، ١٨)..."
                  className="min-h-[40px] w-full rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] pr-9 pl-3 text-xs text-[#17201C] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                />
              </div>

              <div className="flex items-center gap-1 rounded-xl bg-[#EFECE4] p-1 dark:bg-[#0B110F]">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'مكية', label: 'مكية' },
                    { id: 'مدنية', label: 'مدنية' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSurahTypeFilter(t.id)}
                    className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      surahTypeFilter === t.id
                        ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#1E2C27] dark:text-[#2D9F7C]'
                        : 'text-[#526059] dark:text-[#9AA8A0]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Surah List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {filteredSurahs.map((surah) => {
                  const isActiveTrack =
                    currentReciterId === selectedReciter.id &&
                    currentSurahId === surah.id &&
                    currentMode !== 'radio';
                  const dlKey = makeDownloadKey(activeDrawerMoshaf.id, surah.id);
                  const dlProgress = downloadingKeys[dlKey];
                  const savedOffline = isDownloaded(activeDrawerMoshaf.id, surah.id);

                  return (
                    <div
                      key={surah.id}
                      className={`flex min-h-[60px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 transition-colors ${
                        isActiveTrack
                          ? 'border-[#0F5C46] bg-[#0F5C46]/5 dark:border-[#2D9F7C] dark:bg-[#2D9F7C]/10'
                          : 'border-[#EAE6DC] bg-[#FFFFFF] hover:bg-[#F7F5F0] dark:border-[#212E29] dark:bg-[#131C19] dark:hover:bg-[#1B2622]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onPlaySurah(selectedReciter, activeDrawerMoshaf, surah.id, 'khatmah');
                          setSelectedReciter(null);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-right cursor-pointer"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFECE4] text-xs font-semibold text-[#17201C] tabular-nums dark:bg-[#1E2B26] dark:text-[#EEF2EF]">
                          {surah.id}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
                            سورة {surah.name}
                          </p>
                          <p className="text-[11px] text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                            {surah.type} <span aria-hidden="true">·</span> {surah.ayahs} آية
                            {savedOffline && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[#0F5C46] dark:text-[#2D9F7C]">محفوظة</span>
                              </>
                            )}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenReader(selectedReciter, activeDrawerMoshaf, surah.id)}
                          aria-label={`قراءة نص سورة ${surah.name}`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#526059] hover:bg-[#EFECE4] hover:text-[#0F5C46] dark:text-[#9AA8A0] dark:hover:bg-[#1F2D28] dark:hover:text-[#2D9F7C] cursor-pointer"
                        >
                          <BookOpen className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDownloadSurah(selectedReciter, activeDrawerMoshaf, surah.id)}
                          disabled={savedOffline || dlProgress !== undefined}
                          aria-label={savedOffline ? `سورة ${surah.name} محفوظة` : `تنزيل سورة ${surah.name} بدون إنترنت`}
                          className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors cursor-pointer ${
                            savedOffline
                              ? 'text-[#0F5C46] dark:text-[#2D9F7C]'
                              : 'text-[#526059] hover:bg-[#EFECE4] hover:text-[#0F5C46] dark:text-[#9AA8A0] dark:hover:bg-[#1F2D28]'
                          }`}
                        >
                          {dlProgress !== undefined ? (
                            <span className="flex items-center gap-0.5 text-[10px] font-semibold tabular-nums">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            </span>
                          ) : savedOffline ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
