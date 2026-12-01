import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FALLBACK_SYNCED_RECITER,
  fetchSyncedSurahAudio,
  resolveSyncedReciterConfig,
  type SyncedReciterOption,
  type SyncedSurahAudioData,
} from '../data/quranTimings';

interface UseSyncedSurahAudioProps {
  isOpen: boolean;
  surahId: number;
  reciterId: number;
  moshafId: number;
  reciterName: string;
  totalAyahs: number;
  onBeforePlay: () => void;
  onAyahChange?: (ayahNumber: number) => void;
}

export function useSyncedSurahAudio({
  isOpen,
  surahId,
  reciterId,
  moshafId,
  reciterName,
  totalAyahs,
  onBeforePlay,
  onAyahChange,
}: UseSyncedSurahAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const pauseCountdownRef = useRef<number | null>(null);

  const [useFallbackReciter, setUseFallbackReciter] = useState(false);
  const [syncedData, setSyncedData] = useState<SyncedSurahAudioData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAyah, setActiveAyah] = useState(1);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);

  // Hifz repeat & pause settings
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(totalAyahs);
  const [ayahRepeatTarget, setAyahRepeatTarget] = useState(1);
  const [currentRepeat, setCurrentRepeat] = useState(1);
  const [repeatRangeLoop, setRepeatRangeLoop] = useState(false);
  const [pauseSeconds, setPauseSeconds] = useState(0);
  const [pauseRemaining, setPauseRemaining] = useState<number | null>(null);
  const [singleShotAyah, setSingleShotAyah] = useState<number | null>(null);

  const matchedConfig = resolveSyncedReciterConfig(reciterId, moshafId, reciterName);
  const activeConfig: SyncedReciterOption =
    useFallbackReciter || !matchedConfig ? FALLBACK_SYNCED_RECITER : matchedConfig;
  const isUsingFallback = !matchedConfig || useFallbackReciter;

  const stateRef = useRef({
    syncedData,
    activeAyah,
    rangeStart,
    rangeEnd,
    ayahRepeatTarget,
    currentRepeat,
    repeatRangeLoop,
    pauseSeconds,
    isPlaying,
    singleShotAyah,
  });

  useEffect(() => {
    stateRef.current = {
      syncedData,
      activeAyah,
      rangeStart,
      rangeEnd,
      ayahRepeatTarget,
      currentRepeat,
      repeatRangeLoop,
      pauseSeconds,
      isPlaying,
      singleShotAyah,
    };
  }, [
    syncedData,
    activeAyah,
    rangeStart,
    rangeEnd,
    ayahRepeatTarget,
    currentRepeat,
    repeatRangeLoop,
    pauseSeconds,
    isPlaying,
    singleShotAyah,
  ]);

  const clearTimers = useCallback(() => {
    if (pauseTimerRef.current) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (pauseCountdownRef.current) {
      window.clearInterval(pauseCountdownRef.current);
      pauseCountdownRef.current = null;
    }
    setPauseRemaining(null);
  }, []);

  const stop = useCallback(() => {
    clearTimers();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setActiveWordIndex(null);
    setSingleShotAyah(null);
  }, [clearTimers]);

  // Reset range when surah changes
  useEffect(() => {
    setRangeStart(1);
    setRangeEnd(totalAyahs);
    setActiveAyah(1);
    setCurrentRepeat(1);
    setActiveWordIndex(null);
    setSingleShotAyah(null);
  }, [surahId, totalAyahs]);

  // Reset fallback toggle when opening for a new reciter
  useEffect(() => {
    setUseFallbackReciter(false);
  }, [reciterId, moshafId]);

  // Load timings when modal opens
  useEffect(() => {
    if (!isOpen) {
      stop();
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    void fetchSyncedSurahAudio(activeConfig, surahId)
      .then((data) => {
        if (!active) return;
        setSyncedData(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('تعذر تحميل التلاوة المتزامنة — تحقق من الاتصال بالإنترنت.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, surahId, activeConfig.quranComId, activeConfig.alquranCloudEdition, stop]);

  const playAyahInternal = useCallback(
    async (ayahNum: number, repeatIteration: number, singleShot = false) => {
      const data = stateRef.current.syncedData;
      const audio = audioRef.current;
      if (!data || !audio) return;

      clearTimers();
      onBeforePlay();

      setActiveAyah(ayahNum);
      setCurrentRepeat(repeatIteration);
      setSingleShotAyah(singleShot ? ayahNum : null);
      setActiveWordIndex(null);
      onAyahChange?.(ayahNum);

      if (data.sourceType === 'chapter_segments' && data.chapterAudioUrl) {
        const timing = data.timings.find((t) => t.ayahNumber === ayahNum);
        if (!timing) return;
        const targetSec = timing.startMs / 1000;
        const needsNewSrc = audio.src !== data.chapterAudioUrl;
        if (needsNewSrc) {
          audio.src = data.chapterAudioUrl;
          audio.load();
        }
        if (audio.readyState >= 1) {
          audio.currentTime = targetSec;
        } else {
          const onLoaded = () => {
            audio.currentTime = targetSec;
          };
          audio.addEventListener('loadedmetadata', onLoaded, { once: true });
        }
        try {
          await audio.play();
          if (Math.abs(audio.currentTime - targetSec) > 0.6 && audio.readyState >= 1) {
            audio.currentTime = targetSec;
          }
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      } else if (data.sourceType === 'ayah_files' && data.ayahAudioUrls) {
        const ayahUrl = data.ayahAudioUrls[ayahNum];
        if (!ayahUrl) return;
        audio.src = ayahUrl;
        audio.load();
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [clearTimers, onBeforePlay, onAyahChange]
  );

  // Advance logic after an ayah finishes playing
  const handleAyahFinished = useCallback(() => {
    const st = stateRef.current;
    const audio = audioRef.current;
    if (!audio) return;

    if (st.singleShotAyah !== null) {
      audio.pause();
      setIsPlaying(false);
      setSingleShotAyah(null);
      setActiveWordIndex(null);
      return;
    }

    const proceedToNext = () => {
      const cur = stateRef.current;
      if (cur.currentRepeat < cur.ayahRepeatTarget) {
        void playAyahInternal(cur.activeAyah, cur.currentRepeat + 1);
        return;
      }

      if (cur.activeAyah < cur.rangeEnd) {
        void playAyahInternal(cur.activeAyah + 1, 1);
        return;
      }

      if (cur.repeatRangeLoop) {
        void playAyahInternal(cur.rangeStart, 1);
        return;
      }

      audio.pause();
      setIsPlaying(false);
      setActiveWordIndex(null);
    };

    if (st.pauseSeconds > 0) {
      audio.pause();
      setActiveWordIndex(null);
      let remaining = st.pauseSeconds;
      setPauseRemaining(remaining);

      pauseCountdownRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          setPauseRemaining(remaining);
        }
      }, 1000);

      pauseTimerRef.current = window.setTimeout(() => {
        clearTimers();
        proceedToNext();
      }, st.pauseSeconds * 1000);
    } else {
      proceedToNext();
    }
  }, [clearTimers, playAyahInternal]);

  // Setup persistent audio element & high-resolution timeupdate/RAF sync
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    const onEnded = () => {
      handleAyahFinished();
    };

    const onTimeUpdate = () => {
      const st = stateRef.current;
      if (!st.syncedData || st.syncedData.sourceType !== 'chapter_segments') return;
      if (audio.paused) return;

      const ms = audio.currentTime * 1000;
      const currentTiming = st.syncedData.timings.find((t) => t.ayahNumber === st.activeAyah);
      if (!currentTiming) return;

      // Check if we crossed end of current ayah
      if (ms >= currentTiming.endMs - 60) {
        // If repeating same ayah, pausing between ayahs, single-shotting, or looping range boundary:
        const needsCustomBoundary =
          st.singleShotAyah !== null ||
          st.currentRepeat < st.ayahRepeatTarget ||
          st.pauseSeconds > 0 ||
          st.activeAyah >= st.rangeEnd;

        if (needsCustomBoundary) {
          handleAyahFinished();
          return;
        } else {
          // Smooth continuous advance to next ayah without audio pause
          const nextAyah = st.activeAyah + 1;
          setActiveAyah(nextAyah);
          setCurrentRepeat(1);
          onAyahChange?.(nextAyah);
        }
      }

      // Word-level segment highlight
      if (currentTiming.segments.length > 0) {
        const seg = currentTiming.segments.find((s) => ms >= s.startMs && ms <= s.endMs);
        if (seg) {
          setActiveWordIndex(seg.wordIndex);
        }
      }
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);

    return () => {
      clearTimers();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.pause();
    };
  }, [clearTimers, handleAyahFinished, onAyahChange]);

  // Smooth 60fps animation-frame check when playing chapter_segments for crisp word highlight
  useEffect(() => {
    if (!isPlaying || syncedData?.sourceType !== 'chapter_segments') return;
    let rafId = 0;

    const tick = () => {
      const audio = audioRef.current;
      const st = stateRef.current;
      if (audio && !audio.paused && st.syncedData) {
        const ms = audio.currentTime * 1000;
        const timing = st.syncedData.timings.find((t) => t.ayahNumber === st.activeAyah);
        if (timing && timing.segments.length > 0) {
          const seg = timing.segments.find((s) => ms >= s.startMs && ms <= s.endMs);
          if (seg) {
            setActiveWordIndex(seg.wordIndex);
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, syncedData?.sourceType]);

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !syncedData) return;

    if (pauseRemaining !== null) {
      clearTimers();
      setIsPlaying(false);
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (!audio.src || audio.ended) {
      const startFrom =
        activeAyah >= rangeStart && activeAyah <= rangeEnd ? activeAyah : rangeStart;
      await playAyahInternal(startFrom, 1);
      return;
    }

    onBeforePlay();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, [
    syncedData,
    pauseRemaining,
    isPlaying,
    activeAyah,
    rangeStart,
    rangeEnd,
    clearTimers,
    playAyahInternal,
    onBeforePlay,
  ]);

  const playFromAyah = useCallback(
    (ayahNum: number) => {
      const clamped = Math.max(1, Math.min(ayahNum, totalAyahs));
      void playAyahInternal(clamped, 1, false);
    },
    [playAyahInternal, totalAyahs]
  );

  const playSingleAyahOnce = useCallback(
    (ayahNum: number) => {
      const clamped = Math.max(1, Math.min(ayahNum, totalAyahs));
      void playAyahInternal(clamped, 1, true);
    },
    [playAyahInternal, totalAyahs]
  );

  return {
    activeConfig,
    isUsingFallback,
    useFallbackReciter,
    setUseFallbackReciter,
    supportsWordSync: Boolean(syncedData?.supportsWordSync),
    loading,
    error,
    isPlaying,
    activeAyah,
    activeWordIndex,
    rangeStart,
    rangeEnd,
    setRangeStart,
    setRangeEnd,
    ayahRepeatTarget,
    setAyahRepeatTarget,
    currentRepeat,
    repeatRangeLoop,
    setRepeatRangeLoop,
    pauseSeconds,
    setPauseSeconds,
    pauseRemaining,
    togglePlayPause,
    playFromAyah,
    playSingleAyahOnce,
    stop,
  };
}
