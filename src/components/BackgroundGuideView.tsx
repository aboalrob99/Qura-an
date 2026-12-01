import React from 'react';
import { BellRing, CalendarClock, Clock, Lock, Play, Smartphone, Sun } from 'lucide-react';
import type { ScheduleTriggerType } from '../hooks/useAdhkarScheduler';
import type { DailyScheduleConfig, SleepTimerMode } from '../types/quran';
import { formatDuration } from '../utils/formatters';
import { PWAInstallButton } from './PWAInstallButton';

interface BackgroundGuideViewProps {
  mediaSessionSupported: boolean;
  wakeLockSupported: boolean;
  wakeLockEnabled: boolean;
  wakeLockActive: boolean;
  onToggleWakeLock: () => void;
  sleepTimer: SleepTimerMode;
  sleepRemainingSec: number | null;
  onSetSleepMinutes: (minutes: number) => void;
  onSetSleepSurahEnd: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  scheduleConfig: DailyScheduleConfig;
  onUpdateScheduleConfig: React.Dispatch<React.SetStateAction<DailyScheduleConfig>>;
  onTriggerScheduleNow: (type: ScheduleTriggerType) => void;
  onToggleScheduleNotifications: () => void;
  notificationsSupported: boolean;
  onOpenInstallGuide: () => void;
  onStartTour: () => void;
}

export const BackgroundGuideView: React.FC<BackgroundGuideViewProps> = ({
  mediaSessionSupported,
  wakeLockSupported,
  wakeLockEnabled,
  wakeLockActive,
  onToggleWakeLock,
  sleepTimer,
  sleepRemainingSec,
  onSetSleepMinutes,
  onSetSleepSurahEnd,
  isDark,
  onToggleTheme,
  scheduleConfig,
  onUpdateScheduleConfig,
  onTriggerScheduleNow,
  onToggleScheduleNotifications,
  notificationsSupported,
  onOpenInstallGuide,
  onStartTour,
}) => {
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

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-quran text-3xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
            التشغيل في الخلفية ودليل التثبيت
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
            صُمّم التطبيق ليستمر في تلاوة القرآن الكريم عند قفل شاشة الهاتف أو الانتقال إلى تطبيقات أخرى، مع إمكانية التثبيت كتطبيق مستقل وجدولة الأذكار.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenInstallGuide}
            className="min-h-[42px] rounded-xl border border-[#D8D2C5] bg-white px-4 text-xs font-medium text-[#17201C] hover:bg-[#EFECE4] dark:border-[#24322D] dark:bg-[#131C19] dark:text-[#EEF2EF] cursor-pointer"
          >
            دليل التثبيت (آيفون / أندرويد / كمبيوتر)
          </button>
          <button
            type="button"
            onClick={onStartTour}
            className="min-h-[42px] rounded-xl bg-[#0F5C46] px-4 text-xs font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
          >
            إعادة الجولة التعريفية بالميزات
          </button>
        </div>
      </div>

      {/* Daily Adhkar & Khatmah Scheduler Card */}
      <div className="mb-6 rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Card 1: Install as Standalone PWA */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                ١. تثبيت التطبيق على جهازك
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
              تثبيت «مِحْرَاب» على الشاشة الرئيسية يمنحه أولوية نظام التشغيل بحيث لا يغلق المتصفح الصوت في الخلفية عند تشغيله لساعات طويلة.
            </p>
          </div>
          <div className="mt-5 border-t border-[#F0EDE5] pt-4 dark:border-[#1E2B26]">
            <PWAInstallButton variant="panel" />
          </div>
        </div>

        {/* Card 2: Lock Screen Controls (Media Session) */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                ٢. التحكم من شاشة القفل
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
              بمجرد بدء التلاوة، يظهر اسم السورة واسم القارئ في شاشة القفل ومركز التحكم وسماعات البلوتوث لتتمكن من الإيقاف أو الانتقال للسورة التالية دون فتح التطبيق.
            </p>
          </div>
          <div className="mt-5 border-t border-[#F0EDE5] pt-4 text-xs font-medium text-[#0F5C46] dark:border-[#1E2B26] dark:text-[#2D9F7C]">
            {mediaSessionSupported
              ? 'ميزة التحكم من شاشة القفل (Media Session) مفعّلة في متصفحك.'
              : 'متصفحك الحالي لا يدعم واجهة شاشة القفل الكاملة، لكن الصوت سيستمر عبر مشغل الصوت.'}
          </div>
        </div>

        {/* Card 3: Sleep Timer */}
        <div className="rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A67C37]/10 text-[#A67C37] dark:bg-[#C89D54]/15 dark:text-[#C89D54]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                ٣. مؤقت النوم التلقائي
              </h3>
            </div>
            {sleepRemainingSec !== null && (
              <span className="text-sm font-semibold text-[#0F5C46] tabular-nums dark:text-[#2D9F7C]">
                {formatDuration(sleepRemainingSec)}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
            اختر توقيت إيقاف التلاوة تلقائياً إذا كنت تستمع قبل النوم، أو اتركه «مستمر ٢٤ ساعة» للتلاوة طوال اليوم.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'مستمر (إلغاء المؤقت)', minutes: 0, active: sleepTimer.type === 'off' },
              { label: '١٥ دقيقة', minutes: 15, active: sleepTimer.type === 'minutes' && sleepTimer.minutes === 15 },
              { label: '٣٠ دقيقة', minutes: 30, active: sleepTimer.type === 'minutes' && sleepTimer.minutes === 30 },
              { label: '٦٠ دقيقة', minutes: 60, active: sleepTimer.type === 'minutes' && sleepTimer.minutes === 60 },
              { label: '٩٠ دقيقة', minutes: 90, active: sleepTimer.type === 'minutes' && sleepTimer.minutes === 90 },
            ].map((opt) => (
              <button
                key={opt.minutes}
                type="button"
                onClick={() => onSetSleepMinutes(opt.minutes)}
                className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  opt.active
                    ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                    : 'bg-[#F7F5F0] text-[#425049] hover:bg-[#EFECE4] dark:bg-[#192420] dark:text-[#C4CEC8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onSetSleepSurahEnd}
              className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                sleepTimer.type === 'surah_end'
                  ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                  : 'bg-[#F7F5F0] text-[#425049] hover:bg-[#EFECE4] dark:bg-[#192420] dark:text-[#C4CEC8]'
              }`}
            >
              بعد السورة الحالية
            </button>
          </div>
        </div>

        {/* Card 4: Wake Lock & Battery Tips */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 dark:border-[#212E29] dark:bg-[#131C19]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F5C46]/10 text-[#0F5C46] dark:bg-[#2D9F7C]/15 dark:text-[#2D9F7C]">
                <BellRing className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                ٤. إبقاء الشاشة والبطارية
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#526059] dark:text-[#9AA8A0]">
              على أجهزة أندرويد، إذا توقف الصوت بعد ساعات طويلة في الخلفية، افتح إعدادات التطبيق واختر «البطارية ← غير مقيد (Unrestricted)» لضمان عمله ٢٤ ساعة متواصلة.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EDE5] pt-4 dark:border-[#1E2B26]">
            {wakeLockSupported ? (
              <button
                type="button"
                onClick={onToggleWakeLock}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  wakeLockEnabled
                    ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                    : 'border border-[#D8D2C5] bg-[#F7F5F0] text-[#17201C] dark:border-[#2A3932] dark:bg-[#192420] dark:text-[#EEF2EF]'
                }`}
              >
                {wakeLockEnabled
                  ? wakeLockActive
                    ? 'منع انطفاء الشاشة: نشط'
                    : 'منع انطفاء الشاشة: مفعل عند التشغيل'
                  : 'تفعيل منع انطفاء الشاشة'}
              </button>
            ) : (
              <span className="text-xs text-[#6B7972]">متصفحك يدير إضاءة الشاشة تلقائياً</span>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8D2C5] bg-[#F7F5F0] px-4 py-2 text-xs font-medium text-[#17201C] dark:border-[#2A3932] dark:bg-[#192420] dark:text-[#EEF2EF] cursor-pointer"
            >
              <Sun className="h-4 w-4" />
              <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
