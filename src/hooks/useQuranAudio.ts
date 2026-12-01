import { useCallback, useEffect, useRef, useState } from 'react';
import { getSurahAudioUrl } from '../data/catalog';
import { SURAHS } from '../data/surahs';
import type { Moshaf, PlaybackMode, RadioStation, Reciter, SleepTimerMode } from '../types/quran';
import { resolvePlayableAudioUrl } from './useOfflineSurahs';

const STORAGE_KEY = 'mihrab_player_state_v1';

interface SavedPlayerState {
  reciterId: number;
  moshafId: number;
  surahId: number;
  mode: PlaybackMode;
  volume: number;
  playbackRate: number;
  radioId?: number;
}

interface UseQuranAudioParams {
  reciters: Reciter[];
  radios: RadioStation[];
  collectionReciterIds: number[];
}

export function useQuranAudio({ reciters, radios, collectionReciterIds }: UseQuranAudioParams) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<HTMLAudioElement | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const currentRemoteUrlRef = useRef<string | null>(null);
  const retryCountRef = useRef(0);

  // Load initial saved preferences
  const loadSaved = (): Partial<SavedPlayerState> => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<SavedPlayerState>) : {};
    } catch {
      return {};
    }
  };

  const saved = useRef(loadSaved());

  const [currentReciter, setCurrentReciter] = useState<Reciter>(() => {
    const found = reciters.find((r) => r.id === saved.current.reciterId);
    return found || reciters[0];
  });

  const [currentMoshaf, setCurrentMoshaf] = useState<Moshaf>(() => {
    const rec = reciters.find((r) => r.id === saved.current.reciterId) || reciters[0];
    return rec.moshaf.find((m) => m.id === saved.current.moshafId) || rec.moshaf[0];
  });

  const [currentSurahId, setCurrentSurahId] = useState<number>(saved.current.surahId || 1);
  const [currentRadio, setCurrentRadio] = useState<RadioStation>(() => {
    return radios.find((r) => r.id === saved.current.radioId) || radios[0];
  });

  const [mode, setMode] = useState<PlaybackMode>(saved.current.mode || 'khatmah');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(saved.current.volume ?? 0.9);
  const [playbackRate, setPlaybackRate] = useState(saved.current.playbackRate ?? 1);
  const [wakeLockEnabled, setWakeLockEnabled] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<SleepTimerMode>({ type: 'off' });
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  const mediaSessionSupported =
    typeof navigator !== 'undefined' && 'mediaSession' in navigator;
  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  // Keep refs of latest state for audio event callbacks
  const stateRef = useRef({
    mode,
    currentReciter,
    currentMoshaf,
    currentSurahId,
    currentRadio,
    reciters,
    collectionReciterIds,
    sleepTimer,
    isPlaying,
  });

  useEffect(() => {
    stateRef.current = {
      mode,
      currentReciter,
      currentMoshaf,
      currentSurahId,
      currentRadio,
      reciters,
      collectionReciterIds,
      sleepTimer,
      isPlaying,
    };
  }, [
    mode,
    currentReciter,
    currentMoshaf,
    currentSurahId,
    currentRadio,
    reciters,
    collectionReciterIds,
    sleepTimer,
    isPlaying,
  ]);

  // Persist user preferences
  useEffect(() => {
    try {
      const payload: SavedPlayerState = {
        reciterId: currentReciter.id,
        moshafId: currentMoshaf.id,
        surahId: currentSurahId,
        mode,
        volume,
        playbackRate,
        radioId: currentRadio?.id,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [currentReciter.id, currentMoshaf.id, currentSurahId, mode, volume, playbackRate, currentRadio?.id]);

  // Sync currentReciter when full reciters list arrives
  useEffect(() => {
    const found = reciters.find((r) => r.id === currentReciter.id);
    if (found && found !== currentReciter) {
      setCurrentReciter(found);
      const foundMoshaf = found.moshaf.find((m) => m.id === currentMoshaf.id) || found.moshaf[0];
      setCurrentMoshaf(foundMoshaf);
    }
  }, [reciters]);

  const currentSurah = SURAHS.find((s) => s.id === currentSurahId) || SURAHS[0];

  const getNextSurahAndReciter = useCallback(
    (direction: 1 | -1) => {
      const st = stateRef.current;
      const available = st.currentMoshaf.surahList.length > 0 ? st.currentMoshaf.surahList : SURAHS.map((s) => s.id);
      const idx = available.indexOf(st.currentSurahId);
      const nextIdx =
        idx === -1
          ? 0
          : (idx + direction + available.length) % available.length;
      const nextSurahId = available[nextIdx];

      let nextReciter = st.currentReciter;
      let nextMoshaf = st.currentMoshaf;

      // In 'rotation' mode, rotate to the next reciter in user's gathered collection
      if (st.mode === 'rotation' && st.collectionReciterIds.length > 1) {
        const pool = st.reciters.filter((r) => st.collectionReciterIds.includes(r.id));
        if (pool.length > 1) {
          const recIdx = pool.findIndex((r) => r.id === st.currentReciter.id);
          const nextRecIdx =
            recIdx === -1 ? 0 : (recIdx + direction + pool.length) % pool.length;
          nextReciter = pool[nextRecIdx];
          nextMoshaf = nextReciter.moshaf[0];
          // Ensure nextSurahId is available in the rotated reciter's moshaf
          if (!nextMoshaf.surahList.includes(nextSurahId) && nextMoshaf.surahList.length > 0) {
            return {
              nextSurahId: nextMoshaf.surahList[0],
              nextReciter,
              nextMoshaf,
            };
          }
        }
      }

      return { nextSurahId, nextReciter, nextMoshaf };
    },
    []
  );

  // Update Media Session metadata & position for background / lock-screen controls
  const syncMediaSession = useCallback(() => {
    if (!mediaSessionSupported) return;

    const title =
      mode === 'radio'
        ? currentRadio?.name || `إذاعة ${currentReciter.name}`
        : `سورة ${currentSurah.name}`;

    const artist =
      mode === 'radio'
        ? 'بث مباشر متواصل ٢٤ ساعة'
        : `${currentReciter.name} · ${currentMoshaf.rewaya}`;

    const album =
      mode === 'rotation'
        ? 'مِحْرَاب — تدوير القراء ٢٤ ساعة'
        : mode === 'radio'
          ? 'مِحْرَاب — إذاعة القرآن ٢٤ ساعة'
          : 'مِحْرَاب — الختمة المتواصلة ٢٤ ساعة';

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist,
        album,
        artwork: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {
      // Ignore MediaMetadata errors on unsupported browsers
    }
  }, [mediaSessionSupported, mode, currentRadio, currentReciter, currentSurah, currentMoshaf, isPlaying]);

  useEffect(() => {
    syncMediaSession();
  }, [syncMediaSession]);

  // Core play loader (checks offline Cache Storage first)
  const loadAndPlayUrl = useCallback(async (url: string, autoPlay = true) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    setErrorMessage(null);
    setIsBuffering(true);

    const { src, isOfflineBlob } = await resolvePlayableAudioUrl(url);

    if (currentRemoteUrlRef.current !== url || isOfflineBlob) {
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
      if (isOfflineBlob) {
        activeObjectUrlRef.current = src;
      }
      currentRemoteUrlRef.current = url;
      audio.src = src;
      audio.load();
    }

    if (autoPlay) {
      try {
        await audio.play();
        retryCountRef.current = 0;
        setIsPlaying(true);
        setIsBuffering(false);
      } catch (err) {
        const error = err as DOMException;
        if (error?.name !== 'AbortError') {
          setIsPlaying(false);
          setIsBuffering(false);
          setErrorMessage('تعذر بدء الصوت تلقائياً، اضغط تشغيل للمتابعة.');
        }
      }
    }
  }, []);

  // Preload next surah for gapless 24h playback
  useEffect(() => {
    if (mode === 'radio') return;
    if (!preloadRef.current) {
      preloadRef.current = new Audio();
      preloadRef.current.preload = 'metadata';
    }
    const { nextSurahId, nextMoshaf } = getNextSurahAndReciter(1);
    const nextUrl = getSurahAudioUrl(nextMoshaf.server, nextSurahId);
    if (preloadRef.current.src !== nextUrl) {
      preloadRef.current.src = nextUrl;
    }
  }, [mode, currentReciter, currentMoshaf, currentSurahId, getNextSurahAndReciter]);

  const playSurah = useCallback(
    (reciter: Reciter, moshaf: Moshaf, surahId: number, targetMode: PlaybackMode = mode === 'radio' ? 'khatmah' : mode) => {
      setMode(targetMode);
      setCurrentReciter(reciter);
      setCurrentMoshaf(moshaf);
      setCurrentSurahId(surahId);
      setCurrentTime(0);
      setDuration(0);
      const url = getSurahAudioUrl(moshaf.server, surahId);
      void loadAndPlayUrl(url, true);
    },
    [loadAndPlayUrl, mode]
  );

  const playRadio = useCallback(
    (station: RadioStation, linkedReciter?: Reciter) => {
      setMode('radio');
      setCurrentRadio(station);
      if (linkedReciter) {
        setCurrentReciter(linkedReciter);
        setCurrentMoshaf(linkedReciter.moshaf[0]);
      }
      setCurrentTime(0);
      setDuration(0);
      void loadAndPlayUrl(station.url, true);
    },
    [loadAndPlayUrl]
  );

  const switchPlaybackMode = useCallback(
    (nextMode: PlaybackMode) => {
      if (nextMode === 'radio') {
        const reciterRadio = currentReciter.radioUrl
          ? { id: currentReciter.id, name: `إذاعة ${currentReciter.name} — ٢٤ ساعة`, url: currentReciter.radioUrl }
          : currentRadio;
        if (reciterRadio) {
          playRadio(reciterRadio, currentReciter);
          return;
        }
      }
      setMode(nextMode);
      if (mode === 'radio') {
        const url = getSurahAudioUrl(currentMoshaf.server, currentSurahId);
        void loadAndPlayUrl(url, true);
      }
    },
    [currentReciter, currentRadio, currentMoshaf, currentSurahId, mode, playRadio, loadAndPlayUrl]
  );

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.src) {
      if (mode === 'radio' && currentRadio) {
        await loadAndPlayUrl(currentRadio.url, true);
      } else {
        await loadAndPlayUrl(getSurahAudioUrl(currentMoshaf.server, currentSurahId), true);
      }
      return;
    }

    if (audio.paused) {
      setErrorMessage(null);
      setIsBuffering(true);
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setErrorMessage('تعذر استئناف التشغيل، تحقق من الاتصال.');
      } finally {
        setIsBuffering(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [mode, currentRadio, currentMoshaf, currentSurahId, loadAndPlayUrl]);

  const pauseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    if (stateRef.current.mode === 'radio') {
      const idx = radios.findIndex((r) => r.id === stateRef.current.currentRadio?.id);
      const nextStation = radios[(idx + 1 + radios.length) % radios.length];
      if (nextStation) playRadio(nextStation);
      return;
    }
    const { nextSurahId, nextReciter, nextMoshaf } = getNextSurahAndReciter(1);
    playSurah(nextReciter, nextMoshaf, nextSurahId, stateRef.current.mode);
  }, [getNextSurahAndReciter, playRadio, playSurah, radios]);

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (stateRef.current.mode !== 'radio' && audio && audio.currentTime > 5) {
      audio.currentTime = 0;
      return;
    }
    if (stateRef.current.mode === 'radio') {
      const idx = radios.findIndex((r) => r.id === stateRef.current.currentRadio?.id);
      const prevStation = radios[(idx - 1 + radios.length) % radios.length];
      if (prevStation) playRadio(prevStation);
      return;
    }
    const { nextSurahId, nextReciter, nextMoshaf } = getNextSurahAndReciter(-1);
    playSurah(nextReciter, nextMoshaf, nextSurahId, stateRef.current.mode);
  }, [getNextSurahAndReciter, playRadio, playSurah, radios]);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || stateRef.current.mode === 'radio') return;
    if (!Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  // Initialize single persistent <audio> element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    // Set initial source silently without auto-playing until user interaction
    const initUrl =
      mode === 'radio' && currentRadio
        ? currentRadio.url
        : getSurahAudioUrl(currentMoshaf.server, currentSurahId);
    audio.src = initUrl;
    audio.volume = volume;
    audio.playbackRate = playbackRate;

    const onPlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setErrorMessage(null);
    };

    const onPause = () => {
      setIsPlaying(false);
    };

    const onWaiting = () => {
      setIsBuffering(true);
    };

    const onPlaying = () => {
      setIsBuffering(false);
      retryCountRef.current = 0;
      setErrorMessage(null);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
      if (mediaSessionSupported && 'setPositionState' in navigator.mediaSession && Number.isFinite(audio.duration) && audio.duration > 0 && stateRef.current.mode !== 'radio') {
        try {
          navigator.mediaSession.setPositionState({
            duration: audio.duration,
            playbackRate: audio.playbackRate,
            position: Math.min(audio.currentTime, audio.duration),
          });
        } catch {
          // ignore
        }
      }
    };

    const onEnded = () => {
      // Check sleep timer at end of surah
      if (stateRef.current.sleepTimer.type === 'surah_end') {
        setSleepTimer({ type: 'off' });
        setIsPlaying(false);
        return;
      }

      if (stateRef.current.mode === 'radio') {
        // Reconnect continuous live radio stream if stream chunk ended
        void loadAndPlayUrl(stateRef.current.currentRadio.url, true);
        return;
      }

      // 24-hour continuous Khatmah or Reciter Rotation
      const { nextSurahId, nextReciter, nextMoshaf } = getNextSurahAndReciter(1);
      setCurrentReciter(nextReciter);
      setCurrentMoshaf(nextMoshaf);
      setCurrentSurahId(nextSurahId);
      setCurrentTime(0);
      const nextUrl = getSurahAudioUrl(nextMoshaf.server, nextSurahId);
      void loadAndPlayUrl(nextUrl, true);
    };

    const onErrorOrStalled = () => {
      if (!stateRef.current.isPlaying) return;
      if (retryCountRef.current >= 4) {
        setIsBuffering(false);
        setErrorMessage('انقطع البث مؤقتاً، يرجى التحقق من الشبكة وإعادة المحاولة.');
        return;
      }
      const delay = Math.min(8000, 1500 * Math.pow(2, retryCountRef.current));
      retryCountRef.current += 1;
      setIsBuffering(true);
      reconnectTimerRef.current = window.setTimeout(() => {
        const targetUrl =
          stateRef.current.mode === 'radio'
            ? stateRef.current.currentRadio.url
            : getSurahAudioUrl(stateRef.current.currentMoshaf.server, stateRef.current.currentSurahId);
        const resumeAt = stateRef.current.mode === 'radio' ? 0 : audio.currentTime;
        audio.src = targetUrl;
        audio.load();
        if (resumeAt > 0) {
          audio.currentTime = resumeAt;
        }
        void audio.play().catch(() => {});
      }, delay);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onErrorOrStalled);

    return () => {
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onErrorOrStalled);
      audio.pause();
    };
  }, []);

  // Sync volume & playback rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = mode === 'radio' ? 1 : playbackRate;
    }
  }, [playbackRate, mode]);

  // Register Media Session lock-screen & headphone hardware handlers
  useEffect(() => {
    if (!mediaSessionSupported) return;

    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => { void togglePlayPause(); }],
      ['pause', () => { void togglePlayPause(); }],
      ['previoustrack', handlePrev],
      ['nexttrack', handleNext],
      ['seekbackward', (details) => {
        const offset = details.seekOffset || 10;
        if (audioRef.current && stateRef.current.mode !== 'radio') {
          seekTo(audioRef.current.currentTime - offset);
        }
      }],
      ['seekforward', (details) => {
        const offset = details.seekOffset || 10;
        if (audioRef.current && stateRef.current.mode !== 'radio') {
          seekTo(audioRef.current.currentTime + offset);
        }
      }],
      ['seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          seekTo(details.seekTime);
        }
      }],
    ];

    for (const [action, handler] of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Some browsers don't support all action handlers
      }
    }

    return () => {
      for (const [action] of actions) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // ignore
        }
      }
    };
  }, [mediaSessionSupported, togglePlayPause, handlePrev, handleNext, seekTo]);

  // Screen Wake Lock manager
  const requestWakeLock = useCallback(async () => {
    if (!wakeLockSupported) return;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener('release', () => {
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, [wakeLockSupported]);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }
  }, []);

  useEffect(() => {
    if (wakeLockEnabled && isPlaying) {
      void requestWakeLock();
    } else {
      void releaseWakeLock();
    }
  }, [wakeLockEnabled, isPlaying, requestWakeLock, releaseWakeLock]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && wakeLockEnabled && isPlaying) {
        void requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [wakeLockEnabled, isPlaying, requestWakeLock]);

  // Sleep Timer countdown
  useEffect(() => {
    if (sleepTimer.type !== 'minutes') {
      setSleepRemainingSec(null);
      return;
    }

    const update = () => {
      const diff = Math.max(0, Math.ceil((sleepTimer.endsAt - Date.now()) / 1000));
      setSleepRemainingSec(diff);
      if (diff <= 0) {
        audioRef.current?.pause();
        setIsPlaying(false);
        setSleepTimer({ type: 'off' });
      }
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [sleepTimer]);

  const setSleepMinutes = useCallback((minutes: number) => {
    if (minutes <= 0) {
      setSleepTimer({ type: 'off' });
    } else {
      setSleepTimer({ type: 'minutes', minutes, endsAt: Date.now() + minutes * 60_000 });
    }
  }, []);

  return {
    currentReciter,
    currentMoshaf,
    currentSurah,
    currentSurahId,
    currentRadio,
    mode,
    isPlaying,
    isBuffering,
    errorMessage,
    currentTime,
    duration,
    volume,
    playbackRate,
    wakeLockEnabled,
    wakeLockActive,
    wakeLockSupported,
    mediaSessionSupported,
    sleepTimer,
    sleepRemainingSec,
    setVolume,
    setPlaybackRate,
    setWakeLockEnabled,
    setSleepTimer,
    setSleepMinutes,
    playSurah,
    playRadio,
    switchPlaybackMode,
    togglePlayPause,
    pauseAudio,
    handleNext,
    handlePrev,
    seekTo,
    getNextPreview: () => getNextSurahAndReciter(1),
  };
}
