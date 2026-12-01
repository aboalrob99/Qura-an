import React, { useMemo, useState } from 'react';
import { Play, Radio, Search } from 'lucide-react';
import type { PlaybackMode, RadioStation } from '../types/quran';

interface LiveRadioStationsProps {
  radios: RadioStation[];
  currentRadioId?: number;
  currentMode: PlaybackMode;
  isPlaying: boolean;
  onPlayRadio: (station: RadioStation) => void;
}

export const LiveRadioStations: React.FC<LiveRadioStationsProps> = ({
  radios,
  currentRadioId,
  currentMode,
  isPlaying,
  onPlayRadio,
}) => {
  const [query, setQuery] = useState('');
  const [imgError, setImgError] = useState(false);

  const { reciterRadios, generalRadios } = useMemo(() => {
    const q = query.trim();
    const filtered = q ? radios.filter((r) => r.name.includes(q)) : radios;
    return {
      reciterRadios: filtered.filter((r) => r.isReciterRadio !== false),
      generalRadios: filtered.filter((r) => r.isReciterRadio === false),
    };
  }, [radios, query]);

  const renderStationButton = (station: RadioStation) => {
    const isActive = currentMode === 'radio' && currentRadioId === station.id;

    return (
      <button
        key={`${station.id}-${station.url}`}
        type="button"
        onClick={() => onPlayRadio(station)}
        className={`flex min-h-[72px] items-center justify-between gap-4 rounded-2xl border p-4 text-right transition-colors cursor-pointer ${
          isActive
            ? 'border-[#0F5C46] bg-[#0F5C46]/5 dark:border-[#2D9F7C] dark:bg-[#2D9F7C]/10'
            : 'border-[#E4DFD3] bg-[#FFFFFF] hover:border-[#C8C0AE] dark:border-[#212E29] dark:bg-[#131C19] dark:hover:border-[#31453D]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
            {station.name}
          </p>
          <p className="mt-0.5 text-xs text-[#5D6B64] dark:text-[#9AA8A0]">
            {isActive && isPlaying ? 'قيد البث الآن' : 'بث مباشر ٢٤ ساعة'}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            isActive
              ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
              : 'bg-[#F7F5F0] text-[#0F5C46] dark:bg-[#1B2723] dark:text-[#2D9F7C]'
          }`}
        >
          {isActive && isPlaying ? (
            <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
              <span className="animate-eq-1 h-4 w-1 rounded-full bg-current" />
              <span className="animate-eq-2 h-4 w-1 rounded-full bg-current" />
              <span className="animate-eq-3 h-4 w-1 rounded-full bg-current" />
            </div>
          ) : (
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          )}
        </div>
      </button>
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 md:grid-cols-12 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-col justify-center md:col-span-8">
          <p className="text-xs font-medium text-[#A67C37] dark:text-[#C89D54]">
            بث إذاعي متواصل <span aria-hidden="true">·</span> ٢٤ ساعة دون انقطاع
          </p>
          <h2 className="font-quran mt-2 text-2xl font-bold text-[#17201C] sm:text-3xl dark:text-[#EEF2EF]">
            إذاعات القرآن الكريم والأذكار المباشرة
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
            إذاعات القراء مرتبة أبجدياً من الألف إلى الياء، تليها إذاعة مكة المكرمة وأذكار الصباح والمساء والإذاعات القرآنية المتنوعة على مدار ٢٤ ساعة.
          </p>
          <div className="relative mt-5 max-w-md">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7972]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن إذاعة قارئ أو مكة المكرمة أو الأذكار..."
              className="min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] pr-10 pl-4 text-sm text-[#17201C] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
            />
          </div>
        </div>

        <div className="relative min-h-[160px] overflow-hidden rounded-xl border border-[#E4DFD3] md:col-span-4 dark:border-[#212E29]">
          {!imgError ? (
            <img
              src="/src/assets/images/radio_studio_artwork_1795794139637.jpg"
              alt="مصحف على حامل خشبي تقليدي في إضاءة هادئة"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#0F5C46] p-6 text-white">
              <Radio className="h-10 w-10 text-[#D4AF6A]" />
            </div>
          )}
        </div>
      </div>

      {reciterRadios.length === 0 && generalRadios.length === 0 ? (
        <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-10 text-center dark:border-[#212E29] dark:bg-[#131C19]">
          <p className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
            لا توجد إذاعة مطابقة لبحثك
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 min-h-[44px] rounded-xl bg-[#0F5C46] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
          >
            عرض جميع الإذاعات
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Section 1: Alphabetically Sorted Reciter Radios */}
          {reciterRadios.length > 0 && (
            <div>
              <div className="mb-4 flex items-baseline justify-between border-b border-[#E4DFD3] pb-2.5 dark:border-[#212E29]">
                <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                  إذاعات القراء (مرتبة أبجدياً)
                </h3>
                <span className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                  {reciterRadios.length} إذاعة
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {reciterRadios.map(renderStationButton)}
              </div>
            </div>
          )}

          {/* Section 2: Makkah, Adhkar & General Stations Below */}
          {generalRadios.length > 0 && (
            <div>
              <div className="mb-4 flex items-baseline justify-between border-b border-[#E4DFD3] pb-2.5 dark:border-[#212E29]">
                <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                  مكة المكرمة والأذكار والإذاعات العامة
                </h3>
                <span className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                  {generalRadios.length} إذاعة
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {generalRadios.map(renderStationButton)}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
