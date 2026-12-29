import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Volume1, VolumeX, Music } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import type { LyricLine } from '../utils/lrcParser';

interface FloatingMusicPlayerProps {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  showLyrics: boolean;
  activeLyric: LyricLine | null;
  hasLyricsLoaded: boolean;
}

export const FloatingMusicPlayer: React.FC<FloatingMusicPlayerProps> = ({
  isPlaying,
  isMuted,
  volume,
  onVolumeChange,
  onToggleMute,
  showLyrics,
  activeLyric,
  hasLyricsLoaded,
}) => {
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const pillRef = useRef<HTMLDivElement | null>(null);

  // Tutup slider volume otomatis saat klik di luar pill pemutar musik
  useEffect(() => {
    if (!showVolumeSlider) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (pillRef.current && !pillRef.current.contains(event.target as Node)) {
        setShowVolumeSlider(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showVolumeSlider]);

  const effectivePercent = isMuted ? 0 : Math.round(volume * 100);
  const isSilent = isMuted || effectivePercent === 0;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center w-[92vw] max-w-lg pointer-events-none">
      {/* Mini-player card bergaya sketsa kecil dengan slider volume inline */}
      <motion.div
        ref={pillRef}
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="pointer-events-auto flex items-center gap-2.5 bg-[#fffaf2]/96 px-3.5 py-1.5 sketch-pill will-change-transform"
      >
        {/* Ikon musik berdenyut lembut saat lagu berjalan */}
        <motion.div
          animate={
            isPlaying && !isSilent
              ? { rotate: [-6, 6, -6], scale: [1, 1.08, 1] }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="w-7 h-7 rounded-full bg-[#f7d8d8] border-[1.5px] border-[#3b2f2f] flex items-center justify-center shrink-0"
        >
          <Music className="w-3.5 h-3.5 text-[#7a3636]" />
        </motion.div>

        {/* Judul Lagu */}
        <div className="flex flex-col leading-tight min-w-0">
          <span className="text-xs sm:text-[13px] font-bold text-[#3b2f2f] truncate">
            {APP_CONFIG.music.title}
          </span>
          <span className="text-[11px] text-[#7c665c] truncate">
            {APP_CONFIG.music.artist}
          </span>
        </div>

        {/* Tombol Volume: klik untuk membuka/menutup pengatur volume musik */}
        <button
          type="button"
          onClick={() => setShowVolumeSlider((prev) => !prev)}
          aria-label="Atur volume musik"
          aria-expanded={showVolumeSlider}
          title="Atur volume musik"
          className={`ml-1 p-1.5 rounded-full transition-colors border cursor-pointer ${
            showVolumeSlider
              ? 'bg-[#f3e6d6] border-[#3b2f2f]/30'
              : 'border-transparent hover:bg-[#f3e6d6] hover:border-[#3b2f2f]/25'
          }`}
        >
          {isSilent ? (
            <VolumeX className="w-4 h-4 text-[#b84a4a]" />
          ) : effectivePercent < 45 ? (
            <Volume1 className="w-4 h-4 text-[#3b2f2f]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#3b2f2f]" />
          )}
        </button>

        {/* Slider Volume Horizontal Ringkas (muncul menyamping agar tidak menutupi lirik maupun konten utama) */}
        <AnimatePresence initial={false}>
          {showVolumeSlider && (
            <motion.div
              key="bgm-volume-slider"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden flex items-center"
            >
              <div className="flex items-center gap-2 pl-1 pr-0.5 border-l border-[#3b2f2f]/15">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={effectivePercent}
                  onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                  aria-label="Volume musik latar"
                  className="w-20 sm:w-24 h-1.5 accent-[#c96b6b] bg-[#eadbd0] rounded-full cursor-pointer"
                />
                <span className="text-[11px] font-bold text-[#6a5248] w-8 text-right tabular-nums select-none">
                  {effectivePercent}%
                </span>
                <button
                  type="button"
                  onClick={onToggleMute}
                  title={isMuted ? 'Nyalakan suara' : 'Bisukan musik'}
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-[#3b2f2f]/25 bg-[#fffdf9] hover:bg-[#f7d8d8] text-[#5c4840] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isMuted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Baris Lirik Real-Time — khusus pada Tahap 3 (Surat) & Tahap 4 (Galeri Polaroid) */}
      <AnimatePresence mode="wait">
        {showLyrics && hasLyricsLoaded && activeLyric && (
          <motion.div
            key={`${activeLyric.time}-${activeLyric.text}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="mt-1.5 px-3.5 py-1 bg-[#fffdf8]/95 border border-[#3b2f2f]/20 rounded-full shadow-xs max-w-[90vw]"
          >
            <p className="font-caveat text-[17px] sm:text-[19px] text-[#6a4c45] text-center leading-tight">
              ♪ {activeLyric.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
