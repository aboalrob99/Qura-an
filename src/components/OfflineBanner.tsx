import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-16 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3.5 py-2 text-xs font-medium text-[#92400E] shadow-md dark:border-[#F59E0B]/30 dark:bg-[#451A03] dark:text-[#FDE68A]"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>لا يوجد اتصال بالإنترنت — يتم عرض البيانات المحفوظة محلياً</span>
    </div>
  );
};
