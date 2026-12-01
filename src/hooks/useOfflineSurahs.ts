import { useCallback, useEffect, useState } from 'react';
import { getSurahAudioUrl } from '../data/catalog';
import { SURAHS } from '../data/surahs';
import type { DownloadedSurah, Moshaf, Reciter } from '../types/quran';

export const OFFLINE_AUDIO_CACHE = 'mihrab-offline-audio-v1';
const DOWNLOADS_META_KEY = 'mihrab_offline_downloads_v1';

export function makeDownloadKey(moshafId: number, surahId: number): string {
  return `${moshafId}-${surahId}`;
}

export async function resolvePlayableAudioUrl(remoteUrl: string): Promise<{
  src: string;
  isOfflineBlob: boolean;
}> {
  if (typeof caches === 'undefined') {
    return { src: remoteUrl, isOfflineBlob: false };
  }
  try {
    const cache = await caches.open(OFFLINE_AUDIO_CACHE);
    const cached = await cache.match(remoteUrl);
    if (cached) {
      const blob = await cached.blob();
      if (blob.size > 0) {
        return { src: URL.createObjectURL(blob), isOfflineBlob: true };
      }
    }
  } catch {
    // fallback to remote stream
  }
  return { src: remoteUrl, isOfflineBlob: false };
}

export function useOfflineSurahs() {
  const [downloads, setDownloads] = useState<DownloadedSurah[]>(() => {
    try {
      const raw = localStorage.getItem(DOWNLOADS_META_KEY);
      return raw ? (JSON.parse(raw) as DownloadedSurah[]) : [];
    } catch {
      return [];
    }
  });

  const [downloadingKeys, setDownloadingKeys] = useState<Record<string, number>>({});
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const cacheSupported = typeof caches !== 'undefined';

  useEffect(() => {
    try {
      localStorage.setItem(DOWNLOADS_META_KEY, JSON.stringify(downloads));
    } catch {
      // ignore quota errors
    }
  }, [downloads]);

  const isDownloaded = useCallback(
    (moshafId: number, surahId: number) => {
      const key = makeDownloadKey(moshafId, surahId);
      return downloads.some((d) => d.key === key);
    },
    [downloads]
  );

  const downloadSurah = useCallback(
    async (reciter: Reciter, moshaf: Moshaf, surahId: number) => {
      if (!cacheSupported) {
        setDownloadError('متصفحك لا يدعم التخزين المحلي للملفات الصوتية.');
        return false;
      }

      const key = makeDownloadKey(moshaf.id, surahId);
      if (downloadingKeys[key] !== undefined) return false;

      const url = getSurahAudioUrl(moshaf.server, surahId);
      const surahName = SURAHS.find((s) => s.id === surahId)?.name || `رقم ${surahId}`;

      setDownloadError(null);
      setDownloadingKeys((prev) => ({ ...prev, [key]: 0 }));

      try {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error('تعذر تحميل الملف الصوتي');
        }

        const total = Number(res.headers.get('content-length') || 0);
        let blob: Blob;

        if (res.body && total > 0) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              received += value.length;
              const pct = Math.min(99, Math.round((received / total) * 100));
              setDownloadingKeys((prev) => ({ ...prev, [key]: pct }));
            }
          }

          blob = new Blob(chunks as BlobPart[], { type: res.headers.get('content-type') || 'audio/mpeg' });
        } else {
          blob = await res.blob();
        }

        const cache = await caches.open(OFFLINE_AUDIO_CACHE);
        await cache.put(
          url,
          new Response(blob, {
            status: 200,
            headers: { 'Content-Type': blob.type || 'audio/mpeg' },
          })
        );

        const entry: DownloadedSurah = {
          key,
          reciterId: reciter.id,
          reciterName: reciter.name,
          moshafId: moshaf.id,
          moshafName: moshaf.name,
          surahId,
          surahName,
          url,
          sizeBytes: blob.size,
          savedAt: Date.now(),
        };

        setDownloads((prev) => [entry, ...prev.filter((d) => d.key !== key)]);
        return true;
      } catch {
        setDownloadError(`تعذر تنزيل سورة ${surahName} — تحقق من الاتصال بالإنترنت.`);
        return false;
      } finally {
        setDownloadingKeys((prev) => {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
      }
    },
    [cacheSupported, downloadingKeys]
  );

  const removeDownload = useCallback(async (item: DownloadedSurah) => {
    try {
      if (typeof caches !== 'undefined') {
        const cache = await caches.open(OFFLINE_AUDIO_CACHE);
        await cache.delete(item.url);
      }
    } catch {
      // ignore
    }
    setDownloads((prev) => prev.filter((d) => d.key !== item.key));
  }, []);

  const clearAllDownloads = useCallback(async () => {
    try {
      if (typeof caches !== 'undefined') {
        await caches.delete(OFFLINE_AUDIO_CACHE);
      }
    } catch {
      // ignore
    }
    setDownloads([]);
  }, []);

  const totalSizeBytes = downloads.reduce((acc, d) => acc + (d.sizeBytes || 0), 0);

  return {
    downloads,
    downloadingKeys,
    downloadError,
    cacheSupported,
    totalSizeBytes,
    isDownloaded,
    downloadSurah,
    removeDownload,
    clearAllDownloads,
  };
}
