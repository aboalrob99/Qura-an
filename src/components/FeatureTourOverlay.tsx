import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Heart,
  Radio,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import { toArabicDigits } from '../data/quranText';

export interface TourStep {
  id: string;
  targetTourId: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'start-24h',
    targetTourId: 'tour-start-24h',
    title: 'تشغيل القرآن ٢٤ ساعة وبالخلفية',
    description:
      'ابدأ الختمة المتواصلة بضغطة واحدة لتنتقل السور تلقائياً طوال اليوم حتى عند قفل الشاشة أو فتح تطبيقات أخرى.',
    icon: Sparkles,
  },
  {
    id: 'mushaf',
    targetTourId: 'tour-tab-mushaf',
    title: 'المصحف والحفظ والتسميع الصوتي',
    description:
      'اقرأ أي سورة مع تتبع الآيات والكلمات صوتياً، أو فعّل تكرار الآيات للحفظ، أو اختبر حفظك بالميكروفون لتظهر الكلمات الصحيحة فور قراءتها.',
    icon: BookOpen,
  },
  {
    id: 'adhkar',
    targetTourId: 'tour-tab-adhkar',
    title: 'الأذكار اليومية ومتابعة الختمة',
    description:
      'اقرأ أذكار الصباح والمساء مع العداد التفاعلي، واستمع لها أو اضبط المنبّه التلقائي وتابع أجزاء ختمتك الثلاثين.',
    icon: CalendarClock,
  },
  {
    id: 'radios',
    targetTourId: 'tour-tab-radios',
    title: 'البث المباشر ٢٤ ساعة',
    description:
      'استمع لإذاعة مكة المكرمة وأذكار الصباح والمساء، وعشرات إذاعات القراء المباشرة المرتبة أبجدياً.',
    icon: Radio,
  },
  {
    id: 'collection',
    targetTourId: 'tour-tab-collection',
    title: 'مجموعتي وسجل الحفظ والتنزيلات',
    description:
      'اجمع قراءك المفضلين لتدوير التلاوة بينهم، واحفظ السور للاستماع بدون إنترنت، وتابع سور الحفظ والمراجعة.',
    icon: Heart,
  },
  {
    id: 'background',
    targetTourId: 'tour-tab-background',
    title: 'إعدادات الخلفية ومؤقت النوم والتثبيت',
    description:
      'اضبط مؤقت النوم وإبقاء الشاشة، ويمكنك من هنا إعادة فتح دليل التثبيت أو هذه الجولة التعريفية في أي وقت.',
    icon: Settings2,
  },
];

interface FeatureTourOverlayProps {
  isOpen: boolean;
  onFinish: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(tourId: string): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>(`[data-tour-id="${tourId}"]`);
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export const FeatureTourOverlay: React.FC<FeatureTourOverlayProps> = ({ isOpen, onFinish }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (!isOpen || !currentStep) return;

    const updateRect = () => {
      const el = findVisibleTarget(currentStep.targetTourId);
      if (!el) {
        setTargetRect(null);
        return;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      const r = el.getBoundingClientRect();
      setTargetRect({
        top: r.top - 6,
        left: r.left - 6,
        width: r.width + 12,
        height: r.height + 12,
      });
    };

    const raf = window.requestAnimationFrame(updateRect);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFinish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onFinish]);

  if (!isOpen || !currentStep) return null;

  const Icon = currentStep.icon;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  // Position tooltip cleanly below or above spotlight, clamped to viewport
  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 844;
  const cardWidth = Math.min(360, vw - 24);

  let cardTop = Math.round(vh / 2 - 120);
  let cardLeft = Math.round((vw - cardWidth) / 2);

  if (targetRect) {
    const spaceBelow = vh - (targetRect.top + targetRect.height);
    if (spaceBelow >= 230) {
      cardTop = targetRect.top + targetRect.height + 14;
    } else if (targetRect.top >= 230) {
      cardTop = Math.max(16, targetRect.top - 220);
    } else {
      cardTop = Math.max(16, Math.min(vh - 240, targetRect.top + targetRect.height + 12));
    }

    const centeredLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    cardLeft = Math.max(12, Math.min(vw - cardWidth - 12, centeredLeft));
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop: click outside to skip */}
      <div
        onClick={onFinish}
        className="fixed inset-0 bg-black/55 transition-opacity"
        aria-hidden="true"
      />

      {/* Spotlight Ring around highlighted UI element */}
      {targetRect && (
        <div
          aria-hidden="true"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
          }}
          className="pointer-events-none fixed z-50 rounded-xl border-2 border-[#2D9F7C] bg-transparent transition-all duration-200"
        />
      )}

      {/* Floating Tour Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={currentStep.title}
        style={{
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
        }}
        className="fixed z-50 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-5 shadow-2xl transition-all duration-200 dark:border-[#24362E] dark:bg-[#131C19]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#A67C37] tabular-nums dark:text-[#C89D54]">
                جولة الميزات · خطوة {toArabicDigits(stepIndex + 1)} من{' '}
                {toArabicDigits(TOUR_STEPS.length)}
              </p>
              <h3 className="font-quran text-lg font-bold text-[#17201C] dark:text-[#EEF2EF]">
                {currentStep.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onFinish}
            aria-label="إغلاق الجولة"
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#425049] dark:text-[#C4CEC8]">
          {currentStep.description}
        </p>

        {/* Progress dots */}
        <div className="mt-4 flex items-center gap-1.5">
          {TOUR_STEPS.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                idx === stepIndex
                  ? 'w-5 bg-[#0F5C46] dark:bg-[#2D9F7C]'
                  : idx < stepIndex
                    ? 'w-2 bg-[#0F5C46]/45 dark:bg-[#2D9F7C]/45'
                    : 'w-2 bg-[#D8D2C5] dark:bg-[#283832]'
              }`}
            />
          ))}
        </div>

        {/* Navigation controls */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0EDE5] pt-3 dark:border-[#1E2B26]">
          <button
            type="button"
            onClick={onFinish}
            className="min-h-[38px] rounded-xl px-2.5 text-xs font-medium text-[#5D6B64] hover:text-[#17201C] dark:text-[#9AA8A0] cursor-pointer"
          >
            تخطي
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#D8D2C5] px-3 text-xs font-medium text-[#17201C] hover:bg-[#F7F5F0] dark:border-[#24322D] dark:text-[#EEF2EF] cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>السابق</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  onFinish();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F5C46] px-4 text-xs font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
            >
              {isLast ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>ابدأ الاستخدام</span>
                </>
              ) : (
                <>
                  <span>التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
