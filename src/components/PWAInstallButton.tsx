import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'panel') {
      return (
        <div className="rounded-xl border border-[#0F5C46]/25 bg-[#0F5C46]/5 px-4 py-3 text-sm text-[#0F5C46] dark:border-[#2D9F7C]/30 dark:bg-[#2D9F7C]/10 dark:text-[#6EE7B7]">
          التطبيق مثبت بالفعل ويعمل بوضع التطبيق المستقل (Standalone) لدعم التشغيل في الخلفية.
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'header'
            ? 'inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F5C46] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F5C46] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'header'
              ? 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8D2C5] bg-white px-4 py-2 text-xs font-medium text-[#17201C] transition-colors hover:bg-[#EFECE4] dark:border-[#26342E] dark:bg-[#131C19] dark:text-[#EEF2EF] dark:hover:bg-[#1A2622] whitespace-nowrap shrink-0 cursor-pointer'
              : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F5C46] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>تثبيت على آيفون</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-[#E4DFD3] bg-[#FFFFFF] p-6 shadow-xl dark:border-[#212E29] dark:bg-[#131C19]">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-quran text-xl font-bold text-[#17201C] dark:text-[#EEF2EF]">
                  تثبيت مِحْرَاب على iPhone و iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#5D6B64] hover:bg-[#EFECE4] dark:text-[#9AA8A0] dark:hover:bg-[#1E2B26] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#425049] dark:text-[#C4CEC8]">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-semibold text-[#0F5C46] dark:text-[#2D9F7C]">١.</span>
                  <span>
                    اضغط على زر <strong className="inline-flex items-center gap-1 font-semibold text-[#17201C] dark:text-white">المشاركة <Share className="inline h-4 w-4" /></strong> في شريط متصفح Safari بالأسفل.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-semibold text-[#0F5C46] dark:text-[#2D9F7C]">٢.</span>
                  <span>مرر للأسفل واختر <strong className="font-semibold text-[#17201C] dark:text-white">إضافة إلى الصفحة الرئيسية (Add to Home Screen)</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-semibold text-[#0F5C46] dark:text-[#2D9F7C]">٣.</span>
                  <span>افتح التطبيق من الشاشة الرئيسية لضمان استمرار التلاوة في الخلفية وعلى شاشة القفل.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#0F5C46] py-2.5 text-sm font-medium text-white hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] cursor-pointer"
              >
                فهمت
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'panel') {
    return (
      <p className="text-sm leading-relaxed text-[#5D6B64] dark:text-[#9AA8A0]">
        يمكنك تثبيت التطبيق مباشرة من قائمة المتصفح (أيقونة التثبيت في شريط العنوان أو «إضافة إلى الشاشة الرئيسية») لتشغيل التلاوة كتطبيق مستقل في الخلفية.
      </p>
    );
  }

  return null;
};
