import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, PhoneIncoming, X } from 'lucide-react';
import { APP_CONFIG, type PolaroidMemory } from '../config/content';
import { KucingPunk } from './KucingPunk';
import { Stage4PicnicIllustrated } from './Stage4PicnicIllustrated';
import {
  startPhoneRing,
  stopPhoneRing,
  playPaperFold,
  playPop,
} from '../utils/soundEffects';

interface Stage4PolaroidProps {
  onAnswerCall: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

// Posisi & sudut miring alami untuk tumpukan 5 kartu Polaroid acak (depth 0 = paling depan -> depth 4 = paling belakang)
const STACK_SLOTS = [
  {
    x: 0,
    y: 0,
    rotate: -1.5,
    scale: 1,
    zIndex: 50,
    shadow: '0 16px 30px rgba(64, 42, 28, 0.32)',
  },
  {
    x: 10,
    y: 6,
    rotate: 6,
    scale: 0.98,
    zIndex: 40,
    shadow: '0 12px 22px rgba(64, 42, 28, 0.24)',
  },
  {
    x: -12,
    y: 8,
    rotate: -7.5,
    scale: 0.965,
    zIndex: 30,
    shadow: '0 9px 18px rgba(64, 42, 28, 0.20)',
  },
  {
    x: 8,
    y: -6,
    rotate: 4.5,
    scale: 0.95,
    zIndex: 20,
    shadow: '0 6px 14px rgba(64, 42, 28, 0.16)',
  },
  {
    x: -6,
    y: 10,
    rotate: -5,
    scale: 0.935,
    zIndex: 10,
    shadow: '0 4px 10px rgba(64, 42, 28, 0.14)',
  },
] as const;

type ShuffleState = {
  cardIdx: number;
  direction: 'next' | 'prev';
  stage: 'out' | 'in';
} | null;

// Urutan 5 Media Polaroid Stage 4 (diawali foto bunga asli Kenangan 3.jpeg, menyambung dari Stage 3)
const PICNIC_MEMORIES: Array<PolaroidMemory & { catComment: string }> = [
  {
    id: 1,
    type: 'image',
    src: '/assets/Kenangan 3.jpeg',
    caption: 'bunga yang kamu buat sendiri tetapi ga sampe ke tangan ku',
    rotation: -3.2,
    catComment:
      'Ini foto bunga kertas buatan tangan kamu yang tadi... manis banget kan kalau dilihat sambil nikmatin senja di bukit ini~',
  },
  {
    id: 2,
    type: 'image',
    src: '/assets/Kenangan 1.jpeg',
    caption: 'pap kedua yang kamu kasih meskpun cuman sehelai rambut aja',
    rotation: 2.6,
    catComment:
      'Hehe lucuu banget! Cuma sehelai rambut aja tapi fotonya tetep disimpen baik-baik loh~',
  },
  {
    id: 3,
    type: 'image',
    src: '/assets/Kenangan 2.jpeg',
    caption: 'pap muka full pertama meskipun hitam putih dan ada stikernya',
    rotation: -2.4,
    catComment:
      'Wahh akhirnya keliatan muka full-nya! Walau hitam putih dan ada stikernya, tetep keliatan manis kok Adista~',
  },
  {
    id: 4,
    type: 'image',
    src: '/assets/Kenangan 4.jpeg',
    caption: 'foto yang buat aku pernah sating banget karena terlalu cantik',
    rotation: 3.1,
    catComment:
      'Pantesan aja dulu sampe salah tingkah pas dapet foto ini... emang cantik banget sih!',
  },
  {
    id: 5,
    type: 'video',
    src: '/assets/Kenangan 5.mp4',
    caption:
      'foto/video yang memperlihatkan mu bersih tanpa filter dan juga stiker',
    rotation: -2.5,
    catComment:
      'Dan yang terakhir ini favorit banget! Natural tanpa filter maupun stiker. Coba klik "Lihat Semua" buat jejerin semuanya di kain piknik~',
  },
];

export const Stage4Polaroid: React.FC<Stage4PolaroidProps> = ({
  onAnswerCall,
}) => {
  const [viewMode, setViewMode] = useState<'single' | 'gallery'>('single');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [shuffle, setShuffle] = useState<ShuffleState>(null);
  const [isRinging, setIsRinging] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<PolaroidMemory | null>(
    null
  );
  const shuffleTimersRef = useRef<number[]>([]);

  const clearShuffleTimers = useCallback(() => {
    shuffleTimersRef.current.forEach((id) => window.clearTimeout(id));
    shuffleTimersRef.current = [];
  }, []);

  const triggerIncomingCall = useCallback(() => {
    setIsRinging((prev) => {
      if (prev) return prev;
      startPhoneRing();
      return true;
    });
  }, []);

  // Timer 3 menit saat berada di tampilan kumpulan semua foto -> memicu telepon berdering
  useEffect(() => {
    if (viewMode !== 'gallery') return;

    const timer = window.setTimeout(() => {
      triggerIncomingCall();
    }, APP_CONFIG.stage4.ringDelayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [viewMode, triggerIncomingCall]);

  // Bersihkan nada dering & timer animasi saat keluar dari Stage 4
  useEffect(() => {
    return () => {
      stopPhoneRing();
      clearShuffleTimers();
    };
  }, [clearShuffleTimers]);

  const handleNextCard = () => {
    if (shuffle) return;
    playPaperFold();

    if (currentIdx < PICNIC_MEMORIES.length - 1) {
      const outgoingIdx = currentIdx;
      setShuffle({ cardIdx: outgoingIdx, direction: 'next', stage: 'out' });

      const t1 = window.setTimeout(() => {
        setCurrentIdx((prev) => prev + 1);
        setShuffle({ cardIdx: outgoingIdx, direction: 'next', stage: 'in' });
      }, 210);

      const t2 = window.setTimeout(() => {
        setShuffle(null);
      }, 480);

      shuffleTimersRef.current.push(t1, t2);
    } else {
      setViewMode('gallery');
    }
  };

  const handlePrevCard = () => {
    if (shuffle || currentIdx <= 0) return;
    playPop();

    const incomingIdx = currentIdx - 1;
    setShuffle({ cardIdx: incomingIdx, direction: 'prev', stage: 'out' });

    const t1 = window.setTimeout(() => {
      setCurrentIdx((prev) => prev - 1);
      setShuffle({ cardIdx: incomingIdx, direction: 'prev', stage: 'in' });
    }, 210);

    const t2 = window.setTimeout(() => {
      setShuffle(null);
    }, 480);

    shuffleTimersRef.current.push(t1, t2);
  };

  const handlePickupPhone = () => {
    stopPhoneRing();
    playPop();
    onAnswerCall();
  };

  const activeMemory = PICNIC_MEMORIES[currentIdx];
  const isLastSingle = currentIdx === PICNIC_MEMORIES.length - 1;

  const catMessage = isRinging
    ? APP_CONFIG.stage4.phoneRingingDialogue
    : viewMode === 'single'
      ? activeMemory.catComment
      : 'Wahh kalau dijejerin semua di atas kain piknik di bawah langit senja gini, semua kenangan tentang kamu keliatan indah banget ya Adista~ ✨';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55 }}
      className="relative z-10 min-h-screen w-full flex flex-col justify-end px-4 pt-24 pb-8 sm:pb-10 overflow-hidden"
    >
      {/* Latar Ilustrasi Piknik Senja Bergaya Ghibli + Efek Hidup 60fps (Opsi 2) */}
      <Stage4PicnicIllustrated />

      {/* ================================================================== */}
      {/* AREA KONTEN DI ATAS KAIN PIKNIK (PARUH BAWAH LAYAR)                */}
      {/* Menyisakan paruh atas layar lega untuk pemandangan langit senja    */}
      {/* ================================================================== */}
      <div className="relative z-20 w-full max-w-6xl mx-auto flex flex-col items-center justify-end mt-auto pt-[26vh] sm:pt-[30vh]">
        <AnimatePresence mode="wait">
          {/* ============================================================== */}
          {/* FASE 1: TUMPUKAN FISIK 5 POLAROID ACAK (MESSY POLAROID STACK)  */}
          {/* ============================================================== */}
          {viewMode === 'single' && (
            <motion.div
              key="single-picnic-mode"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.22 } }}
              transition={{ delay: 0.15, duration: 0.45, ease: SMOOTH_EASE }}
              className="w-full flex flex-col items-center justify-center gap-5"
            >
              {/* Indikator langkah 1 / 5 .. 5 / 5 */}
              <div className="flex items-center gap-2 bg-[#fffaf2]/88 backdrop-blur-xs px-3.5 py-1 rounded-full border border-[#3b2f2f]/25 shadow-xs">
                <span className="font-caveat text-xl font-bold text-[#6e4f42]">
                  Kenangan {currentIdx + 1} / {PICNIC_MEMORIES.length}
                </span>
              </div>

              {/* Baris Tumpukan 5 Kartu Polaroid + Tombol Panah Kiri/Kanan dengan Gap Lega */}
              <div className="flex items-center justify-center gap-8 sm:gap-12 md:gap-14">
                {/* Tombol Panah Kiri (tarik kartu belakang kembali ke puncak tumpukan) */}
                <motion.button
                  type="button"
                  whileHover={currentIdx > 0 && !shuffle ? { scale: 1.07 } : undefined}
                  whileTap={currentIdx > 0 && !shuffle ? { scale: 0.94 } : undefined}
                  onClick={handlePrevCard}
                  disabled={currentIdx === 0 || Boolean(shuffle)}
                  aria-label="Kenangan sebelumnya"
                  className={`relative z-30 sketch-btn w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#fffaf2] text-[#3b2f2f] transition-opacity ${
                    currentIdx === 0
                      ? 'opacity-30 cursor-not-allowed'
                      : 'hover:bg-[#fcebd2] cursor-pointer'
                  }`}
                >
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>

                {/* Tumpukan Fisik 5 Kartu Polaroid Acak */}
                <div
                  style={{ perspective: '1000px' }}
                  className="relative w-[240px] sm:w-[266px] h-[346px] sm:h-[378px] shrink-0"
                >
                  {PICNIC_MEMORIES.map((memory, idx) => {
                    const total = PICNIC_MEMORIES.length;
                    const depth = (idx - currentIdx + total) % total;
                    const slot = STACK_SLOTS[depth];
                    const isTopCard = depth === 0 && !shuffle;

                    const isShufflingThis = shuffle?.cardIdx === idx;
                    const isNextOut =
                      isShufflingThis &&
                      shuffle.direction === 'next' &&
                      shuffle.stage === 'out';
                    const isPrevOut =
                      isShufflingThis &&
                      shuffle.direction === 'prev' &&
                      shuffle.stage === 'out';
                    const isPrevIn =
                      isShufflingThis &&
                      shuffle.direction === 'prev' &&
                      shuffle.stage === 'in';

                    const targetX = isNextOut
                      ? 160
                      : isPrevOut
                        ? -160
                        : slot.x;
                    const targetY =
                      isNextOut || isPrevOut ? -25 : slot.y;
                    const targetRotate = isNextOut
                      ? 14
                      : isPrevOut
                        ? -14
                        : slot.rotate;
                    const targetScale =
                      isNextOut || isPrevOut ? 0.96 : slot.scale;
                    const targetZIndex = isNextOut
                      ? 60
                      : isPrevOut
                        ? 5
                        : isPrevIn
                          ? 60
                          : slot.zIndex;

                    return (
                      <motion.div
                        key={memory.id}
                        initial={false}
                        animate={{
                          x: targetX,
                          y: targetY,
                          rotate: targetRotate,
                          scale: targetScale,
                        }}
                        transition={
                          isNextOut || isPrevOut
                            ? { duration: 0.21, ease: SMOOTH_EASE }
                            : {
                                type: 'spring',
                                stiffness: 210,
                                damping: 22,
                                mass: 0.85,
                              }
                        }
                        whileHover={
                          isTopCard
                            ? { rotate: 0, y: -4, scale: 1.025 }
                            : undefined
                        }
                        onClick={() => {
                          if (!isTopCard) return;
                          playPop();
                          setSelectedMemory(memory);
                        }}
                        style={{
                          zIndex: targetZIndex,
                          boxShadow: slot.shadow,
                          backfaceVisibility: 'hidden',
                        }}
                        className={`absolute inset-0 bg-[#fffefb] p-3 pb-5 border-2 border-[#3b2f2f] rounded-[4px] flex flex-col will-change-transform ${
                          isTopCard ? 'cursor-pointer' : 'pointer-events-none'
                        }`}
                      >
                        <div className="w-full aspect-[4/4.2] bg-[#efe5d8] border border-[#3b2f2f]/25 overflow-hidden rounded-[2px]">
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
                              className="w-full h-full object-cover"
                              draggable={false}
                            />
                          )}
                        </div>
                        <p className="mt-3 font-caveat text-[21px] sm:text-[22px] leading-snug text-center text-[#3b2f2f] px-1 min-h-[48px] flex items-center justify-center">
                          {memory.caption}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Tombol Panah Kanan Hand-Drawn (→) atau "Lihat Semua ✨ →" pada item ke-5 */}
                {!isLastSingle ? (
                  <motion.button
                    type="button"
                    whileHover={!shuffle ? { scale: 1.07 } : undefined}
                    whileTap={!shuffle ? { scale: 0.94 } : undefined}
                    disabled={Boolean(shuffle)}
                    onClick={handleNextCard}
                    aria-label="Kenangan berikutnya"
                    className="relative z-30 sketch-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fff4de] hover:bg-[#fce4bd] text-[#3b2f2f] flex items-center justify-center cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    initial={{ scale: 0.92 }}
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNextCard}
                    className="relative z-30 sketch-btn bg-[#f7d5c8] hover:bg-[#f2c3b2] text-[#3b2f2f] font-bold text-base sm:text-lg px-4 sm:px-5 py-2.5 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Lihat Semua ✨</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* FASE 2: 5 POLAROID TERGELAR SATU PER SATU DARI KIRI KE KANAN   */}
          {/* ============================================================== */}
          {viewMode === 'gallery' && (
            <motion.div
              key="gallery-picnic-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="w-full flex flex-col items-center gap-3"
            >
              <div
                style={{ perspective: '1100px' }}
                className="w-full flex flex-wrap lg:flex-nowrap items-end justify-center gap-4 sm:gap-5 px-2 pb-2"
              >
                {PICNIC_MEMORIES.map((memory, idx) => {
                  // Offset awal dari tumpukan tengah -> meluncur menyebar ke slot 1..5 dari kiri ke kanan
                  const dealFromCenterX = (2 - idx) * 195;

                  return (
                    <motion.div
                      key={memory.id}
                      initial={{
                        opacity: 0,
                        x: dealFromCenterX,
                        y: 26,
                        rotateZ: (idx % 2 === 0 ? -1 : 1) * 10,
                        scale: 0.86,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        y: idx % 2 === 0 ? 0 : -10,
                        rotateZ: memory.rotation,
                        scale: 1,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 155,
                        damping: 18,
                        mass: 0.85,
                        delay: idx * 0.12,
                      }}
                      whileHover={{
                        rotateZ: 0,
                        y: -16,
                        scale: 1.07,
                        zIndex: 30,
                      }}
                      onClick={() => {
                        playPop();
                        setSelectedMemory(memory);
                      }}
                      className="relative cursor-pointer w-[178px] sm:w-[192px] xl:w-[205px] bg-[#fffefb] p-2.5 pb-4 border-2 border-[#3b2f2f] rounded-[4px] shadow-[6px_10px_18px_rgba(64,42,28,0.26)] shrink-0 will-change-transform"
                    >
                      <div className="w-full aspect-[4/4.2] bg-[#efe5d8] border border-[#3b2f2f]/25 overflow-hidden rounded-[2px]">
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
                            draggable={false}
                          />
                        )}
                      </div>
                      <p className="mt-2.5 font-caveat text-[17px] xl:text-[18px] leading-[1.18] text-[#3b2f2f] text-center px-0.5 min-h-[42px] flex items-center justify-center">
                        {memory.caption}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.4 }}
                className="text-xs sm:text-sm text-[#fffaf2] bg-[#3b2f2f]/55 backdrop-blur-xs px-3.5 py-1 rounded-full"
              >
                Ketuk foto mana saja untuk memperbesar ✨
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================================================================== */}
      {/* KUCING PUNK DUDUK MANIS DI SISI KIRI KAIN PIKNIK                   */}
      {/* Menoleh ke kanan (lookRight) saat panggilan telepon masuk          */}
      {/* ================================================================== */}
      <div className="mt-16 lg:mt-0 lg:fixed lg:left-28 xl:left-36 lg:bottom-5 z-30 flex justify-center">
        <KucingPunk
          message={catMessage}
          pose={isRinging ? 'lookRight' : 'front'}
          mood={isRinging ? 'alert' : 'warm'}
          size="sm"
          patrol={!isRinging}
          patrolRange={20}
        />
      </div>

      {/* Tombol halus "Lanjut →" di pojok kanan bawah saat di mode kumpulan (untuk mempercepat sebelum 3 menit) */}
      {viewMode === 'gallery' && !isRinging && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          onClick={() => {
            playPop();
            triggerIncomingCall();
          }}
          className="fixed bottom-4 right-4 z-30 text-xs sm:text-sm text-[#5c4538] bg-[#fffaf2]/90 hover:bg-[#fff0dc] px-3.5 py-1.5 rounded-full border border-[#3b2f2f]/25 shadow-xs transition-colors cursor-pointer"
        >
          {APP_CONFIG.stage4.quickContinueLabel}
        </motion.button>
      )}

      {/* ================================================================== */}
      {/* TOMBOL MELAYANG TELEPON BERGETAR DI SISI KANAN LAYAR               */}
      {/* ================================================================== */}
      <AnimatePresence>
        {isRinging && (
          <motion.div
            initial={{ x: 90, opacity: 0, scale: 0.8 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 90, opacity: 0 }}
            className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2"
          >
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
              {APP_CONFIG.stage5.callerName} memanggil...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal untuk memperbesar foto / video Polaroid */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMemory(null)}
            className="fixed inset-0 z-50 bg-[#2b201c]/78 flex items-center justify-center p-4"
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
