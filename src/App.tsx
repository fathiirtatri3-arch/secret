import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { APP_CONFIG } from './config/content';
import { parseLrc, getActiveLyric, type LyricLine } from './utils/lrcParser';
import { setSoundEffectsMuted, stopPhoneRing } from './utils/soundEffects';
import { SketchDoodles } from './components/SketchDoodles';
import { FloatingMusicPlayer } from './components/FloatingMusicPlayer';
import { CloudPartingOverlay } from './components/CloudPartingOverlay';
import { DesktopOnlyGate } from './components/DesktopOnlyGate';
import { Stage1Welcome } from './components/Stage1Welcome';
import { Stage2Password } from './components/Stage2Password';
import { Stage3Letter } from './components/Stage3Letter';
import { Stage4Polaroid } from './components/Stage4Polaroid';
import { Stage5CallCard } from './components/Stage5CallCard';

type Stage = 1 | 2 | 3 | 4 | 5;

const BGM_TARGET_VOLUME = 0.72;
const BGM_FADE_IN_SEC = 7.5;
const BGM_FADE_OUT_SEC = 6.5;

function computeBgmVolume(currentTime: number, duration: number): number {
  let factor = 1;

  if (currentTime < BGM_FADE_IN_SEC) {
    const progress = Math.max(0, Math.min(1, currentTime / BGM_FADE_IN_SEC));
    // Kurva kuadratik lembut agar suara jelas terasa naik dari sangat pelan menuju normal
    // (mencakup intro, petikan gitar di 3.8s, hingga vokal awal masuk di 4.8s)
    factor = Math.pow(progress, 1.8);
  } else if (
    Number.isFinite(duration) &&
    duration > BGM_FADE_IN_SEC + BGM_FADE_OUT_SEC &&
    duration - currentTime < BGM_FADE_OUT_SEC
  ) {
    const remaining = Math.max(0, duration - currentTime);
    const progress = Math.max(0, Math.min(1, remaining / BGM_FADE_OUT_SEC));
    // Kurva fade-out progresif agar suara jelas terasa mengecil halus hingga hening di akhir lagu
    factor = Math.pow(progress, 1.7);
  }

  return Math.max(0, Math.min(1, BGM_TARGET_VOLUME * factor));
}

export const App: React.FC = () => {
  const [stage, setStage] = useState<Stage>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [hasLyricsLoaded, setHasLyricsLoaded] = useState(false);
  const [activeLyric, setActiveLyric] = useState<LyricLine | null>(null);
  const [isCloudParting, setIsCloudParting] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fetch & parse /assets/lyrics.lrc secara otomatis (graceful fallback jika gagal)
  useEffect(() => {
    let isMounted = true;

    fetch(APP_CONFIG.assets.lyrics)
      .then((res) => {
        if (!res.ok) throw new Error('LRC not found');
        return res.text();
      })
      .then((raw) => {
        if (!isMounted) return;
        const parsed = parseLrc(raw);
        if (parsed.length > 0) {
          setLyrics(parsed);
          setHasLyricsLoaded(true);
        }
      })
      .catch(() => {
        // Sembunyikan kotak lirik secara elegan tanpa error
        if (isMounted) {
          setHasLyricsLoaded(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Sinkronisasi lirik real-time dengan currentTime elemen audio (mendukung loop)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hasLyricsLoaded) return;

    const handleTimeUpdate = () => {
      const current = getActiveLyric(lyrics, audio.currentTime);
      setActiveLyric((prev) => {
        if (prev?.time === current?.time && prev?.text === current?.text) {
          return prev;
        }
        return current;
      });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('seeked', handleTimeUpdate);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('seeked', handleTimeUpdate);
    };
  }, [lyrics, hasLyricsLoaded]);

  // Efek fade-in halus saat lagu masuk dan fade-out lembut menjelang lagu selesai / mengulang
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !isPlaying) return;

    let rafId = 0;

    const updateVolume = () => {
      if (!audio.paused) {
        audio.volume = computeBgmVolume(audio.currentTime, audio.duration);
      }
      rafId = window.requestAnimationFrame(updateVolume);
    };

    rafId = window.requestAnimationFrame(updateVolume);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying]);

  // Mulai pemutaran BGM loop langsung saat tombol "Mulai Perjalanan ✨" diklik
  const handleStartBgm = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.loop = true;
      audio.volume = computeBgmVolume(audio.currentTime, audio.duration);
      audio.muted = isMuted;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Abaikan jika browser masih membatasi
        });
    }
  }, [isMuted]);

  // Berpindah ke Stage 2 lewat Tirai Awan Kiri-Kanan:
  // 0.00s-0.78s awan kiri & kanan menutup normal -> 0.82s ganti ke Stage 2 di balik awan -> 0.96s-1.82s awan membuka kembali
  const handleStartJourney = useCallback(() => {
    handleStartBgm();
    setIsCloudParting(true);

    window.setTimeout(() => {
      setStage(2);
      window.scrollTo({ top: 0 });
    }, 820);

    window.setTimeout(() => {
      setIsCloudParting(false);
    }, 1920);
  }, [handleStartBgm]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      setSoundEffectsMuted(next);
      return next;
    });
  }, []);

  const goToStage = useCallback((nextStage: Stage) => {
    if (nextStage !== 4) {
      stopPhoneRing();
    }
    setStage(nextStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <DesktopOnlyGate>
      <div className="relative min-h-screen w-full sketchbook-paper overflow-x-hidden">
      {/* Audio BGM Tunggal Loop Terus-Menerus */}
      <audio
        ref={audioRef}
        src={APP_CONFIG.assets.bgm}
        loop
        preload="auto"
      />

      {/* Ornamen Coretan Tangan Latar Belakang */}
      <SketchDoodles />

      {/* Transisi Menembus Gumpalan Awan Berlapis (Stage 1 -> Stage 2) */}
      {isCloudParting && <CloudPartingOverlay />}

      {/* Floating Music Player & Lirik Real-Time (Lirik tampil khusus di Tahap 3 & 4) */}
      <FloatingMusicPlayer
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        showLyrics={stage === 3 || stage === 4}
        activeLyric={activeLyric}
        hasLyricsLoaded={hasLyricsLoaded}
      />

      {/* Konten Utama 5 Tahap */}
      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {stage === 1 && (
            <Stage1Welcome
              key="stage-1"
              onStartBgm={handleStartBgm}
              onStartJourney={handleStartJourney}
            />
          )}

          {stage === 2 && (
            <Stage2Password
              key="stage-2"
              onSuccess={() => goToStage(3)}
            />
          )}

          {stage === 3 && (
            <Stage3Letter
              key="stage-3"
              onComplete={() => goToStage(4)}
            />
          )}

          {stage === 4 && (
            <Stage4Polaroid
              key="stage-4"
              onAnswerCall={() => goToStage(5)}
            />
          )}

          {stage === 5 && <Stage5CallCard key="stage-5" />}
        </AnimatePresence>
      </main>
    </div>
    </DesktopOnlyGate>
  );
};

export default App;
