import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Loader2,
  Pause,
  Play,
  Radio,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SURAHS } from '../data/surahs';
import type { Moshaf, PlaybackMode, RadioStation, Reciter, SleepTimerMode, Surah } from '../types/quran';
import { formatDuration } from '../utils/formatters';

interface PersistentPlayerProps {
  currentReciter: Reciter;
  currentMoshaf: Moshaf;
  currentSurah: Surah;
  currentRadio: RadioStation;
  mode: PlaybackMode;
  isPlaying: boolean;
  isBuffering: boolean;
  errorMessage: string | null;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  sleepTimer: SleepTimerMode;
  sleepRemainingSec: number | null;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onPlaybackRateChange: (rate: number) => void;
  onSwitchMode: (mode: PlaybackMode) => void;
  onSetSleepMinutes: (minutes: number) => void;
  nextPreview: { nextSurahId: number; nextReciter: Reciter; nextMoshaf: Moshaf };
  onOpenReader: () => void;
  isCurrentSurahDownloaded: boolean;
  currentDownloadProgress?: number;
  onDownloadCurrentSurah: () => void;
}

export const PersistentPlayer: React.FC<PersistentPlayerProps> = ({
  currentReciter,
  currentMoshaf,
  currentSurah,
  currentRadio,
  mode,
  isPlaying,
  isBuffering,
  errorMessage,
  currentTime,
  duration,
  volume,
  playbackRate,
  sleepTimer,
  sleepRemainingSec,
  onTogglePlayPause,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onPlaybackRateChange,
  onSwitchMode,
  onSetSleepMinutes,
  nextPreview,
  onOpenReader,
  isCurrentSurahDownloaded,
  currentDownloadProgress,
  onDownloadCurrentSurah,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [artError, setArtError] = useState(false);

  const progressPct =
    mode === 'radio' || !duration ? 0 : Math.min(100, Math.max(0, (currentTime / duration) * 100));

  const titleText =
    mode === 'radio'
      ? currentRadio?.name || `إذاعة ${currentReciter.name}`
      : `سورة ${currentSurah.name}`;

  const subtitleText =
    mode === 'radio'
      ? 'بث مباشر ٢٤ ساعة'
      : `${currentReciter.name} · ${currentMoshaf.rewaya}`;

  const modeLabel =
    mode === 'radio'
      ? 'بث مباشر ٢٤ ساعة'
      : mode === 'rotation'
        ? 'تدوير القراء ٢٤ ساعة'
        : 'ختمة متواصلة ٢٤ ساعة';

  const nextSurahObj = SURAHS.find((s) => s.id === nextPreview.nextSurahId) || SURAHS[0];

  return (
    <>
      {/* Compact Sticky Bottom Mini Player (h-[72px] to stay well within 15% mobile sticky cap) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCD6C8] bg-[#FFFFFF]/95 backdrop-blur-md dark:border-[#212E29] dark:bg-[#111916]/95">
        {/* Hairline Progress Bar */}
        <div className="h-[2px] w-full bg-[#EAE5D8] dark:bg-[#1D2824]">
          <div
            className="h-full bg-[#0F5C46] transition-all duration-300 dark:bg-[#2D9F7C]"
            style={{ width: mode === 'radio' ? (isPlaying ? '100%' : '0%') : `${progressPct}%` }}
          />
        </div>

        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          {/* Track Info & Expand Trigger */}
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-3 text-right cursor-pointer"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E4DFD3] bg-[#0F5C46] dark:border-[#24322D]">
              {!artError ? (
                <img
                  src="/src/assets/images/mihrab_album_emblem_1795794139339.jpg"
                  alt="شعار مِحْرَاب"
                  referrerPolicy="no-referrer"
                  onError={() => setArtError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-quran text-lg font-bold text-[#D4AF6A]">
                  م
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-quran text-base font-bold text-[#17201C] sm:text-lg dark:text-[#EEF2EF]">
                  {titleText}
                </p>
                {isPlaying && (
                  <div className="flex h-3 shrink-0 items-end gap-0.5 text-[#0F5C46] dark:text-[#2D9F7C]" aria-hidden="true">
                    <span className="animate-eq-1 h-3 w-0.5 rounded-full bg-current" />
                    <span className="animate-eq-2 h-3 w-0.5 rounded-full bg-current" />
                    <span className="animate-eq-3 h-3 w-0.5 rounded-full bg-current" />
                  </div>
                )}
              </div>
              <p className="truncate text-xs text-[#5D6B64] dark:text-[#9AA8A0]">
                {errorMessage ? (
                  <span className="text-[#B91C1C] dark:text-[#FCA5A5]">{errorMessage}</span>
                ) : (
                  <>
                    {subtitleText} <span aria-hidden="true">·</span> {modeLabel}
                  </>
                )}
              </p>
            </div>
          </button>

          {/* Desktop Timestamp */}
          {mode !== 'radio' && duration > 0 && (
            <div className="hidden md:flex items-center gap-1.5 text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
              <span>{formatDuration(currentTime)}</span>
              <span>/</span>
              <span>{formatDuration(duration)}</span>
            </div>
          )}

          {/* Playback Controls (RTL: Next / Play / Prev / Reader) */}
          <div className="flex items-center gap-1 shrink-0">
            {mode !== 'radio' && (
              <button
                type="button"
                onClick={onOpenReader}
                aria-label="قراءة نص السورة"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#0F5C46] hover:bg-[#F7F5F0] dark:text-[#2D9F7C] dark:hover:bg-[#1B2723] cursor-pointer"
              >
                <BookOpen className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={onPrev}
              aria-label="السابق"
              className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#425049] hover:bg-[#F7F5F0] dark:text-[#C4CEC8] dark:hover:bg-[#1B2723] cursor-pointer"
            >
              <SkipForward className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5C46] text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] cursor-pointer"
            >
              {isBuffering ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="التالي"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#425049] hover:bg-[#F7F5F0] dark:text-[#C4CEC8] dark:hover:bg-[#1B2723] cursor-pointer"
            >
              <SkipBack className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="توسيع المشغل"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] dark:hover:bg-[#1B2723] cursor-pointer"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Full Player Sheet */}
      {expanded && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-y-auto rounded-t-3xl border border-[#E4DFD3] bg-[#F7F5F0] p-6 shadow-2xl sm:rounded-3xl dark:border-[#212E29] dark:bg-[#0E1613]">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-[#5D6B64] dark:text-[#9AA8A0]">
                {modeLabel}
              </p>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="تصغير المشغل"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#EAE5D8] dark:text-[#9AA8A0] dark:hover:bg-[#1A2622] cursor-pointer"
              >
                <ChevronDown className="h-6 w-6" />
              </button>
            </div>

            {/* Cover Artwork */}
            <div className="mx-auto mt-3 h-48 w-48 overflow-hidden rounded-2xl border border-[#E4DFD3] bg-[#0F5C46] shadow-md sm:h-56 sm:w-56 dark:border-[#212E29]">
              {!artError ? (
                <img
                  src="/src/assets/images/mihrab_album_emblem_1795794139339.jpg"
                  alt="شعار مِحْرَاب"
                  referrerPolicy="no-referrer"
                  onError={() => setArtError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-quran text-5xl font-bold text-[#D4AF6A]">
                  مِحْرَاب
                </div>
              )}
            </div>

            {/* Title & Artist */}
            <div className="mt-5 text-center">
              <h2 className="font-quran text-3xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                {titleText}
              </h2>
              <p className="mt-1 text-sm text-[#526059] dark:text-[#9AA8A0]">
                {subtitleText}
              </p>
              {errorMessage && (
                <p className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                  {errorMessage}
                </p>
              )}
            </div>

            {/* Playback Mode Switcher */}
            <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#EAE5D8] p-1 dark:bg-[#16221E]">
              {(
                [
                  { id: 'khatmah', label: 'ختمة ٢٤ ساعة', icon: Play },
                  { id: 'rotation', label: 'تدوير القراء', icon: Repeat },
                  { id: 'radio', label: 'بث مباشر', icon: Radio },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSwitchMode(m.id)}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#22322C] dark:text-[#2D9F7C]'
                        : 'text-[#526059] hover:text-[#17201C] dark:text-[#9AA8A0] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {mode !== 'radio' && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    onOpenReader();
                  }}
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#D8D2C5] bg-white px-3 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#0F5C46] dark:text-[#2D9F7C]" />
                  <span>قراءة نص السورة</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadCurrentSurah}
                  disabled={isCurrentSurahDownloaded || currentDownloadProgress !== undefined}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                    isCurrentSurahDownloaded
                      ? 'border-[#0F5C46]/30 bg-[#0F5C46]/10 text-[#0F5C46] dark:border-[#2D9F7C]/30 dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]'
                      : 'border-[#D8D2C5] bg-white text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF]'
                  }`}
                >
                  {currentDownloadProgress !== undefined ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="tabular-nums">جاري التنزيل {currentDownloadProgress}%</span>
                    </>
                  ) : isCurrentSurahDownloaded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>محفوظة بدون إنترنت</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>تنزيل بدون إنترنت</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Seek Scrubber */}
            {mode !== 'radio' ? (
              <div className="mt-6">
                <input
                  type="range"
                  dir="ltr"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  aria-label="شريط التقدم"
                  className="quran-slider w-full"
                  style={{
                    background: `linear-gradient(to right, #0F5C46 ${progressPct}%, rgba(15, 92, 70, 0.18) ${progressPct}%)`,
                  }}
                />
                <div className="mt-1.5 flex items-center justify-between text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[#E4DFD3] bg-white px-4 py-3 text-center text-xs text-[#526059] dark:border-[#212E29] dark:bg-[#131C19] dark:text-[#9AA8A0]">
                بث إذاعي حي متواصل ٢٤ ساعة — يتم إعادة الاتصال تلقائياً عند انقطاع الشبكة
              </div>
            )}

            {/* Main Transport Buttons */}
            <div className="mt-5 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={onPrev}
                aria-label="السورة أو الإذاعة السابقة"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFD9CB] bg-white text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
              >
                <SkipForward className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F5C46] text-white shadow-lg transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
              >
                {isBuffering ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-7 w-7 fill-current" />
                ) : (
                  <Play className="h-7 w-7 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label="السورة أو الإذاعة التالية"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFD9CB] bg-white text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
              >
                <SkipBack className="h-5 w-5" />
              </button>
            </div>

            {/* Volume + Speed + Sleep Timer Controls */}
            <div className="mt-6 space-y-4 rounded-2xl border border-[#E4DFD3] bg-white p-4 dark:border-[#212E29] dark:bg-[#131C19]">
              {/* Volume */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onVolumeChange(volume > 0 ? 0 : 0.9)}
                  aria-label={volume === 0 ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#526059] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] cursor-pointer"
                >
                  {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  dir="ltr"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  aria-label="مستوى الصوت"
                  className="quran-slider flex-1"
                  style={{
                    background: `linear-gradient(to right, #0F5C46 ${volume * 100}%, rgba(15, 92, 70, 0.18) ${volume * 100}%)`,
                  }}
                />
                <span className="w-9 text-left text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              {/* Speed & Sleep Timer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EDE5] pt-3 dark:border-[#1E2B26]">
                {mode !== 'radio' && (
                  <div className="flex items-center gap-1">
                    {[0.75, 1, 1.25, 1.5].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => onPlaybackRateChange(r)}
                        className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium tabular-nums cursor-pointer ${
                          playbackRate === r
                            ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                            : 'bg-[#F7F5F0] text-[#526059] dark:bg-[#192420] dark:text-[#9AA8A0]'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#A67C37]" aria-hidden="true" />
                  <select
                    aria-label="مؤقت النوم"
                    value={
                      sleepTimer.type === 'minutes'
                        ? String(sleepTimer.minutes)
                        : '0'
                    }
                    onChange={(e) => onSetSleepMinutes(Number(e.target.value))}
                    className="min-h-[36px] rounded-lg border border-[#D8D2C5] bg-[#F7F5F0] px-2.5 text-xs text-[#17201C] dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                  >
                    <option value="0">تشغيل مستمر ٢٤ ساعة</option>
                    <option value="15">إيقاف بعد ١٥ دقيقة</option>
                    <option value="30">إيقاف بعد ٣٠ دقيقة</option>
                    <option value="60">إيقاف بعد ٦٠ دقيقة</option>
                    <option value="90">إيقاف بعد ٩٠ دقيقة</option>
                  </select>
                  {sleepRemainingSec !== null && (
                    <span className="text-xs font-semibold text-[#0F5C46] tabular-nums dark:text-[#2D9F7C]">
                      {formatDuration(sleepRemainingSec)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Next Auto-Play Preview */}
            {mode !== 'radio' && (
              <div className="mt-4 rounded-xl border border-[#E4DFD3] bg-white/70 px-4 py-3 text-xs text-[#526059] dark:border-[#212E29] dark:bg-[#131C19]/70 dark:text-[#9AA8A0]">
                التالي تلقائياً في البث المتواصل:{' '}
                <strong className="font-semibold text-[#17201C] dark:text-[#EEF2EF]">
                  سورة {nextSurahObj.name} — {nextPreview.nextReciter.name}
                </strong>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
