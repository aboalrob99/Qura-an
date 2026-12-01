import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Eye,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { fetchSurahText, toArabicDigits, type SurahTextData } from '../data/quranText';
import { SURAHS } from '../data/surahs';
import type { HifzStatus } from '../hooks/useHifzProgress';
import { useRecitationVerifier } from '../hooks/useRecitationVerifier';
import { useSyncedSurahAudio } from '../hooks/useSyncedSurahAudio';
import type { Moshaf, Reciter } from '../types/quran';
import { tokenizeAyahText, type AyahWordToken } from '../utils/arabicSpeechMatch';

type ReaderTab = 'read' | 'hifz' | 'test';

interface SurahReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  surahId: number;
  currentReciter: Reciter;
  currentMoshaf: Moshaf;
  onPauseMainAudio: () => void;
  isDownloaded: boolean;
  downloadProgress?: number;
  onDownloadSurah: () => void;
  hifzStatus: HifzStatus;
  savedLastAyah: number;
  onSetHifzStatus: (status: HifzStatus) => void;
  onUpdateLastAyah: (ayahNumber: number) => void;
  initialTab?: ReaderTab;
}

export const SurahReaderModal: React.FC<SurahReaderModalProps> = ({
  isOpen,
  onClose,
  surahId,
  currentReciter,
  currentMoshaf,
  onPauseMainAudio,
  isDownloaded,
  downloadProgress,
  onDownloadSurah,
  hifzStatus,
  savedLastAyah,
  onSetHifzStatus,
  onUpdateLastAyah,
  initialTab = 'read',
}) => {
  const [readerTab, setReaderTab] = useState<ReaderTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setReaderTab(initialTab);
    }
  }, [isOpen, initialTab]);
  const [textData, setTextData] = useState<SurahTextData | null>(null);
  const [loadingText, setLoadingText] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);
  const [fontSizeLevel, setFontSizeLevel] = useState<1 | 2 | 3>(2);
  const [wordSyncEnabled, setWordSyncEnabled] = useState(false);
  const [showFirstWordHint, setShowFirstWordHint] = useState(false);

  const ayahRefs = useRef<Record<number, HTMLSpanElement | null>>({});

  const surahMeta = SURAHS.find((s) => s.id === surahId) || SURAHS[0];

  const synced = useSyncedSurahAudio({
    isOpen,
    surahId,
    reciterId: currentReciter.id,
    moshafId: currentMoshaf.id,
    reciterName: currentReciter.name,
    totalAyahs: surahMeta.ayahs,
    onBeforePlay: onPauseMainAudio,
    onAyahChange: (ayahNum) => onUpdateLastAyah(ayahNum),
  });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoadingText(true);
    setTextError(null);
    void fetchSurahText(surahId)
      .then((data) => {
        if (!active) return;
        setTextData(data);
        setLoadingText(false);
      })
      .catch(() => {
        if (!active) return;
        setTextError('تعذر تحميل نص السورة — تأكد من الاتصال بالإنترنت عند الفتح لأول مرة.');
        setLoadingText(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, surahId]);

  // Auto-scroll active ayah smoothly during synced playback
  useEffect(() => {
    if (!isOpen || !synced.isPlaying) return;
    const el = ayahRefs.current[synced.activeAyah];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isOpen, synced.activeAyah, synced.isPlaying]);

  const showBismillah = surahId !== 1 && surahId !== 9;

  // Clean Ayahs text & build tokens for Word Sync + Voice Recitation Test
  const preparedAyahs = useMemo(() => {
    if (!textData) return [];
    let runningGlobalIdx = 0;

    return textData.ayahs.map((ayah) => {
      const cleanText =
        showBismillah && ayah.numberInSurah === 1
          ? ayah.text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '')
          : ayah.text;

      const inActiveRange =
        ayah.numberInSurah >= synced.rangeStart && ayah.numberInSurah <= synced.rangeEnd;

      const tokens = tokenizeAyahText(
        cleanText,
        ayah.numberInSurah,
        inActiveRange ? runningGlobalIdx : 0
      );

      if (inActiveRange) {
        runningGlobalIdx += tokens.length;
      }

      return {
        ...ayah,
        cleanText,
        inActiveRange,
        tokens,
      };
    });
  }, [textData, showBismillah, synced.rangeStart, synced.rangeEnd]);

  const testTokens = useMemo<AyahWordToken[]>(() => {
    return preparedAyahs
      .filter((a) => a.inActiveRange)
      .flatMap((a) => a.tokens);
  }, [preparedAyahs]);

  const verifier = useRecitationVerifier({ tokens: testTokens });

  // Stop microphone cleanly when leaving test tab or closing modal
  useEffect(() => {
    if (!isOpen || readerTab !== 'test') {
      verifier.stopListening();
    }
  }, [isOpen, readerTab]);

  if (!isOpen) return null;

  const fontSizeClass =
    fontSizeLevel === 1
      ? 'text-xl sm:text-2xl leading-[2.3]'
      : fontSizeLevel === 2
        ? 'text-2xl sm:text-[1.75rem] leading-[2.45]'
        : 'text-[1.75rem] sm:text-[2.1rem] leading-[2.6]';

  const currentTestAyah =
    testTokens[verifier.revealedCount]?.ayahNumber || synced.rangeStart;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#E4DFD3] bg-[#FBF9F4] shadow-2xl sm:rounded-3xl dark:border-[#212E29] dark:bg-[#0D1512]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD3] bg-white px-4 py-3.5 sm:px-5 dark:border-[#212E29] dark:bg-[#131C19]">
          <div className="min-w-0">
            <h2 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
              سورة {surahMeta.name}
            </h2>
            <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
              {surahMeta.type} <span aria-hidden="true">·</span> {surahMeta.ayahs} آية
              {savedLastAyah > 1 && (
                <>
                  <span aria-hidden="true"> · </span>
                  آخر موضع: آية {savedLastAyah}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {/* Hifz Status Tag */}
            <select
              aria-label="حالة الحفظ والمراجعة"
              value={hifzStatus}
              onChange={(e) => onSetHifzStatus(e.target.value as HifzStatus)}
              className="min-h-[38px] rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-2.5 text-xs font-medium text-[#17201C] dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
            >
              <option value="none">بدون تصنيف حفظ</option>
              <option value="learning">جاري حفظها</option>
              <option value="reviewing">للمراجعة</option>
              <option value="mastered">مثبّتة</option>
            </select>

            <button
              type="button"
              onClick={() => setFontSizeLevel((l) => (l > 1 ? ((l - 1) as 1 | 2 | 3) : l))}
              disabled={fontSizeLevel === 1}
              aria-label="تصغير الخط"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#E4DFD3] text-[#425049] hover:bg-[#F7F5F0] disabled:opacity-40 dark:border-[#24322D] dark:text-[#C4CEC8] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFontSizeLevel((l) => (l < 3 ? ((l + 1) as 1 | 2 | 3) : l))}
              disabled={fontSizeLevel === 3}
              aria-label="تكبير الخط"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#E4DFD3] text-[#425049] hover:bg-[#F7F5F0] disabled:opacity-40 dark:border-[#24322D] dark:text-[#C4CEC8] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onDownloadSurah}
              disabled={isDownloaded || downloadProgress !== undefined}
              aria-label={isDownloaded ? 'السورة محفوظة بدون إنترنت' : 'تنزيل السورة للاستماع بدون إنترنت'}
              className={`hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isDownloaded
                  ? 'bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]'
                  : 'border border-[#D8D2C5] bg-[#F7F5F0] text-[#17201C] hover:bg-[#EFECE4] dark:border-[#26342E] dark:bg-[#192420] dark:text-[#EEF2EF]'
              }`}
            >
              {downloadProgress !== undefined ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="tabular-nums">{downloadProgress}%</span>
                </>
              ) : isDownloaded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>محفوظة</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>تنزيل صوت</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                verifier.stopListening();
                synced.stop();
                onClose();
              }}
              aria-label="إغلاق المصحف"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] dark:hover:bg-[#1C2824] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 3 Mode Tabs: Synced Reading | Hifz Repeat | Voice Recitation Test */}
        <div className="border-b border-[#E4DFD3] bg-[#F7F5F0] px-4 py-2.5 sm:px-5 dark:border-[#212E29] dark:bg-[#101815]">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#EAE5D8] p-1 dark:bg-[#17231F]">
            {(
              [
                { id: 'read', label: 'القراءة المتزامنة', icon: BookOpen },
                { id: 'hifz', label: 'الحفظ والتكرار', icon: Repeat },
                { id: 'test', label: 'التسميع الصوتي', icon: Mic },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = readerTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReaderTab(tab.id)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#22322C] dark:text-[#2D9F7C]'
                      : 'text-[#526059] hover:text-[#17201C] dark:text-[#9AA8A0] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mode-Specific Controls Toolbar */}
          {readerTab === 'read' && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {synced.supportsWordSync && (
                  <button
                    type="button"
                    onClick={() => setWordSyncEnabled((v) => !v)}
                    className={`min-h-[36px] rounded-xl px-3 font-medium transition-colors cursor-pointer ${
                      wordSyncEnabled
                        ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                        : 'border border-[#D8D2C5] bg-white text-[#425049] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#C4CEC8]'
                    }`}
                  >
                    {wordSyncEnabled ? 'تتبع كلمة بكلمة: مفعّل' : 'تفعيل تتبع كلمة بكلمة'}
                  </button>
                )}
                {savedLastAyah > 1 && savedLastAyah <= surahMeta.ayahs && (
                  <button
                    type="button"
                    onClick={() => synced.playFromAyah(savedLastAyah)}
                    className="min-h-[36px] rounded-xl border border-[#A67C37]/40 bg-[#A67C37]/10 px-3 font-medium text-[#8E692D] transition-colors hover:bg-[#A67C37]/20 dark:text-[#C89D54] cursor-pointer"
                  >
                    متابعة من آية {toArabicDigits(savedLastAyah)}
                  </button>
                )}
                <span className="text-[#5D6B64] dark:text-[#9AA8A0]">
                  اضغط على أي آية للبدء منها مباشرة
                </span>
              </div>

              {synced.isUsingFallback && (
                <span className="text-[11px] text-[#A67C37] dark:text-[#C89D54]">
                  القراءة المتزامنة بصوت: {synced.activeConfig.label}
                </span>
              )}
            </div>
          )}

          {readerTab === 'hifz' && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-[#5D6B64] dark:text-[#9AA8A0]">من آية</span>
                <input
                  type="number"
                  min={1}
                  max={synced.rangeEnd}
                  value={synced.rangeStart}
                  onChange={(e) =>
                    synced.setRangeStart(
                      Math.max(1, Math.min(Number(e.target.value) || 1, synced.rangeEnd))
                    )
                  }
                  className="min-h-[36px] w-16 rounded-lg border border-[#D8D2C5] bg-white px-2 text-center tabular-nums dark:border-[#24322D] dark:bg-[#131C19]"
                />
                <span className="text-[#5D6B64] dark:text-[#9AA8A0]">إلى</span>
                <input
                  type="number"
                  min={synced.rangeStart}
                  max={surahMeta.ayahs}
                  value={synced.rangeEnd}
                  onChange={(e) =>
                    synced.setRangeEnd(
                      Math.max(synced.rangeStart, Math.min(Number(e.target.value) || surahMeta.ayahs, surahMeta.ayahs))
                    )
                  }
                  className="min-h-[36px] w-16 rounded-lg border border-[#D8D2C5] bg-white px-2 text-center tabular-nums dark:border-[#24322D] dark:bg-[#131C19]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[#5D6B64] dark:text-[#9AA8A0]">تكرار الآية:</span>
                <select
                  aria-label="عدد مرات تكرار الآية"
                  value={synced.ayahRepeatTarget}
                  onChange={(e) => synced.setAyahRepeatTarget(Number(e.target.value))}
                  className="min-h-[36px] rounded-lg border border-[#D8D2C5] bg-white px-2 tabular-nums dark:border-[#24322D] dark:bg-[#131C19]"
                >
                  <option value={1}>١ (بدون)</option>
                  <option value={3}>٣ مرات</option>
                  <option value={5}>٥ مرات</option>
                  <option value={7}>٧ مرات</option>
                  <option value={10}>١٠ مرات</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[#5D6B64] dark:text-[#9AA8A0]">وقفة الترديد:</span>
                <select
                  aria-label="فترة صمت للترديد"
                  value={synced.pauseSeconds}
                  onChange={(e) => synced.setPauseSeconds(Number(e.target.value))}
                  className="min-h-[36px] rounded-lg border border-[#D8D2C5] bg-white px-2 tabular-nums dark:border-[#24322D] dark:bg-[#131C19]"
                >
                  <option value={0}>بدون</option>
                  <option value={3}>٣ ثوانٍ</option>
                  <option value={5}>٥ ثوانٍ</option>
                  <option value={8}>٨ ثوانٍ</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => synced.setRepeatRangeLoop((v) => !v)}
                className={`min-h-[36px] rounded-lg px-3 font-medium transition-colors cursor-pointer ${
                  synced.repeatRangeLoop
                    ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                    : 'border border-[#D8D2C5] bg-white text-[#425049] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#C4CEC8]'
                }`}
              >
                {synced.repeatRangeLoop ? 'تكرار المقطع: مفعّل' : 'تكرار المقطع'}
              </button>
            </div>
          )}

          {readerTab === 'test' && (
            <div className="mt-2.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={verifier.isListening ? verifier.stopListening : verifier.startListening}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 font-medium transition-colors cursor-pointer ${
                      verifier.isListening
                        ? 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'
                        : 'bg-[#0F5C46] text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                    }`}
                  >
                    {verifier.isListening ? (
                      <>
                        <MicOff className="h-4 w-4" />
                        <span>إيقاف الميكروفون</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        <span>ابدأ التسميع بالميكروفون</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={verifier.revealHintWord}
                    disabled={verifier.isCompleted}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-white px-3 font-medium text-[#17201C] hover:bg-[#EFECE4] disabled:opacity-40 dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-[#A67C37]" />
                    <span>تلميح كلمة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      verifier.stopListening();
                      synced.playSingleAyahOnce(currentTestAyah);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-white px-3 font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#0F5C46] dark:text-[#2D9F7C]" />
                    <span>سماع الآية {toArabicDigits(currentTestAyah)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={verifier.resetTest}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] bg-white px-3 font-medium text-[#526059] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#9AA8A0] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>إعادة</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFirstWordHint((v) => !v)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
                      showFirstWordHint
                        ? 'bg-[#A67C37]/15 text-[#8E692D] dark:text-[#C89D54]'
                        : 'border border-[#D8D2C5] bg-white text-[#526059] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#9AA8A0]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>إظهار أول كلمة</span>
                  </button>
                  <span className="text-xs font-medium text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                    {verifier.revealedCount} / {testTokens.length} كلمة
                  </span>
                </div>
              </div>

              {/* Range quick selector for Test */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D6B64] dark:text-[#9AA8A0]">
                <div className="flex items-center gap-1.5">
                  <span>نطاق الاختبار من آية</span>
                  <input
                    type="number"
                    min={1}
                    max={synced.rangeEnd}
                    value={synced.rangeStart}
                    onChange={(e) =>
                      synced.setRangeStart(
                        Math.max(1, Math.min(Number(e.target.value) || 1, synced.rangeEnd))
                      )
                    }
                    className="min-h-[32px] w-14 rounded-lg border border-[#D8D2C5] bg-white px-1.5 text-center text-[#17201C] tabular-nums dark:border-[#24322D] dark:bg-[#131C19] dark:text-white"
                  />
                  <span>إلى</span>
                  <input
                    type="number"
                    min={synced.rangeStart}
                    max={surahMeta.ayahs}
                    value={synced.rangeEnd}
                    onChange={(e) =>
                      synced.setRangeEnd(
                        Math.max(synced.rangeStart, Math.min(Number(e.target.value) || surahMeta.ayahs, surahMeta.ayahs))
                      )
                    }
                    className="min-h-[32px] w-14 rounded-lg border border-[#D8D2C5] bg-white px-1.5 text-center text-[#17201C] tabular-nums dark:border-[#24322D] dark:bg-[#131C19] dark:text-white"
                  />
                </div>
                {verifier.lastHeardText && (
                  <span className="truncate max-w-xs text-[11px]">
                    ما سُمع: «{verifier.lastHeardText}»
                  </span>
                )}
              </div>

              {verifier.micError && (
                <div className="flex items-center gap-2 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#EF4444]/30 dark:bg-[#2A1414] dark:text-[#FCA5A5]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{verifier.micError}</span>
                </div>
              )}

              {verifier.mismatchAlert && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E] dark:border-[#F59E0B]/30 dark:bg-[#3A2207] dark:text-[#FDE68A]">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      كلمة غير مطابقة («{verifier.mismatchAlert.wordHeard}») — أعد قراءة الموضع أو اضغط «تلميح كلمة»
                    </span>
                  </div>
                </div>
              )}

              {verifier.isCompleted && (
                <div className="flex items-center gap-2 rounded-xl border border-[#0F5C46]/30 bg-[#0F5C46]/10 px-3 py-2 text-xs font-medium text-[#0F5C46] dark:border-[#2D9F7C]/30 dark:bg-[#2D9F7C]/15 dark:text-[#6EE7B7]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>بارك الله فيك! أتممت تسميع المقطع كاملاً بنجاح.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Hifz / Pause Status Banner */}
        {(synced.isPlaying || synced.pauseRemaining !== null) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DFD3] bg-[#0F5C46]/5 px-5 py-2 text-xs text-[#0F5C46] tabular-nums dark:border-[#212E29] dark:bg-[#2D9F7C]/10 dark:text-[#6EE7B7]">
            <span>
              الآية الحالية: {toArabicDigits(synced.activeAyah)}
              {synced.ayahRepeatTarget > 1 && (
                <>
                  {' '}
                  · التكرار {toArabicDigits(synced.currentRepeat)} من{' '}
                  {toArabicDigits(synced.ayahRepeatTarget)}
                </>
              )}
            </span>
            {synced.pauseRemaining !== null && (
              <span className="font-semibold">
                وقفة للترديد الآن: {toArabicDigits(synced.pauseRemaining)} ث
              </span>
            )}
          </div>
        )}

        {/* Quran Text Canvas */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
          {loadingText ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#5D6B64] dark:text-[#9AA8A0]">
              <Loader2 className="h-7 w-7 animate-spin text-[#0F5C46] dark:text-[#2D9F7C]" />
              <p className="mt-3 text-sm">جاري تحميل نص سورة {surahMeta.name}...</p>
            </div>
          ) : textError ? (
            <div className="rounded-2xl border border-[#E4DFD3] bg-white p-8 text-center dark:border-[#212E29] dark:bg-[#131C19]">
              <p className="text-sm text-[#526059] dark:text-[#9AA8A0]">{textError}</p>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl">
              {showBismillah && (
                <p className="font-quran mb-6 text-center text-2xl font-bold text-[#0F5C46] sm:text-3xl dark:text-[#2D9F7C]">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}

              <div
                className={`font-quran text-justify text-[#17201C] dark:text-[#EEF2EF] ${fontSizeClass}`}
              >
                {preparedAyahs.map((ayah) => {
                  const isActiveAyah =
                    readerTab !== 'test' &&
                    (synced.isPlaying || synced.pauseRemaining !== null) &&
                    synced.activeAyah === ayah.numberInSurah;

                  const outsideRangeDim =
                    (readerTab === 'hifz' || readerTab === 'test') && !ayah.inActiveRange;

                  return (
                    <span
                      key={ayah.numberInSurah}
                      ref={(el) => {
                        ayahRefs.current[ayah.numberInSurah] = el;
                      }}
                      onClick={() => {
                        if (readerTab !== 'test') {
                          synced.playFromAyah(ayah.numberInSurah);
                        }
                      }}
                      className={`rounded-lg px-1 py-0.5 transition-colors ${
                        readerTab !== 'test' ? 'cursor-pointer' : ''
                      } ${
                        isActiveAyah
                          ? 'bg-[#0F5C46]/12 dark:bg-[#2D9F7C]/20'
                          : outsideRangeDim
                            ? 'opacity-35'
                            : 'hover:bg-[#EFECE4]/70 dark:hover:bg-[#1A2622]/70'
                      }`}
                    >
                      {readerTab === 'test' && ayah.inActiveRange ? (
                        <>
                          {ayah.tokens.map((token) => {
                            const isRevealed =
                              token.globalIndex < verifier.revealedCount ||
                              (showFirstWordHint && token.wordIndex === 0);
                            const isCurrentTarget = token.globalIndex === verifier.revealedCount;

                            if (isRevealed) {
                              return (
                                <span
                                  key={token.globalIndex}
                                  className="text-[#0F5C46] dark:text-[#6EE7B7]"
                                >
                                  {token.display}{' '}
                                </span>
                              );
                            }

                            return (
                              <button
                                key={token.globalIndex}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  verifier.revealUpToWord(token.globalIndex);
                                }}
                                title="اضغط لكشف الكلمة"
                                className={`mx-0.5 inline-block min-w-[2.4rem] rounded-md border-b-2 px-1.5 text-center text-[0.65em] align-middle transition-colors cursor-pointer ${
                                  isCurrentTarget
                                    ? verifier.mismatchAlert
                                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                                      : 'border-[#0F5C46] bg-[#0F5C46]/10 text-[#0F5C46] dark:border-[#2D9F7C] dark:bg-[#2D9F7C]/15 dark:text-[#6EE7B7]'
                                    : 'border-[#D8D2C5] bg-[#EFECE4]/70 text-transparent select-none dark:border-[#283832] dark:bg-[#182420]'
                                }`}
                              >
                                {isCurrentTarget ? '•••' : 'ـــ'}
                              </button>
                            );
                          })}
                        </>
                      ) : wordSyncEnabled && isActiveAyah && synced.supportsWordSync ? (
                        <>
                          {ayah.tokens.map((token) => {
                            const isWordActive = synced.activeWordIndex === token.wordIndex + 1;
                            return (
                              <span
                                key={token.wordIndex}
                                className={
                                  isWordActive
                                    ? 'rounded-md bg-[#0F5C46] px-1 text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                                    : ''
                                }
                              >
                                {token.display}{' '}
                              </span>
                            );
                          })}
                        </>
                      ) : (
                        <>{ayah.cleanText} </>
                      )}

                      <span className="mx-1 inline-block text-[0.78em] font-normal text-[#A67C37] dark:text-[#C89D54]">
                        ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                      </span>{' '}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Synced Audio Transport Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DFD3] bg-white px-4 py-3 sm:px-5 dark:border-[#212E29] dark:bg-[#131C19]">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#17201C] dark:text-[#EEF2EF]">
              {synced.activeConfig.label}
            </p>
            <p className="truncate text-[11px] text-[#5D6B64] dark:text-[#9AA8A0]">
              {synced.error
                ? synced.error
                : synced.supportsWordSync
                  ? 'يدعم تتبع الآيات والكلمات والتكرار'
                  : 'يدعم تتبع الآيات والتكرار'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => synced.playFromAyah(synced.activeAyah - 1)}
              disabled={synced.activeAyah <= 1 || synced.loading}
              aria-label="الآية السابقة"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[#425049] hover:bg-[#F7F5F0] disabled:opacity-40 dark:text-[#C4CEC8] dark:hover:bg-[#1B2723] cursor-pointer"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void synced.togglePlayPause()}
              disabled={synced.loading || Boolean(synced.error)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F5C46] px-4 py-2 text-xs font-medium text-white hover:bg-[#0B4635] disabled:opacity-50 dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
            >
              {synced.loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : synced.isPlaying || synced.pauseRemaining !== null ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>تشغيل التلاوة المتزامنة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => synced.playFromAyah(synced.activeAyah + 1)}
              disabled={synced.activeAyah >= surahMeta.ayahs || synced.loading}
              aria-label="الآية التالية"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[#425049] hover:bg-[#F7F5F0] disabled:opacity-40 dark:text-[#C4CEC8] dark:hover:bg-[#1B2723] cursor-pointer"
            >
              <SkipBack className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
