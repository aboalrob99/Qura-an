import React from 'react';
import { Radio } from 'lucide-react';
import type { AppTab } from '../types/quran';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onStart24h: () => void;
  isPlaying: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'reciters', label: 'القراء' },
  { id: 'mushaf', label: 'المصحف' },
  { id: 'adhkar', label: 'الأذكار والختمة' },
  { id: 'radios', label: 'البث المباشر' },
  { id: 'collection', label: 'مجموعتي' },
  { id: 'background', label: 'الخلفية والتثبيت' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onTabChange,
  onStart24h,
  isPlaying,
}) => {
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const showInstallInHeader = !isInstalled && (isInstallable || isIOS);

  return (
    <header className="border-b border-[#E4DFD3] bg-[#F7F5F0]/95 backdrop-blur-md dark:border-[#212E29] dark:bg-[#0B110F]/95 md:sticky md:top-0 md:z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('reciters')}
          className="font-quran text-2xl font-bold tracking-tight text-[#0F5C46] dark:text-[#2D9F7C] whitespace-nowrap shrink-0 cursor-pointer"
        >
          مِحْرَاب
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-tour-id={`tour-tab-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#0F5C46] dark:text-[#2D9F7C]'
                    : 'text-[#526059] hover:text-[#17201C] dark:text-[#9AA8A0] dark:hover:text-[#EEF2EF]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-[#0F5C46] dark:bg-[#2D9F7C]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {showInstallInHeader ? (
            <PWAInstallButton variant="header" />
          ) : (
            <button
              type="button"
              onClick={onStart24h}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F5C46] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B4635] dark:bg-[#2D9F7C] dark:text-[#0B110F] dark:hover:bg-[#258769] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              <span>{isPlaying ? 'قيد البث المتواصل' : 'تشغيل ٢٤ ساعة'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile inline navigation row (non-fixed so mobile sticky footprint stays minimal) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-[#E4DFD3] px-3 py-1.5 dark:border-[#212E29]"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-tour-id={`tour-tab-${item.id}`}
              onClick={() => onTabChange(item.id)}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0F5C46] text-white dark:bg-[#2D9F7C] dark:text-[#0B110F]'
                  : 'text-[#526059] hover:bg-[#EFECE4] dark:text-[#9AA8A0] dark:hover:bg-[#16211D]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
