import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import type { LyricLine } from '../utils/lrcParser';

interface FloatingMusicPlayerProps {
  isPlaying: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  showLyrics: boolean;
  activeLyric: LyricLine | null;
  hasLyricsLoaded: boolean;
}

export const FloatingMusicPlayer: React.FC<FloatingMusicPlayerProps> = ({
  isPlaying,
  isMuted,
  onToggleMute,
  showLyrics,
  activeLyric,
  hasLyricsLoaded,
}) => {
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center w-[92vw] max-w-md pointer-events-none">
      {/* Mini-player card bergaya sketsa kecil */}
      <motion.div
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="pointer-events-auto flex items-center gap-2.5 bg-[#fffaf2]/95 backdrop-blur-sm px-3.5 py-1.5 sketch-pill"
      >
        {/* Ikon musik berdenyut lembut saat lagu berjalan */}
        <motion.div
          animate={
            isPlaying && !isMuted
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

        {/* Tombol Mute/Unmute */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
          title={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
          className="ml-1 p-1.5 rounded-full hover:bg-[#f3e6d6] active:scale-95 transition-colors border border-transparent hover:border-[#3b2f2f]/25 cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-[#b84a4a]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#3b2f2f]" />
          )}
        </button>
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
            className="mt-1.5 px-3.5 py-1 bg-[#fffdf8]/88 backdrop-blur-[2px] border border-[#3b2f2f]/20 rounded-full shadow-xs max-w-[90vw]"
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
