import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

type PlatformTab = 'ios' | 'android' | 'desktop';

interface InstallOnboardingModalProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
}

export const InstallOnboardingModal: React.FC<InstallOnboardingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isInstallable, isIOS, install } = usePWAInstall();
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const [platform, setPlatform] = useState<PlatformTab>(() => {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/android/.test(ua)) return 'android';
    return 'desktop';
  });

  useEffect(() => {
    if (isIOS) setPlatform('ios');
  }, [isIOS]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#E4DFD3] bg-[#FFFFFF] shadow-2xl sm:rounded-3xl dark:border-[#212E29] dark:bg-[#131C19]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F0EDE5] px-6 py-5 dark:border-[#1E2B26]">
          <div>
            <h2 className="font-quran text-2xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
              تثبيت تطبيق «مِحْرَاب» على جهازك
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5D6B64] dark:text-[#9AA8A0]">
              تثبيت التطبيق على الشاشة الرئيسية يمنحك تشغيل القرآن ٢٤ ساعة في الخلفية وعلى شاشة القفل دون أن يوقفه المتصفح.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose(dontShowAgain)}
            aria-label="إغلاق"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#F7F5F0] dark:text-[#9AA8A0] dark:hover:bg-[#1C2824] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Platform Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#EAE5D8] p-1 dark:bg-[#17231F]">
            {(
              [
                { id: 'ios', label: 'آيفون / آيباد', icon: Smartphone },
                { id: 'android', label: 'أندرويد', icon: Smartphone },
                { id: 'desktop', label: 'كمبيوتر', icon: Monitor },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = platform === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPlatform(tab.id)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F5C46] shadow-sm dark:bg-[#22322C] dark:text-[#2D9F7C]'
                      : 'text-[#526059] dark:text-[#9AA8A0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Direct Install Button if browser supports it */}
          {isInstallable && (
            <button
              type="button"
              onClick={async () => {
                const accepted = await install();
                if (accepted) onClose(true);
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C46] px-5 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>تثبيت التطبيق الآن بضغطة واحدة</span>
            </button>
          )}

          {/* Platform Instructions */}
          {platform === 'ios' && (
            <ol className="space-y-3 rounded-2xl border border-[#EAE6DC] bg-[#FBF9F4] p-4 text-sm leading-relaxed text-[#425049] dark:border-[#212E29] dark:bg-[#0E1613] dark:text-[#C4CEC8]">
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">١.</span>
                <span>افتح رابط التطبيق في متصفح <strong>Safari</strong> (وليس متصفحاً داخلياً).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٢.</span>
                <span>
                  اضغط على زر{' '}
                  <strong className="inline-flex items-center gap-1 text-[#17201C] dark:text-white">
                    المشاركة <Share className="inline h-4 w-4" />
                  </strong>{' '}
                  في الشريط السفلي.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٣.</span>
                <span>
                  اختر{' '}
                  <strong className="inline-flex items-center gap-1 text-[#17201C] dark:text-white">
                    إضافة إلى الصفحة الرئيسية <PlusSquare className="inline h-4 w-4" />
                  </strong>{' '}
                  ثم اضغط «إضافة».
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٤.</span>
                <span>افتح أيقونة «مِحْرَاب» من الشاشة الرئيسية لضمان بقاء الصوت يعمل عند قفل الشاشة.</span>
              </li>
            </ol>
          )}

          {platform === 'android' && (
            <ol className="space-y-3 rounded-2xl border border-[#EAE6DC] bg-[#FBF9F4] p-4 text-sm leading-relaxed text-[#425049] dark:border-[#212E29] dark:bg-[#0E1613] dark:text-[#C4CEC8]">
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">١.</span>
                <span>
                  إذا ظهر زر «تثبيت التطبيق الآن» بالأعلى اضغطه مباشرة، أو افتح قائمة{' '}
                  <strong className="inline-flex items-center gap-0.5 text-[#17201C] dark:text-white">
                    النقاط الثلاث <MoreVertical className="inline h-4 w-4" />
                  </strong>{' '}
                  في متصفح Chrome.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٢.</span>
                <span>
                  اختر <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٣.</span>
                <span>
                  لعمل البث ٢٤ ساعة دون توقف في الخلفية: من إعدادات الهاتف ← التطبيقات ← مِحْرَاب ← البطارية ← اختر <strong>«غير مقيد / Unrestricted»</strong>.
                </span>
              </li>
            </ol>
          )}

          {platform === 'desktop' && (
            <ol className="space-y-3 rounded-2xl border border-[#EAE6DC] bg-[#FBF9F4] p-4 text-sm leading-relaxed text-[#425049] dark:border-[#212E29] dark:bg-[#0E1613] dark:text-[#C4CEC8]">
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">١.</span>
                <span>
                  في متصفح <strong>Google Chrome</strong> أو <strong>Microsoft Edge</strong> اضغط على أيقونة التثبيت{' '}
                  <Download className="inline h-4 w-4 text-[#0F5C46] dark:text-[#2D9F7C]" /> في طرف شريط العنوان بالأعلى.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-bold text-[#0F5C46] dark:text-[#2D9F7C]">٢.</span>
                <span>اضغط <strong>«تثبيت / Install»</strong> ليصبح «مِحْرَاب» نافذة مستقلة على سطح المكتب تعمل طوال اليوم.</span>
              </li>
            </ol>
          )}
        </div>

        {/* Footer with "Don't show again" checkbox */}
        <div className="flex flex-col gap-3 border-t border-[#F0EDE5] bg-[#F7F5F0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E2B26] dark:bg-[#0F1714]">
          <button
            type="button"
            onClick={() => setDontShowAgain((v) => !v)}
            role="checkbox"
            aria-checked={dontShowAgain}
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-[#425049] dark:text-[#C4CEC8] cursor-pointer"
          >
            {dontShowAgain ? (
              <CheckSquare className="h-4 w-4 text-[#0F5C46] dark:text-[#2D9F7C]" />
            ) : (
              <Square className="h-4 w-4 text-[#78857E]" />
            )}
            <span>عدم إظهار هذه الشاشة مرة أخرى</span>
          </button>

          <button
            type="button"
            onClick={() => onClose(dontShowAgain)}
            className="min-h-[44px] rounded-xl bg-[#0F5C46] px-6 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
          >
            متابعة إلى التطبيق
          </button>
        </div>
      </div>
    </div>
  );
};
