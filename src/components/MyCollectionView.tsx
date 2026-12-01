import React, { useState } from 'react';
import { ArrowDown, ArrowUp, BookMarked, BookOpen, HardDrive, Play, Plus, Radio, Repeat, Trash2, X } from 'lucide-react';
import { toArabicDigits } from '../data/quranText';
import { SURAHS } from '../data/surahs';
import type { HifzStatus, SurahHifzRecord } from '../hooks/useHifzProgress';
import type { DownloadedSurah, Moshaf, PlaybackMode, RadioStation, Reciter } from '../types/quran';

interface MyCollectionViewProps {
  reciters: Reciter[];
  collectionIds: number[];
  onMoveReciter: (reciterId: number, direction: 'up' | 'down') => void;
  onRemoveReciter: (reciterId: number) => void;
  onAddCustomReciter: (name: string, serverUrl: string, radioUrl?: string) => void;
  onStartRotation24h: () => void;
  onPlaySurah: (reciter: Reciter, moshaf: Moshaf, surahId: number, mode: PlaybackMode) => void;
  onPlayRadio: (station: RadioStation, reciter: Reciter) => void;
  currentMode: PlaybackMode;
  currentReciterId: number;
  isPlaying: boolean;
  downloads: DownloadedSurah[];
  totalSizeBytes: number;
  onPlayDownloaded: (item: DownloadedSurah) => void;
  onRemoveDownload: (item: DownloadedSurah) => void;
  onClearDownloads: () => void;
  onOpenReaderForDownload: (item: DownloadedSurah) => void;
  activeHifzRecords: SurahHifzRecord[];
  onOpenHifzReader: (surahId: number) => void;
  onSetHifzStatus: (surahId: number, status: HifzStatus) => void;
}

export const MyCollectionView: React.FC<MyCollectionViewProps> = ({
  reciters,
  collectionIds,
  onMoveReciter,
  onRemoveReciter,
  onAddCustomReciter,
  onStartRotation24h,
  onPlaySurah,
  onPlayRadio,
  currentMode,
  currentReciterId,
  isPlaying,
  downloads,
  totalSizeBytes,
  onPlayDownloaded,
  onRemoveDownload,
  onClearDownloads,
  onOpenReaderForDownload,
  activeHifzRecords,
  onOpenHifzReader,
  onSetHifzStatus,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customServer, setCustomServer] = useState('');
  const [customRadio, setCustomRadio] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const collectedReciters = collectionIds
    .map((id) => reciters.find((r) => r.id === id))
    .filter((r): r is Reciter => Boolean(r));

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim();
    const cleanServer = customServer.trim();
    const cleanRadio = customRadio.trim();

    if (!cleanName) {
      setFormError('يرجى إدخال اسم القارئ.');
      return;
    }
    if (!cleanServer && !cleanRadio) {
      setFormError('يرجى إدخال رابط مجلد السور أو رابط البث المباشر.');
      return;
    }

    onAddCustomReciter(cleanName, cleanServer, cleanRadio || undefined);
    setCustomName('');
    setCustomServer('');
    setCustomRadio('');
    setFormError(null);
    setShowAddForm(false);
  };

  const formatMB = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 sm:flex-row sm:items-center dark:border-[#212E29] dark:bg-[#131C19]">
        <div>
          <h2 className="font-quran text-2xl font-bold text-[#17201C] sm:text-3xl dark:text-[#EEF2EF]">
            مجموعتي من أصوات القراء
          </h2>
          <p className="mt-1.5 text-sm text-[#526059] dark:text-[#9AA8A0]">
            أضف قراءك المفضلين وشغّل «تدوير القراء ٢٤ ساعة» لتنتقل التلاوة تلقائياً بين جميع الأصوات في قائمتك دون توقف.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartRotation24h}
            disabled={collectedReciters.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F5C46] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B4635] disabled:opacity-50 dark:bg-[#2D9F7C] dark:text-[#0B110F] whitespace-nowrap cursor-pointer"
          >
            <Repeat className="h-4 w-4" aria-hidden="true" />
            <span>
              {currentMode === 'rotation' && isPlaying
                ? 'التدوير التلقائي يعمل الآن'
                : 'تشغيل تدوير القراء ٢٤ ساعة'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-4 py-2.5 text-sm font-medium text-[#17201C] transition-colors hover:bg-[#EFECE4] dark:border-[#2A3932] dark:bg-[#192420] dark:text-[#EEF2EF] whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>إضافة قارئ مخصص</span>
          </button>
        </div>
      </div>

      {collectedReciters.length === 0 ? (
        <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-10 text-center dark:border-[#212E29] dark:bg-[#131C19]">
          <p className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
            قائمة قرائك فارغة حالياً
          </p>
          <p className="mt-2 text-sm text-[#5D6B64] dark:text-[#9AA8A0]">
            اضغط على أيقونة الحفظ بجانب أي قارئ في قائمة القراء لتجميع الأصوات التي تحب الاستماع إليها.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {collectedReciters.map((reciter, index) => {
            const isActive = currentReciterId === reciter.id && isPlaying;
            return (
              <div
                key={reciter.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                  isActive
                    ? 'border-[#0F5C46] bg-[#FFFFFF] dark:border-[#2D9F7C] dark:bg-[#16221E]'
                    : 'border-[#E4DFD3] bg-[#FFFFFF] dark:border-[#212E29] dark:bg-[#131C19]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFECE4] text-sm font-semibold text-[#17201C] tabular-nums dark:bg-[#1E2B26] dark:text-[#EEF2EF]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                      {reciter.name}
                    </h3>
                    <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                      {reciter.moshaf[0]?.name}
                      {reciter.radioUrl && (
                        <>
                          <span aria-hidden="true"> · </span>
                          إذاعة ٢٤ ساعة متاحة
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onPlaySurah(reciter, reciter.moshaf[0], reciter.moshaf[0].surahList[0] || 1, 'rotation')
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0F5C46] px-4 py-2 text-xs font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>تشغيل الآن</span>
                  </button>

                  {reciter.radioUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onPlayRadio(
                          { id: reciter.id, name: `إذاعة ${reciter.name} — ٢٤ ساعة`, url: reciter.radioUrl! },
                          reciter
                        )
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8D2C5] px-3 py-2 text-xs font-medium text-[#17201C] hover:bg-[#F7F5F0] dark:border-[#273630] dark:text-[#EEF2EF] dark:hover:bg-[#1C2824] whitespace-nowrap cursor-pointer"
                    >
                      <Radio className="h-3.5 w-3.5 text-[#A67C37]" />
                      <span>إذاعة</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onMoveReciter(reciter.id, 'up')}
                    disabled={index === 0}
                    aria-label={`تقديم ${reciter.name}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E4DFD3] text-[#526059] hover:bg-[#F7F5F0] disabled:opacity-40 dark:border-[#24322D] dark:text-[#9AA8A0] dark:hover:bg-[#1C2824] cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onMoveReciter(reciter.id, 'down')}
                    disabled={index === collectedReciters.length - 1}
                    aria-label={`تأخير ${reciter.name}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E4DFD3] text-[#526059] hover:bg-[#F7F5F0] disabled:opacity-40 dark:border-[#24322D] dark:text-[#9AA8A0] dark:hover:bg-[#1C2824] cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveReciter(reciter.id)}
                    aria-label={`إزالة ${reciter.name}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E4DFD3] text-[#9A3412] hover:bg-[#FEF2F2] dark:border-[#24322D] dark:text-[#FCA5A5] dark:hover:bg-[#2A1818] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Offline Downloaded Surahs Section */}
      <div className="mt-10 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EDE5] pb-4 dark:border-[#1E2B26]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                السور المحفوظة للاستماع بدون إنترنت
              </h3>
              <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                {downloads.length} سورة محفوظة <span aria-hidden="true">·</span> {formatMB(totalSizeBytes)}
              </p>
            </div>
          </div>

          {downloads.length > 0 && (
            <button
              type="button"
              onClick={onClearDownloads}
              className="min-h-[40px] rounded-xl border border-[#E4DFD3] px-3.5 text-xs font-medium text-[#9A3412] hover:bg-[#FEF2F2] dark:border-[#24322D] dark:text-[#FCA5A5] dark:hover:bg-[#2A1818] cursor-pointer"
            >
              مسح جميع التحميلات
            </button>
          )}
        </div>

        {downloads.length === 0 ? (
          <p className="mt-4 text-sm text-[#5D6B64] dark:text-[#9AA8A0]">
            لم تقم بتنزيل أي سورة بعد. افتح قائمة «السور» لأي قارئ واضغط على أيقونة التنزيل لحفظ السورة وتشغيلها بدون إنترنت في السفر أو الطائرة.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {downloads.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE6DC] bg-[#F7F5F0] p-3.5 dark:border-[#212E29] dark:bg-[#0E1613]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
                    سورة {item.surahName}
                  </p>
                  <p className="truncate text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                    {item.reciterName} <span aria-hidden="true">·</span> {formatMB(item.sizeBytes)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReaderForDownload(item)}
                    aria-label={`قراءة سورة ${item.surahName}`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#D8D2C5] bg-white text-[#425049] hover:text-[#0F5C46] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#C4CEC8] cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlayDownloaded(item)}
                    aria-label={`تشغيل سورة ${item.surahName}`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-[#0F5C46] text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveDownload(item)}
                    aria-label={`حذف سورة ${item.surahName} من التنزيلات`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#9A3412] hover:bg-[#FEF2F2] dark:text-[#FCA5A5] dark:hover:bg-[#2A1818] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hifz & Memorization Journal Section */}
      <div className="mt-8 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EDE5] pb-4 dark:border-[#1E2B26]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A67C37]/15 text-[#8E692D] dark:text-[#C89D54]">
              <BookMarked className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                سجل الحفظ والمراجعة
              </h3>
              <p className="text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                {activeHifzRecords.length} سورة مسجلة في خطة الحفظ والمراجعة
              </p>
            </div>
          </div>
        </div>

        {activeHifzRecords.length === 0 ? (
          <p className="mt-4 text-sm text-[#5D6B64] dark:text-[#9AA8A0]">
            لم تُصنّف أي سورة بعد. افتح أي سورة في وضع القراءة واختر «جاري حفظها» أو «للمراجعة» أو «مثبّتة» لمتابعة تقدمك والتسميع الصوتي هنا.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {activeHifzRecords.map((rec) => {
              const surahMeta = SURAHS.find((s) => s.id === rec.surahId);
              if (!surahMeta) return null;
              const statusLabel =
                rec.status === 'learning'
                  ? 'جاري حفظها'
                  : rec.status === 'reviewing'
                    ? 'للمراجعة'
                    : 'مثبّتة';

              return (
                <div
                  key={rec.surahId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE6DC] bg-[#F7F5F0] p-3.5 dark:border-[#212E29] dark:bg-[#0E1613]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
                      سورة {surahMeta.name}
                    </p>
                    <p className="truncate text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
                      {statusLabel} <span aria-hidden="true">·</span> آخر موضع: آية {toArabicDigits(rec.lastAyah)} من {toArabicDigits(surahMeta.ayahs)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenHifzReader(rec.surahId)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F5C46] px-3 text-xs font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>فتح للتسميع</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetHifzStatus(rec.surahId, 'none')}
                      aria-label={`إزالة سورة ${surahMeta.name} من سجل الحفظ`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#9A3412] hover:bg-[#FEF2F2] dark:text-[#FCA5A5] dark:hover:bg-[#2A1818] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Reciter / Stream Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#212E29] dark:bg-[#131C19]">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                إضافة قارئ أو رابط بث مخصص
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="إغلاق"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCustom} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#425049] dark:text-[#C4CEC8]">
                  اسم القارئ
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="مثال: الشيخ محمد رفعت"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-sm text-[#17201C] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#425049] dark:text-[#C4CEC8]">
                  رابط مجلد السور (اختياري — يجب أن يحتوي على 001.mp3 إلى 114.mp3)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={customServer}
                  onChange={(e) => setCustomServer(e.target.value)}
                  placeholder="https://server.example.com/audio/reciter/"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-left text-sm text-[#17201C] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#425049] dark:text-[#C4CEC8]">
                  رابط البث المباشر ٢٤ ساعة (اختياري)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={customRadio}
                  onChange={(e) => setCustomRadio(e.target.value)}
                  placeholder="https://radio.example.com/stream"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-3.5 text-left text-sm text-[#17201C] focus:border-[#0F5C46] focus:outline-none dark:border-[#24322D] dark:bg-[#0B110F] dark:text-[#EEF2EF]"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{formError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#526059] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0F5C46] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
                >
                  حفظ في مجموعتي
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
