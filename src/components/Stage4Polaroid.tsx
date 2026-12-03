import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhoneIncoming, X } from 'lucide-react';
import { APP_CONFIG, type PolaroidMemory } from '../config/content';
import { KucingPunk } from './KucingPunk';
import { startPhoneRing, stopPhoneRing, playPop } from '../utils/soundEffects';

interface Stage4PolaroidProps {
  onAnswerCall: () => void;
}

export const Stage4Polaroid: React.FC<Stage4PolaroidProps> = ({
  onAnswerCall,
}) => {
  const [isRinging, setIsRinging] = useState(false);
  const [admireIdx, setAdmireIdx] = useState(0);
  const [selectedMemory, setSelectedMemory] = useState<PolaroidMemory | null>(
    null
  );

  const triggerIncomingCall = useCallback(() => {
    setIsRinging((prev) => {
      if (prev) return prev;
      startPhoneRing();
      return true;
    });
  }, []);

  // Timer 3 menit di galeri -> memunculkan tombol telepon bergetar + nada dering
  useEffect(() => {
    const timer = window.setTimeout(() => {
      triggerIncomingCall();
    }, APP_CONFIG.stage4.ringDelayMs);

    return () => {
      window.clearTimeout(timer);
      stopPhoneRing();
    };
  }, [triggerIncomingCall]);

  // Bubble chat Kucing Punk memuji foto-foto saat sebelum telepon berdering
  useEffect(() => {
    if (isRinging) return;
    const dialogues = APP_CONFIG.stage4.admiringDialogues;
    if (dialogues.length <= 1) return;

    const interval = window.setInterval(() => {
      setAdmireIdx((prev) => (prev + 1) % dialogues.length);
    }, 8500);

    return () => window.clearInterval(interval);
  }, [isRinging]);

  const handlePickupPhone = () => {
    stopPhoneRing();
    playPop();
    onAnswerCall();
  };

  const memories = APP_CONFIG.stage4.memories;
  const topRow = memories.slice(0, 3);
  const bottomRow = memories.slice(3, 5);

  const renderPolaroidCard = (memory: PolaroidMemory, index: number) => (
    <motion.div
      key={memory.id}
      initial={{
        opacity: 0,
        y: -24,
        rotate: memory.rotation - 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: [
          memory.rotation - 18,
          memory.rotation + 12,
          memory.rotation - 6,
          memory.rotation + 3,
          memory.rotation,
        ],
      }}
      transition={{
        opacity: { duration: 0.4, delay: 0.25 + index * 0.14 },
        y: { duration: 0.5, delay: 0.25 + index * 0.14, ease: 'easeOut' },
        rotate: {
          duration: 1.65,
          delay: 0.25 + index * 0.14,
          ease: 'easeInOut',
        },
      }}
      style={{ transformOrigin: 'top center' }}
      whileHover={{
        rotate: 0,
        scale: 1.04,
        y: -4,
        zIndex: 20,
      }}
      onClick={() => {
        playPop();
        setSelectedMemory(memory);
      }}
      className="relative group cursor-pointer w-[230px] sm:w-[225px] md:w-[235px] bg-[#fffefb] p-3 pb-5 border-2 border-[#3b2f2f] rounded-[4px] shadow-[5px_6px_0px_rgba(59,47,47,0.16)] shrink-0"
    >
      {/* Jepitan Kayu Sketsa di Bagian Atas Polaroid */}
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-5 h-8 bg-[#d8a97b] border-2 border-[#3b2f2f] rounded-t-sm rounded-b-xs shadow-xs z-10 flex flex-col items-center justify-center">
        <div className="w-full h-[2px] bg-[#3b2f2f]/70" />
      </div>

      {/* Area Media Foto / Video */}
      <div className="w-full aspect-[4/4.3] bg-[#efe5d8] border border-[#3b2f2f]/25 overflow-hidden rounded-[2px]">
        {memory.type === 'video' ? (
          <video
            src={encodeURI(memory.src)}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={encodeURI(memory.src)}
            alt={memory.caption}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Caption Tulisan Tangan */}
      <p className="mt-3 font-caveat text-[19px] sm:text-[20px] leading-[1.2] text-[#3b2f2f] text-center px-1 min-h-[44px] flex items-center justify-center">
        {memory.caption}
      </p>
    </motion.div>
  );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center px-4 pt-28 pb-24"
    >
      {/* Judul Galeri */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-4"
      >
        <h2 className="font-caveat text-4xl sm:text-5xl font-bold text-[#3b2f2f]">
          {APP_CONFIG.stage4.title}
        </h2>
        <p className="text-sm sm:text-base text-[#7a645a]">
          {APP_CONFIG.stage4.subtitle}
        </p>
      </motion.div>

      {/* ================================================================ */}
      {/* TALI JEMURAN SKETSA + 5 POLAROID (Baris 1: 3 foto, Baris 2: 2 foto) */}
      {/* ================================================================ */}
      <div className="w-full max-w-5xl flex flex-col items-center gap-10 sm:gap-12 mt-2">
        {/* Baris 1 (3 Polaroid) */}
        <div className="relative w-full">
          {/* Tali jemuran melengkung SVG terbentang dari kiri ke kanan */}
          <motion.svg
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
            className="hidden md:block w-full h-12 -mb-7 pointer-events-none"
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
          >
            <path
              d="M0,12 Q500,62 1000,12"
              fill="none"
              stroke="#6e5446"
              strokeWidth="2.8"
              strokeDasharray="6 4"
            />
          </motion.svg>

          <div className="flex flex-wrap items-start justify-center gap-8 sm:gap-9 md:gap-10 pt-4">
            {topRow.map((memory, idx) => renderPolaroidCard(memory, idx))}
          </div>
        </div>

        {/* Baris 2 (2 Polaroid) */}
        <div className="relative w-full max-w-3xl">
          {/* Tali jemuran melengkung kedua terbentang dari kiri ke kanan */}
          <motion.svg
            viewBox="0 0 800 56"
            preserveAspectRatio="none"
            className="hidden md:block w-full h-11 -mb-7 pointer-events-none"
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
          >
            <path
              d="M20,10 Q400,56 780,10"
              fill="none"
              stroke="#6e5446"
              strokeWidth="2.8"
              strokeDasharray="6 4"
            />
          </motion.svg>

          <div className="flex flex-wrap items-start justify-center gap-8 sm:gap-10 md:gap-14 pt-4">
            {bottomRow.map((memory, idx) => renderPolaroidCard(memory, idx + 3))}
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* KUCING PUNK MEMANDANGI GALERI -> MENOLEH KE KANAN SAAT TELEPON   */}
      {/* ================================================================ */}
      <div className="mt-32 sm:mt-36 flex flex-col items-center">
        <KucingPunk
          message={
            isRinging
              ? APP_CONFIG.stage4.phoneRingingDialogue
              : APP_CONFIG.stage4.admiringDialogues[admireIdx]
          }
          pose={isRinging ? 'lookRight' : 'back'}
          mood={isRinging ? 'alert' : 'happy'}
          size="md"
        />
      </div>

      {/* Tombol kecil halus di pojok bawah kiri/kanan jika Adis ingin lanjut sebelum 3 menit */}
      {!isRinging && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.78 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 2 }}
          onClick={() => {
            playPop();
            triggerIncomingCall();
          }}
          className="fixed bottom-4 right-4 z-30 text-xs sm:text-sm text-[#7a645a] bg-[#fffaf2]/85 hover:bg-[#fff0dc] px-3.5 py-1.5 rounded-full border border-[#3b2f2f]/25 shadow-xs transition-colors cursor-pointer"
        >
          {APP_CONFIG.stage4.quickContinueLabel}
        </motion.button>
      )}

      {/* ================================================================ */}
      {/* TOMBOL MELAYANG TELEPON BERGETAR DI SISI KANAN LAYAR             */}
      {/* ================================================================ */}
      <AnimatePresence>
        {isRinging && (
          <motion.div
            initial={{ x: 90, opacity: 0, scale: 0.8 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 90, opacity: 0 }}
            className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2"
          >
            {/* Ring pulse animasi */}
            <div className="relative">
              <motion.span
                animate={{ scale: [1, 1.55], opacity: [0.65, 0] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="absolute inset-0 rounded-full bg-[#4caf6a]/50 pointer-events-none"
              />
              <motion.span
                animate={{ scale: [1, 1.85], opacity: [0.45, 0] }}
                transition={{
                  duration: 1.2,
                  delay: 0.35,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="absolute inset-0 rounded-full bg-[#4caf6a]/35 pointer-events-none"
              />

              <motion.button
                type="button"
                onClick={handlePickupPhone}
                animate={{
                  rotate: [0, -14, 14, -12, 12, -6, 6, 0],
                  scale: [1, 1.07, 1],
                }}
                transition={{
                  duration: 0.65,
                  repeat: Infinity,
                  repeatDelay: 0.45,
                }}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Angkat panggilan masuk"
                className="relative w-15 h-15 sm:w-16 sm:h-16 rounded-full bg-[#5cb874] hover:bg-[#4da865] text-white border-[2.5px] border-[#3b2f2f] shadow-[3px_3px_0px_#3b2f2f] flex items-center justify-center cursor-pointer"
              >
                <PhoneIncoming className="w-7 h-7" />
              </motion.button>
            </div>

            <span className="bg-[#fffaf2] text-[#3b2f2f] text-xs font-bold px-2.5 py-0.5 rounded-full border border-[#3b2f2f] shadow-xs whitespace-nowrap">
              Panggilan Masuk!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox sederhana saat foto/video Polaroid diklik untuk melihat lebih dekat */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMemory(null)}
            className="fixed inset-0 z-50 bg-[#2b201c]/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-[#fffefb] p-4 pb-6 border-2 border-[#3b2f2f] rounded-md shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedMemory(null)}
                aria-label="Tutup tampilan foto"
                className="absolute -top-3.5 -right-3.5 w-9 h-9 rounded-full bg-[#fffaf2] border-2 border-[#3b2f2f] flex items-center justify-center hover:bg-[#f7d8d8] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#3b2f2f]" />
              </button>

              <div className="w-full max-h-[65vh] bg-[#efe5d8] overflow-hidden rounded-xs border border-[#3b2f2f]/20">
                {selectedMemory.type === 'video' ? (
                  <video
                    src={encodeURI(selectedMemory.src)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    className="w-full max-h-[65vh] object-contain mx-auto"
                  />
                ) : (
                  <img
                    src={encodeURI(selectedMemory.src)}
                    alt={selectedMemory.caption}
                    className="w-full max-h-[65vh] object-contain mx-auto"
                  />
                )}
              </div>

              <p className="mt-4 font-caveat text-2xl text-center text-[#3b2f2f] leading-snug">
                {selectedMemory.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
