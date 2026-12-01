import { useEffect, useRef, useState } from 'react';
import type { DailyScheduleConfig } from '../types/quran';

const SCHEDULE_KEY = 'mihrab_daily_schedule_v1';
const LAST_FIRED_KEY = 'mihrab_schedule_last_fired_v1';

const DEFAULT_CONFIG: DailyScheduleConfig = {
  morningAdhkar: { enabled: false, time: '05:30' },
  eveningAdhkar: { enabled: false, time: '16:30' },
  khatmahResume: { enabled: false, time: '07:00' },
  notificationsEnabled: false,
};

export type ScheduleTriggerType = 'morningAdhkar' | 'eveningAdhkar' | 'khatmahResume';

interface UseAdhkarSchedulerProps {
  onTrigger: (type: ScheduleTriggerType) => void;
}

export function useAdhkarScheduler({ onTrigger }: UseAdhkarSchedulerProps) {
  const [config, setConfig] = useState<DailyScheduleConfig>(() => {
    try {
      const raw = localStorage.getItem(SCHEDULE_KEY);
      return raw ? { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<DailyScheduleConfig>) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [lastTriggeredNotice, setLastTriggeredNotice] = useState<string | null>(null);
  const onTriggerRef = useRef(onTrigger);
  useEffect(() => {
    onTriggerRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    try {
      localStorage.setItem(SCHEDULE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  const sendNotification = (title: string, body: string) => {
    if (!config.notificationsEnabled) return;
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
        });
      } catch {
        // ignore notification errors
      }
    }
  };

  const triggerNow = (type: ScheduleTriggerType) => {
    const labels: Record<ScheduleTriggerType, { title: string; body: string }> = {
      morningAdhkar: {
        title: 'مِحْرَاب — أذكار الصباح',
        body: 'بدأ الآن بث أذكار الصباح تلقائياً حسب جدولك اليومي.',
      },
      eveningAdhkar: {
        title: 'مِحْرَاب — أذكار المساء',
        body: 'بدأ الآن بث أذكار المساء تلقائياً حسب جدولك اليومي.',
      },
      khatmahResume: {
        title: 'مِحْرَاب — الختمة المتواصلة',
        body: 'تم الانتقال تلقائياً إلى تلاوة الختمة المتواصلة.',
      },
    };

    const meta = labels[type];
    setLastTriggeredNotice(meta.body);
    sendNotification(meta.title, meta.body);
    onTriggerRef.current(type);
  };

  useEffect(() => {
    const checkSchedule = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

      let firedMap: Record<string, string> = {};
      try {
        const raw = localStorage.getItem(LAST_FIRED_KEY);
        firedMap = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      } catch {
        firedMap = {};
      }

      const rules: ScheduleTriggerType[] = ['morningAdhkar', 'eveningAdhkar', 'khatmahResume'];
      for (const ruleKey of rules) {
        const rule = config[ruleKey];
        if (rule.enabled && rule.time === currentHHMM && firedMap[ruleKey] !== todayKey) {
          firedMap[ruleKey] = todayKey;
          try {
            localStorage.setItem(LAST_FIRED_KEY, JSON.stringify(firedMap));
          } catch {
            // ignore
          }
          triggerNow(ruleKey);
        }
      }
    };

    const interval = window.setInterval(checkSchedule, 15_000);
    checkSchedule();
    return () => window.clearInterval(interval);
  }, [config]);

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'granted') {
      setConfig((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
      return true;
    }
    const perm = await Notification.requestPermission();
    const granted = perm === 'granted';
    setConfig((prev) => ({ ...prev, notificationsEnabled: granted }));
    return granted;
  };

  return {
    config,
    setConfig,
    lastTriggeredNotice,
    dismissNotice: () => setLastTriggeredNotice(null),
    triggerNow,
    requestNotifications,
    notificationsSupported: typeof Notification !== 'undefined',
  };
}
