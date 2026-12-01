import { useCallback, useEffect, useState } from 'react';

export type HifzStatus = 'none' | 'learning' | 'reviewing' | 'mastered';

export interface SurahHifzRecord {
  surahId: number;
  status: HifzStatus;
  lastAyah: number;
  updatedAt: number;
}

const HIFZ_JOURNAL_KEY = 'mihrab_hifz_journal_v1';

export function useHifzProgress() {
  const [records, setRecords] = useState<Record<number, SurahHifzRecord>>(() => {
    try {
      const raw = localStorage.getItem(HIFZ_JOURNAL_KEY);
      return raw ? (JSON.parse(raw) as Record<number, SurahHifzRecord>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HIFZ_JOURNAL_KEY, JSON.stringify(records));
    } catch {
      // ignore storage quota errors
    }
  }, [records]);

  const setSurahStatus = useCallback((surahId: number, status: HifzStatus) => {
    setRecords((prev) => {
      const existing = prev[surahId];
      return {
        ...prev,
        [surahId]: {
          surahId,
          status,
          lastAyah: existing?.lastAyah || 1,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const updateLastAyah = useCallback((surahId: number, ayahNumber: number) => {
    setRecords((prev) => {
      const existing = prev[surahId];
      if (existing && existing.lastAyah === ayahNumber) return prev;
      return {
        ...prev,
        [surahId]: {
          surahId,
          status: existing?.status || 'none',
          lastAyah: ayahNumber,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const getRecord = useCallback(
    (surahId: number): SurahHifzRecord => {
      return (
        records[surahId] || {
          surahId,
          status: 'none',
          lastAyah: 1,
          updatedAt: 0,
        }
      );
    },
    [records]
  );

  const activeSurahs = Object.values(records)
    .filter((r) => r.status !== 'none')
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return {
    records,
    activeSurahs,
    getRecord,
    setSurahStatus,
    updateLastAyah,
  };
}
