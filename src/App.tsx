import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AdhkarKhatmahView } from './components/AdhkarKhatmahView';
import { BackgroundGuideView } from './components/BackgroundGuideView';
import { FeatureTourOverlay } from './components/FeatureTourOverlay';
import { HeroSection } from './components/HeroSection';
import { InstallOnboardingModal } from './components/InstallOnboardingModal';
import { LiveRadioStations } from './components/LiveRadioStations';
import { MushafHubView } from './components/MushafHubView';
import { MyCollectionView } from './components/MyCollectionView';
import { OfflineBanner } from './components/OfflineBanner';
import { PersistentPlayer } from './components/PersistentPlayer';
import { RecitersDirectory } from './components/RecitersDirectory';
import { SurahReaderModal } from './components/SurahReaderModal';
import { TopNav } from './components/TopNav';
import { FEATURED_RADIOS, FEATURED_RECITERS, fetchFullQuranCatalog } from './data/catalog';
import { useAdhkarScheduler, type ScheduleTriggerType } from './hooks/useAdhkarScheduler';
import { useHifzProgress } from './hooks/useHifzProgress';
import { makeDownloadKey, useOfflineSurahs } from './hooks/useOfflineSurahs';
import { useQuranAudio } from './hooks/useQuranAudio';
import type { AppTab, DownloadedSurah, Moshaf, RadioStation, Reciter } from './types/quran';

const COLLECTION_KEY = 'mihrab_collection_ids_v1';
const CUSTOM_RECITERS_KEY = 'mihrab_custom_reciters_v1';
const THEME_KEY = 'mihrab_theme_v1';
const HIDE_INSTALL_GUIDE_KEY = 'mihrab_hide_install_guide_v1';
const TOUR_COMPLETED_KEY = 'mihrab_tour_completed_v1';

const DEFAULT_COLLECTION_IDS = [123, 51, 112, 118, 102, 92, 217, 137];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('reciters');
  const [apiReciters, setApiReciters] = useState<Reciter[]>(FEATURED_RECITERS);
  const [radios, setRadios] = useState<RadioStation[]>(FEATURED_RADIOS);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [readerState, setReaderState] = useState<{
    isOpen: boolean;
    reciter?: Reciter;
    moshaf?: Moshaf;
    surahId?: number;
    initialTab?: 'read' | 'hifz' | 'test';
  }>({ isOpen: false });

  const [showInstallModal, setShowInstallModal] = useState<boolean>(() => {
    try {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      if (isStandalone) return false;
      return localStorage.getItem(HIDE_INSTALL_GUIDE_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  const [showTour, setShowTour] = useState<boolean>(() => {
    try {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      const installHidden =
        isStandalone || localStorage.getItem(HIDE_INSTALL_GUIDE_KEY) === 'true';
      return installHidden && localStorage.getItem(TOUR_COMPLETED_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [customReciters, setCustomReciters] = useState<Reciter[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_RECITERS_KEY);
      return raw ? (JSON.parse(raw) as Reciter[]) : [];
    } catch {
      return [];
    }
  });

  const [collectionIds, setCollectionIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(COLLECTION_KEY);
      return raw ? (JSON.parse(raw) as number[]) : DEFAULT_COLLECTION_IDS;
    } catch {
      return DEFAULT_COLLECTION_IDS;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(COLLECTION_KEY, JSON.stringify(collectionIds));
    } catch {
      // ignore
    }
  }, [collectionIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_RECITERS_KEY, JSON.stringify(customReciters));
    } catch {
      // ignore
    }
  }, [customReciters]);

  useEffect(() => {
    let active = true;
    void fetchFullQuranCatalog().then((data) => {
      if (!active) return;
      if (data.reciters.length > 0) setApiReciters(data.reciters);
      if (data.radios.length > 0) setRadios(data.radios);
      setIsLoadingCatalog(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const allReciters = [...customReciters, ...apiReciters];

  const audio = useQuranAudio({
    reciters: allReciters,
    radios,
    collectionReciterIds: collectionIds,
  });

  const offline = useOfflineSurahs();
  const hifz = useHifzProgress();

  const handleScheduleTrigger = useCallback(
    (type: ScheduleTriggerType) => {
      if (type === 'morningAdhkar') {
        audio.playRadio({
          id: 10906,
          name: 'أذكار الصباح',
          url: 'https://backup.qurango.net/radio/athkar_sabah',
          isReciterRadio: false,
        });
      } else if (type === 'eveningAdhkar') {
        audio.playRadio({
          id: 10907,
          name: 'أذكار المساء',
          url: 'https://backup.qurango.net/radio/athkar_masa',
          isReciterRadio: false,
        });
      } else {
        audio.playSurah(audio.currentReciter, audio.currentMoshaf, audio.currentSurahId, 'khatmah');
      }
    },
    [audio]
  );

  const scheduler = useAdhkarScheduler({ onTrigger: handleScheduleTrigger });

  const handleToggleCollection = (reciterId: number) => {
    setCollectionIds((prev) =>
      prev.includes(reciterId) ? prev.filter((id) => id !== reciterId) : [...prev, reciterId]
    );
  };

  const handleMoveCollectionReciter = (reciterId: number, direction: 'up' | 'down') => {
    setCollectionIds((prev) => {
      const idx = prev.indexOf(reciterId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
      return copy;
    });
  };

  const handleAddCustomReciter = (name: string, serverUrl: string, radioUrl?: string) => {
    const id = Date.now();
    const cleanServer = serverUrl ? (serverUrl.endsWith('/') ? serverUrl : `${serverUrl}/`) : '';
    const newReciter: Reciter = {
      id,
      name,
      letter: name.charAt(0),
      radioUrl,
      isCustom: true,
      moshaf: [
        {
          id: id + 1,
          name: cleanServer ? 'مصحف مخصص - مرتل' : 'بث إذاعي مخصص',
          rewaya: cleanServer ? 'تلاوة مخصصة' : 'بث مباشر',
          server: cleanServer || 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',
          surahTotal: 114,
          surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        },
      ],
    };
    setCustomReciters((prev) => [newReciter, ...prev]);
    setCollectionIds((prev) => [id, ...prev]);

    if (radioUrl && !cleanServer) {
      audio.playRadio({ id, name: `إذاعة ${name}`, url: radioUrl }, newReciter);
    }
  };

  const handleStart24h = () => {
    if (audio.isPlaying) {
      setActiveTab('reciters');
      return;
    }
    audio.playSurah(audio.currentReciter, audio.currentMoshaf, audio.currentSurahId, 'khatmah');
  };

  const handleStartRotation24h = () => {
    const firstId = collectionIds[0];
    const firstReciter = allReciters.find((r) => r.id === firstId) || audio.currentReciter;
    audio.playSurah(
      firstReciter,
      firstReciter.moshaf[0],
      firstReciter.moshaf[0].surahList[0] || 1,
      'rotation'
    );
  };

  const resolveItemReciterAndMoshaf = (item: DownloadedSurah) => {
    const reciter = allReciters.find((r) => r.id === item.reciterId) || {
      id: item.reciterId,
      name: item.reciterName,
      letter: item.reciterName.charAt(0),
      moshaf: [
        {
          id: item.moshafId,
          name: item.moshafName,
          rewaya: item.moshafName.split(' - ')[0] || item.moshafName,
          server: item.url.replace(/\d{3}\.mp3$/, ''),
          surahTotal: 114,
          surahList: Array.from({ length: 114 }, (_, i) => i + 1),
        },
      ],
    };
    const moshaf = reciter.moshaf.find((m) => m.id === item.moshafId) || reciter.moshaf[0];
    return { reciter, moshaf };
  };

  const activeReaderReciter = readerState.reciter || audio.currentReciter;
  const activeReaderMoshaf = readerState.moshaf || audio.currentMoshaf;
  const activeReaderSurahId =
    readerState.isOpen && readerState.surahId
      ? readerState.surahId
      : audio.currentSurahId;

  const currentDownloadKey = makeDownloadKey(audio.currentMoshaf.id, audio.currentSurahId);
  const readerDownloadKey = makeDownloadKey(activeReaderMoshaf.id, activeReaderSurahId);
  const readerHifzRecord = hifz.getRecord(activeReaderSurahId);

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-24 text-[#17201C] dark:bg-[#0B110F] dark:text-[#EEF2EF]">
      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onStart24h={handleStart24h}
        isPlaying={audio.isPlaying}
      />

      <OfflineBanner />

      {(scheduler.lastTriggeredNotice || offline.downloadError) && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0F5C46]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#17201C] dark:border-[#2D9F7C]/30 dark:bg-[#131C19] dark:text-[#EEF2EF]">
            <span>{offline.downloadError || scheduler.lastTriggeredNotice}</span>
            <button
              type="button"
              onClick={scheduler.dismissNotice}
              aria-label="إغلاق التنبيه"
              className="flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg text-[#5D6B64] hover:bg-[#F7F5F0] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main>
        {activeTab === 'reciters' && (
          <>
            <HeroSection
              onStart24h={handleStart24h}
              onStartLiveRadio={() => setActiveTab('radios')}
              reciterCount={allReciters.length}
              radioCount={radios.length}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
            />
            <RecitersDirectory
              reciters={allReciters}
              isLoadingCatalog={isLoadingCatalog}
              collectionIds={collectionIds}
              onToggleCollection={handleToggleCollection}
              currentReciterId={audio.currentReciter.id}
              currentSurahId={audio.currentSurahId}
              currentMode={audio.mode}
              isPlaying={audio.isPlaying}
              onPlaySurah={audio.playSurah}
              onPlayReciterRadio={(station, reciter) => audio.playRadio(station, reciter)}
              isDownloaded={offline.isDownloaded}
              downloadingKeys={offline.downloadingKeys}
              onDownloadSurah={(rec, mos, sid) => void offline.downloadSurah(rec, mos, sid)}
              onOpenReader={(rec, mos, sid) =>
                setReaderState({ isOpen: true, reciter: rec, moshaf: mos, surahId: sid, initialTab: 'read' })
              }
            />
          </>
        )}

        {activeTab === 'mushaf' && (
          <div className="pt-6">
            <MushafHubView
              reciters={allReciters}
              selectedReciter={audio.currentReciter}
              selectedMoshaf={audio.currentMoshaf}
              hifzRecords={hifz.records}
              activeHifzRecords={hifz.activeSurahs}
              onOpenSurah={(rec, mos, sid, tab) =>
                setReaderState({ isOpen: true, reciter: rec, moshaf: mos, surahId: sid, initialTab: tab })
              }
            />
          </div>
        )}

        {activeTab === 'adhkar' && (
          <div className="pt-6">
            <AdhkarKhatmahView
              currentReciter={audio.currentReciter}
              currentSurah={audio.currentSurah}
              isPlaying={audio.isPlaying && audio.mode === 'khatmah'}
              onStartKhatmah24h={() =>
                audio.playSurah(
                  audio.currentReciter,
                  audio.currentMoshaf,
                  audio.currentSurahId,
                  'khatmah'
                )
              }
              onPlayAdhkarRadio={(station) => audio.playRadio(station)}
              scheduleConfig={scheduler.config}
              onUpdateScheduleConfig={scheduler.setConfig}
              onTriggerScheduleNow={scheduler.triggerNow}
              onToggleScheduleNotifications={() => void scheduler.requestNotifications()}
              notificationsSupported={scheduler.notificationsSupported}
            />
          </div>
        )}

        {activeTab === 'radios' && (
          <div className="pt-6">
            <LiveRadioStations
              radios={radios}
              currentRadioId={audio.currentRadio?.id}
              currentMode={audio.mode}
              isPlaying={audio.isPlaying}
              onPlayRadio={(station) => audio.playRadio(station)}
            />
          </div>
        )}

        {activeTab === 'collection' && (
          <div className="pt-6">
            <MyCollectionView
              reciters={allReciters}
              collectionIds={collectionIds}
              onMoveReciter={handleMoveCollectionReciter}
              onRemoveReciter={(id) =>
                setCollectionIds((prev) => prev.filter((item) => item !== id))
              }
              onAddCustomReciter={handleAddCustomReciter}
              onStartRotation24h={handleStartRotation24h}
              onPlaySurah={audio.playSurah}
              onPlayRadio={(station, reciter) => audio.playRadio(station, reciter)}
              currentMode={audio.mode}
              currentReciterId={audio.currentReciter.id}
              isPlaying={audio.isPlaying}
              downloads={offline.downloads}
              totalSizeBytes={offline.totalSizeBytes}
              onPlayDownloaded={(item) => {
                const { reciter, moshaf } = resolveItemReciterAndMoshaf(item);
                audio.playSurah(reciter, moshaf, item.surahId, 'khatmah');
              }}
              onRemoveDownload={(item) => void offline.removeDownload(item)}
              onClearDownloads={() => void offline.clearAllDownloads()}
              onOpenReaderForDownload={(item) => {
                const { reciter, moshaf } = resolveItemReciterAndMoshaf(item);
                setReaderState({ isOpen: true, reciter, moshaf, surahId: item.surahId });
              }}
              activeHifzRecords={hifz.activeSurahs}
              onOpenHifzReader={(surahId) =>
                setReaderState({
                  isOpen: true,
                  reciter: audio.currentReciter,
                  moshaf: audio.currentMoshaf,
                  surahId,
                })
              }
              onSetHifzStatus={(surahId, status) => hifz.setSurahStatus(surahId, status)}
            />
          </div>
        )}

        {activeTab === 'background' && (
          <div className="pt-6">
            <BackgroundGuideView
              mediaSessionSupported={audio.mediaSessionSupported}
              wakeLockSupported={audio.wakeLockSupported}
              wakeLockEnabled={audio.wakeLockEnabled}
              wakeLockActive={audio.wakeLockActive}
              onToggleWakeLock={() => audio.setWakeLockEnabled((v) => !v)}
              sleepTimer={audio.sleepTimer}
              sleepRemainingSec={audio.sleepRemainingSec}
              onSetSleepMinutes={audio.setSleepMinutes}
              onSetSleepSurahEnd={() => audio.setSleepTimer({ type: 'surah_end' })}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              scheduleConfig={scheduler.config}
              onUpdateScheduleConfig={scheduler.setConfig}
              onTriggerScheduleNow={scheduler.triggerNow}
              onToggleScheduleNotifications={() => void scheduler.requestNotifications()}
              notificationsSupported={scheduler.notificationsSupported}
              onOpenInstallGuide={() => setShowInstallModal(true)}
              onStartTour={() => {
                setActiveTab('reciters');
                setShowTour(true);
              }}
            />
          </div>
        )}
      </main>

      <InstallOnboardingModal
        isOpen={showInstallModal}
        onClose={(dontShowAgain) => {
          setShowInstallModal(false);
          if (dontShowAgain) {
            try {
              localStorage.setItem(HIDE_INSTALL_GUIDE_KEY, 'true');
            } catch {
              // ignore
            }
          }
          try {
            if (localStorage.getItem(TOUR_COMPLETED_KEY) !== 'true') {
              setActiveTab('reciters');
              setShowTour(true);
            }
          } catch {
            // ignore
          }
        }}
      />

      <FeatureTourOverlay
        isOpen={showTour}
        onFinish={() => {
          setShowTour(false);
          try {
            localStorage.setItem(TOUR_COMPLETED_KEY, 'true');
          } catch {
            // ignore
          }
        }}
      />

      <SurahReaderModal
        isOpen={readerState.isOpen}
        onClose={() => setReaderState({ isOpen: false })}
        surahId={activeReaderSurahId}
        currentReciter={activeReaderReciter}
        currentMoshaf={activeReaderMoshaf}
        initialTab={readerState.initialTab}
        onPauseMainAudio={audio.pauseAudio}
        isDownloaded={offline.isDownloaded(activeReaderMoshaf.id, activeReaderSurahId)}
        downloadProgress={offline.downloadingKeys[readerDownloadKey]}
        onDownloadSurah={() =>
          void offline.downloadSurah(activeReaderReciter, activeReaderMoshaf, activeReaderSurahId)
        }
        hifzStatus={readerHifzRecord.status}
        savedLastAyah={readerHifzRecord.lastAyah}
        onSetHifzStatus={(status) => hifz.setSurahStatus(activeReaderSurahId, status)}
        onUpdateLastAyah={(ayahNumber) => hifz.updateLastAyah(activeReaderSurahId, ayahNumber)}
      />

      <PersistentPlayer
        currentReciter={audio.currentReciter}
        currentMoshaf={audio.currentMoshaf}
        currentSurah={audio.currentSurah}
        currentRadio={audio.currentRadio}
        mode={audio.mode}
        isPlaying={audio.isPlaying}
        isBuffering={audio.isBuffering}
        errorMessage={audio.errorMessage}
        currentTime={audio.currentTime}
        duration={audio.duration}
        volume={audio.volume}
        playbackRate={audio.playbackRate}
        sleepTimer={audio.sleepTimer}
        sleepRemainingSec={audio.sleepRemainingSec}
        onTogglePlayPause={() => void audio.togglePlayPause()}
        onNext={audio.handleNext}
        onPrev={audio.handlePrev}
        onSeek={audio.seekTo}
        onVolumeChange={audio.setVolume}
        onPlaybackRateChange={audio.setPlaybackRate}
        onSwitchMode={audio.switchPlaybackMode}
        onSetSleepMinutes={audio.setSleepMinutes}
        nextPreview={audio.getNextPreview()}
        onOpenReader={() => setReaderState({ isOpen: true })}
        isCurrentSurahDownloaded={offline.isDownloaded(audio.currentMoshaf.id, audio.currentSurahId)}
        currentDownloadProgress={offline.downloadingKeys[currentDownloadKey]}
        onDownloadCurrentSurah={() =>
          void offline.downloadSurah(audio.currentReciter, audio.currentMoshaf, audio.currentSurahId)
        }
      />
    </div>
  );
}
