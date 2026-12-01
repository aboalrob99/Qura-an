import React, { useState } from 'react';
import { Moon, Play, Radio, Sun } from 'lucide-react';

interface HeroSectionProps {
  onStart24h: () => void;
  onStartLiveRadio: () => void;
  reciterCount: number;
  radioCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStart24h,
  onStartLiveRadio,
  reciterCount,
  radioCount,
  isDark,
  onToggleTheme,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Editorial Text Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7 dark:border-[#212E29] dark:bg-[#131C19]">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-[#5D6B64] dark:text-[#9AA8A0]">
              تلاوات متواصلة <span aria-hidden="true">·</span> بث ٢٤ ساعة <span aria-hidden="true">·</span> تشغيل في الخلفية
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الليلي'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4DFD3] bg-[#F7F5F0] px-3 py-1.5 text-xs font-medium text-[#425049] transition-colors hover:bg-[#EFECE4] dark:border-[#26342E] dark:bg-[#0B110F] dark:text-[#C4CEC8] dark:hover:bg-[#1B2723] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            </button>
          </div>

          <div className="my-6 space-y-4">
            <h1
              className="font-quran text-3xl leading-[1.35] font-bold text-[#17201C] sm:text-4xl lg:text-[2.65rem] dark:text-[#EEF2EF]"
              style={{ textWrap: 'balance' }}
            >
              أصوات كبار القراء في مكان واحد، بتلاوة لا تنقطع على مدار الساعة
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#526059] sm:text-base dark:text-[#A5B3AC]">
              اجمع قراءك المفضلين وشغّل الختمة المتواصلة أو الإذاعات المباشرة طوال ٢٤ ساعة مع تحكم كامل من شاشة القفل واستمرار الصوت عند إطفاء الشاشة أو التنقل بين التطبيقات.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE4] pt-5 dark:border-[#1E2A25]">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-tour-id="tour-start-24h"
                onClick={onStart24h}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F5C46] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>بدء الختمة المتواصلة ٢٤ ساعة</span>
              </button>
              <button
                type="button"
                onClick={onStartLiveRadio}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-4 py-2.5 text-sm font-medium text-[#17201C] transition-colors hover:bg-[#EFECE4] dark:border-[#2A3932] dark:bg-[#192420] dark:text-[#EEF2EF] dark:hover:bg-[#21302A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Radio className="h-4 w-4 text-[#A67C37] dark:text-[#C89D54]" aria-hidden="true" />
                <span>الإذاعات المباشرة</span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#5D6B64] tabular-nums dark:text-[#9AA8A0]">
              <span>{reciterCount} قارئ</span>
              <span aria-hidden="true">·</span>
              <span>{radioCount} إذاعة ٢٤ ساعة</span>
              <span aria-hidden="true">·</span>
              <span>١١٤ سورة</span>
            </div>
          </div>
        </div>

        {/* Architectural Visual Panel */}
        <div className="relative min-h-[220px] overflow-hidden rounded-2xl border border-[#E4DFD3] bg-[#EAE4D7] lg:col-span-5 dark:border-[#212E29] dark:bg-[#131C19]">
          {!imgError ? (
            <img
              src="/src/assets/images/mihrab_hero_sanctuary_1795794138766.jpg"
              alt="فناء إسلامي هادئ مضاء بنور الصباح للتلاوة والاستماع"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-[#0F5C46] to-[#0B392B] p-8 text-center text-white">
              <span className="font-quran text-4xl font-bold text-[#D4AF6A]">مِحْرَاب</span>
              <span className="mt-2 text-sm text-white/80">تلاوات قرآنية متواصلة ٢٤ ساعة</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="font-quran text-xl font-bold leading-snug">
              ﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾
            </p>
            <p className="mt-1 text-xs text-white/80">
              استماع مستمر من المصاحف المرتلة والمجودة بمختلف الروايات
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
