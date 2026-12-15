import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { APP_CONFIG } from '../config/content';
import { KucingPunk, type CatMood, type CatPose } from './KucingPunk';
import { Stage3Room3D } from './Stage3Room3D';
import { playPaperFold, playPop } from '../utils/soundEffects';

interface Stage3LetterProps {
  onComplete: () => void;
}

type LetterPhase =
  | 'envelope'
  | 'opening'
  | 'reading'
  | 'folding'
  | 'writing'
  | 'bouquet'
  | 'polaroidReveal';

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const REAL_FLOWER_PHOTO = '/assets/Kenangan 3.jpeg';
const REAL_FLOWER_CAPTION =
  'bunga yang kamu buat sendiri tetapi ga sampe ke tangan ku';

/**
 * Bingkai Polaroid 3D Interaktif untuk foto asli bunga kertas (Kenangan 3.jpeg):
 * perspective: 1000px, interactive 3D tilt (rotateX/rotateY) mengikuti kursor + bayangan 3D realistis.
 */
const InteractivePolaroid3D: React.FC = () => {
  const [tilt, setTilt] = useState({ rotateX: 6, rotateY: -8 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -ny * 18,
      rotateY: nx * 22,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 6, rotateY: -8 });
  };

  return (
    <div style={{ perspective: '1000px' }} className="shrink-0">
      <motion.div
        initial={{
          x: -110,
          y: 20,
          opacity: 0,
          scale: 0.72,
          rotateY: -28,
          rotateX: 16,
          rotateZ: -10,
        }}
        animate={{
          x: [-110, -28, 0],
          y: [20, -22, 0],
          opacity: [0, 1, 1],
          scale: [0.72, 1.03, 1],
          rotateZ: [-10, 6, 3.5],
        }}
        transition={{
          duration: 1.05,
          times: [0, 0.55, 1],
          ease: SMOOTH_EASE,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative"
      >
        {/* Bayangan kontak 3D realistis di atas meja kayu */}
        <div className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[88%] h-6 rounded-full bg-[#3f2818]/28 blur-md" />

        <motion.div
          animate={{
            rotateX: tilt.rotateX,
            rotateY: tilt.rotateY,
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
          className="relative w-64 bg-[#fffefb] p-3 pb-5 border-2 border-[#3b2f2f] rounded-[4px] shadow-[12px_16px_28px_rgba(64,42,28,0.28)] cursor-pointer will-change-transform"
        >
          {/* Selotip pastel sketsa di atas bingkai */}
          <div className="w-16 h-4 bg-[#f4d7b5]/85 border border-[#b08d6c]/45 -rotate-2 mx-auto -mt-5 mb-2 rounded-xs" />

          {/* Foto asli Kenangan 3.jpeg */}
          <div className="relative w-full aspect-[4/4.2] bg-[#efe5d8] border border-[#3b2f2f]/25 overflow-hidden rounded-[2px]">
            <img
              src={encodeURI(REAL_FLOWER_PHOTO)}
              alt={REAL_FLOWER_CAPTION}
              className="w-full h-full object-cover"
            />
            {/* Kilau cahaya 3D halus di permukaan foto */}
            <div
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 55%)',
              }}
              className="pointer-events-none absolute inset-0"
            />
          </div>

          <p className="mt-3 font-caveat text-[21px] leading-snug text-center text-[#3b2f2f] px-1">
            {REAL_FLOWER_CAPTION}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export const Stage3Letter: React.FC<Stage3LetterProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<LetterPhase>('envelope');
  const [envelopeLanded, setEnvelopeLanded] = useState(false);
  const [showContinueBtn, setShowContinueBtn] = useState(false);

  // Fase 0 -> Fase 1: Setelah amplop merah 2D melayang masuk dan mendarat di atas meja (~1.25s)
  useEffect(() => {
    const landTimer = window.setTimeout(() => {
      playPaperFold();
      setEnvelopeLanded(true);
    }, 1250);

    return () => window.clearTimeout(landTimer);
  }, []);

  // Fase 3: Animasi lipat surat awal yang mulus & ringan -> Tulis "I Love You" -> Buket 2D + Polaroid 3D
  useEffect(() => {
    if (phase === 'folding') {
      const tWrite = window.setTimeout(() => {
        playPop();
        setPhase('writing');
      }, 1050);

      return () => window.clearTimeout(tWrite);
    }

    if (phase === 'writing') {
      const tBouquet = window.setTimeout(() => {
        playPaperFold();
        setPhase('bouquet');
      }, 1250);
      return () => window.clearTimeout(tBouquet);
    }

    if (phase === 'bouquet') {
      const tPolaroid = window.setTimeout(() => {
        playPop();
        setPhase('polaroidReveal');
      }, 1300);
      return () => window.clearTimeout(tPolaroid);
    }

    if (phase === 'polaroidReveal') {
      setShowContinueBtn(false);
      const dialogueLen =
        'Tuh lihat Adista, di sebelah buket ini ada foto bunga kertas asli yang dulu kamu bikin sendiri... fotonya masih disimpen rapi sampai sekarang lho~'
          .length;
      const t = window.setTimeout(
        () => {
          setShowContinueBtn(true);
        },
        dialogueLen * 24 + 1300
      );
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  const handleOpenEnvelope = useCallback(() => {
    if (phase !== 'envelope') return;
    playPaperFold();
    setPhase('opening');
    window.setTimeout(() => {
      setPhase('reading');
    }, 1100);
  }, [phase]);

  const handleSaveNote = () => {
    playPaperFold();
    setPhase('folding');
  };

  const catMessage =
    phase === 'envelope'
      ? envelopeLanded
        ? 'Kita udah sampai di dunia nyata nih Adista... Lihat, ada amplop merah di atas meja buat kamu. Coba klik amplopnya buat baca isinya~'
        : undefined
      : phase === 'reading'
        ? 'Baca pelan-pelan ya Adista, surat ini ditulis tulus banget buat kamu...'
        : phase === 'polaroidReveal'
          ? 'Tuh lihat Adista, di sebelah buket ini ada foto bunga kertas asli yang dulu kamu bikin sendiri... fotonya masih disimpen rapi sampai sekarang lho~'
          : undefined;

  const catPose: CatPose =
    phase === 'polaroidReveal' ? 'lookRight' : 'front';

  const catMood: CatMood =
    phase === 'polaroidReveal' ? 'excited' : 'warm';

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.03,
        transition: { duration: 0.55, ease: SMOOTH_EASE },
      }}
      transition={{ duration: 0.55 }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-28 pb-16 overflow-hidden"
    >
      {/* Transisi Cahaya Gerbang Stage 2 memudar lembut ke Dunia Fana */}
      <motion.div
        initial={{ opacity: 0.92 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.15, ease: SMOOTH_EASE }}
        className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_center,#ffffff_0%,#fff6dc_55%,#f9e2c4_100%)]"
      />

      {/* Latar Ruang Kamar & Meja Kayu 3D Bersih (z-0, tanpa kelopak & tanpa pot bunga) */}
      <Stage3Room3D />

      {/* ================================================================== */}
      {/* LAPISAN UI DEPAN (z-10): AMPLOP 2D, SURAT 2D, BUKET 2D + POLAROID 3D*/}
      {/* ================================================================== */}
      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center justify-center min-h-[420px]">
        <AnimatePresence mode="wait">
          {/* ============================================================== */}
          {/* FASE 1: AMPLOP MERAH 2D HAND-DRAWN SVG (4 LAYER Z-INDEX PRESISI)*/}
          {/* (1) Belakang z-10 -> (2) Kertas z-20 -> (3) Kantong Depan z-30  */}
          {/* -> (4) Tutup Segitiga z-40 (tertutup) / z-15 (terbuka ke blkng) */}
          {/* ============================================================== */}
          {(phase === 'envelope' || phase === 'opening') && (
            <motion.div
              key="envelope-2d-phase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.94, y: -16 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="flex flex-col items-center justify-center mt-8"
            >
              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                initial={{
                  x: 240,
                  y: -175,
                  rotate: 16,
                  scale: 0.72,
                  opacity: 0,
                }}
                animate={
                  phase === 'envelope'
                    ? {
                        x: [240, 75, 0],
                        y: [-175, -55, 0],
                        rotate: [16, -6, 0],
                        scale: 1,
                        opacity: 1,
                      }
                    : { x: 0, y: 12, rotate: 0, scale: 1.03, opacity: 1 }
                }
                transition={
                  phase === 'envelope'
                    ? {
                        delay: 0.15,
                        duration: 1.25,
                        times: [0, 0.55, 1],
                        ease: SMOOTH_EASE,
                      }
                    : { duration: 0.35, ease: SMOOTH_EASE }
                }
                whileHover={phase === 'envelope' ? { scale: 1.04, y: -4 } : undefined}
                whileTap={phase === 'envelope' ? { scale: 0.97 } : undefined}
                style={{ perspective: '1000px' }}
                className="group relative w-76 h-52 sm:w-88 sm:h-60 cursor-pointer focus:outline-none"
                aria-label="Buka amplop merah"
              >
                {/* Bayangan kontak lembut di atas meja kayu 3D */}
                <div className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-4/5 h-5 rounded-full bg-[#3f2818]/24 blur-sm" />

                {/* (1) BELAKANG AMPLOP (z-10) */}
                <svg
                  viewBox="0 0 320 210"
                  className="absolute inset-0 z-10 w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(120,40,40,0.2)]"
                >
                  <path
                    d="M16,38 Q160,34 304,38 L300,192 Q160,198 20,192 Z"
                    fill="#ad3a3a"
                    stroke="#3b2f2f"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* (2) KERTAS SURAT DI DALAM CELAH AMPLOP (z-20 — selalu di belakang kantong depan z-30!) */}
                <motion.div
                  initial={{ y: 26, opacity: 0, scale: 0.95 }}
                  animate={
                    phase === 'opening'
                      ? { y: -96, opacity: 1, scale: 1.02 }
                      : { y: 26, opacity: 0, scale: 0.95 }
                  }
                  transition={{
                    delay: phase === 'opening' ? 0.32 : 0,
                    duration: 0.72,
                    ease: SMOOTH_EASE,
                  }}
                  className="pointer-events-none absolute inset-x-7 top-6 h-38 z-20 lined-letter-paper border-2 border-[#3b2f2f] rounded-md shadow-md px-5 py-4 text-left"
                >
                  <p className="font-caveat text-xl font-bold text-[#9c3e3e]">
                    {APP_CONFIG.stage3.letterTitle}
                  </p>
                  <div className="mt-2 space-y-2 opacity-45">
                    <div className="h-[2px] bg-[#8a6d5c] rounded-full w-11/12" />
                    <div className="h-[2px] bg-[#8a6d5c] rounded-full w-4/5" />
                    <div className="h-[2px] bg-[#8a6d5c] rounded-full w-3/4" />
                  </div>
                </motion.div>

                {/* (3) KANTONG DEPAN AMPLOP (z-30 — menutupi bagian bawah kertas saat meluncur keluar!) */}
                <svg
                  viewBox="0 0 320 210"
                  className="pointer-events-none absolute inset-0 z-30 w-full h-full overflow-visible"
                >
                  <path
                    d="M16,38 L128,116 L20,192 Z"
                    fill="#c84e4e"
                    stroke="#3b2f2f"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M304,38 L192,116 L300,192 Z"
                    fill="#c84e4e"
                    stroke="#3b2f2f"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20,192 L134,112 L186,112 L300,192 Q160,198 20,192 Z"
                    fill="#d15656"
                    stroke="#3b2f2f"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M28,184 L292,184"
                    fill="none"
                    stroke="#f7d5d5"
                    strokeWidth="1.5"
                    strokeDasharray="6 5"
                    opacity="0.65"
                  />
                </svg>

                {/* (4) TUTUP SEGITIGA ATAS (z-40 saat tertutup -> berubah ke z-[15] saat terbuka ke belakang!) */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={
                    phase === 'opening' ? { rotateX: 180 } : { rotateX: 0 }
                  }
                  transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                  }}
                  className={`pointer-events-none absolute inset-x-0 top-[18%] h-[52%] will-change-transform ${
                    phase === 'opening' ? 'z-[15]' : 'z-40'
                  }`}
                >
                  <svg
                    viewBox="0 0 320 112"
                    className="w-full h-full overflow-visible"
                  >
                    <path
                      d="M16,2 L160,94 L304,2 Z"
                      fill="#dc5e5e"
                      stroke="#3b2f2f"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="160"
                      cy="82"
                      r="19"
                      fill="#fff4de"
                      stroke="#3b2f2f"
                      strokeWidth="2.4"
                    />
                    <path
                      d="M160,91 C153,86 149,81 150,77 C151,73 156,73 160,77 C164,73 169,73 170,77 C171,81 167,86 160,91 Z"
                      fill="#c84e4e"
                    />
                  </svg>
                </motion.div>

                <span className="block mt-3 text-sm text-[#6b4f41] group-hover:text-[#3b2f2f] transition-colors bg-[#fffaf2]/85 px-3.5 py-1 rounded-full border border-[#3b2f2f]/15 w-fit mx-auto">
                  ✨ {APP_CONFIG.stage3.envelopeHint}
                </span>
              </motion.button>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* FASE 2: MEMBACA SURAT PANJANG 2D (Bersih tanpa kelopak jatuh)  */}
          {/* ============================================================== */}
          {phase === 'reading' && (
            <motion.div
              key="reading-phase"
              initial={{ opacity: 0, y: 32, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.78, y: 12 }}
              transition={{ duration: 0.58, ease: SMOOTH_EASE }}
              className="w-full max-w-xl lg:max-w-2xl flex flex-col items-center"
            >
              <div className="relative w-full lined-letter-paper sketch-box px-6 py-7 sm:px-10 sm:py-9 max-h-[58vh] sm:max-h-[62vh] overflow-y-auto shadow-[0_18px_36px_rgba(74,53,38,0.22)]">
                <div className="w-20 h-5 bg-[#f4d7b5]/75 border border-[#b08d6c]/40 -rotate-2 mx-auto -mt-10 mb-5 rounded-xs" />

                <h2 className="font-caveat text-3xl sm:text-4xl font-bold text-[#9c3e3e] mb-4">
                  {APP_CONFIG.stage3.letterTitle}
                </h2>

                <div className="space-y-4 text-[17px] sm:text-[19px] leading-[32px] text-[#3b2f2f]">
                  {APP_CONFIG.stage3.letterParagraphs.map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <p className="mt-6 font-caveat text-3xl text-right text-[#7a3f3f] font-semibold">
                  {APP_CONFIG.stage3.letterSignature}
                </p>

                <div className="mt-8 pt-4 border-t border-dashed border-[#c7b0a0] flex justify-center">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleSaveNote}
                    className="sketch-btn bg-[#f5c7c7] hover:bg-[#efadad] text-[#3b2f2f] font-bold text-lg sm:text-xl px-7 py-2.5 cursor-pointer"
                  >
                    {APP_CONFIG.stage3.saveNoteButtonLabel}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* FASE 3.1 – 3.2: ANIMASI LIPAT SURAT MULUS + "I LOVE YOU"       */}
          {/* ============================================================== */}
          {(phase === 'folding' || phase === 'writing') && (
            <motion.div
              key="smooth-fold-note"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.78, y: -18 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="flex flex-col items-center justify-center min-h-[300px]"
            >
              <motion.div
                initial={{ width: 280, height: 310, borderRadius: 12, rotate: 0 }}
                animate={{
                  width: 184,
                  height: 140,
                  borderRadius: 10,
                  rotate: -2,
                }}
                transition={{ duration: 0.95, ease: SMOOTH_EASE }}
                className="relative bg-[#fffdf8] border-[2.5px] border-[#3b2f2f] shadow-[6px_6px_0px_rgba(59,47,47,0.16)] flex items-center justify-center overflow-hidden"
              >
                {/* Garis lipatan kertas */}
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#d4c0b0]/85" />
                <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#d4c0b0]/65" />

                {/* Goresan tulisan tangan "I Love You" */}
                {phase === 'writing' && (
                  <motion.div
                    initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.7 }}
                    animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                    transition={{ duration: 1.0, ease: SMOOTH_EASE }}
                    className="relative z-10 px-3 py-1 text-center"
                  >
                    <span className="font-caveat text-4xl font-bold text-[#b84444] tracking-wide drop-shadow-[0_0_8px_rgba(245,216,142,0.75)]">
                      {APP_CONFIG.stage3.foldedNoteText}
                    </span>
                    <motion.svg
                      viewBox="0 0 120 12"
                      className="w-28 h-3 mx-auto -mt-1 text-[#d96b6b]"
                    >
                      <motion.path
                        d="M4,8 Q60,2 116,7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.75, delay: 0.3, ease: SMOOTH_EASE }}
                      />
                    </motion.svg>
                  </motion.div>
                )}
              </motion.div>

              <p className="mt-4 text-sm sm:text-base text-[#6b4f41] italic bg-[#fffaf2]/88 px-4 py-1.5 rounded-full border border-[#3b2f2f]/20 shadow-xs">
                {phase === 'folding'
                  ? 'Melipat surat dengan rapi...'
                  : 'Menuliskan pesan kecil di atas lipatan kertas...'}
              </p>
            </motion.div>
          )}

          {/* ============================================================== */}
          {/* FASE 3.3 – 3.4: BUKET BUNGA KERTAS 2D HAND-DRAWN (KIRI-TENGAH) */}
          {/* + POLAROID 3D INTERAKTIF Kenangan 3.jpeg (SEBELAH KANAN BUKET) */}
          {/* ============================================================== */}
          {(phase === 'bouquet' || phase === 'polaroidReveal') && (
            <motion.div
              key="bouquet-2d-and-polaroid-3d"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="w-full flex flex-col items-center justify-center gap-6"
            >
              <div className="flex flex-col md:flex-row items-center justify-center gap-6 lg:gap-12">
                {/* BUKET BUNGA KERTAS 2D HAND-DRAWN SVG (Meluncur halus dari kiri) */}
                <motion.div
                  layout
                  initial={{ x: -90, opacity: 0, rotate: -8, scale: 0.88 }}
                  animate={{ x: 0, opacity: 1, rotate: 0, scale: 1 }}
                  transition={{ duration: 0.85, ease: SMOOTH_EASE }}
                  className="relative w-68 h-76 sm:w-76 sm:h-84 flex items-center justify-center shrink-0"
                >
                  {/* Bayangan kontak di atas meja kayu 3D */}
                  <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-44 h-6 rounded-full bg-[#3f2818]/24 blur-sm" />

                  <svg
                    viewBox="0 0 300 340"
                    className="w-full h-full drop-shadow-[0_12px_18px_rgba(59,47,47,0.18)] overflow-visible"
                    aria-label="Ilustrasi Buket Bunga Kertas 2D"
                  >
                    {/* Kertas pembungkus belakang */}
                    <path
                      d="M72,118 L150,74 L228,118 L186,282 L114,282 Z"
                      fill="#e8d0b3"
                      stroke="#3b2f2f"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M90,126 L150,90 L210,126 L176,278 L124,278 Z"
                      fill="#f5e6d3"
                      stroke="#3b2f2f"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />

                    {/* Daun Hijau Kertas */}
                    <g stroke="#3b2f2f" strokeWidth="2.2" strokeLinejoin="round">
                      <path
                        d="M112,174 C76,154 66,120 82,98 C104,106 122,134 126,166 Z"
                        fill="#7aa874"
                      />
                      <path
                        d="M188,174 C224,154 234,120 218,98 C196,106 178,134 174,166 Z"
                        fill="#7aa874"
                      />
                      <path
                        d="M148,154 C132,118 140,86 156,74 C172,92 172,126 158,158 Z"
                        fill="#8fbb89"
                      />
                      <path
                        d="M96,192 C66,184 54,160 64,142 C84,146 102,164 110,186 Z"
                        fill="#6a9665"
                      />
                      <path
                        d="M204,192 C234,184 246,160 236,142 C216,146 198,164 190,186 Z"
                        fill="#6a9665"
                      />
                    </g>

                    {/* Lipatan Kertas "I Love You" Meluncur Terselip Rapi di Tengah Buket */}
                    <motion.g
                      initial={{ y: -90, x: 24, rotate: -14, opacity: 0 }}
                      animate={{ y: 0, x: 0, rotate: -5, opacity: 1 }}
                      transition={{
                        delay: 0.25,
                        duration: 0.9,
                        ease: SMOOTH_EASE,
                      }}
                      style={{ transformOrigin: '150px 84px' }}
                    >
                      <rect
                        x="98"
                        y="42"
                        width="104"
                        height="64"
                        rx="6"
                        fill="#fffdf8"
                        stroke="#3b2f2f"
                        strokeWidth="2.4"
                      />
                      <line
                        x1="98"
                        y1="74"
                        x2="202"
                        y2="74"
                        stroke="#e3d2c3"
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                      />
                      <text
                        x="150"
                        y="81"
                        textAnchor="middle"
                        fontSize="24"
                        fontWeight="bold"
                        fill="#b84444"
                        className="font-caveat"
                      >
                        {APP_CONFIG.stage3.foldedNoteText}
                      </text>
                    </motion.g>

                    {/* 5 Mawar Kertas Merah Bata & Pink Lembut */}
                    <g transform="translate(106, 152)">
                      <circle cx="0" cy="0" r="26" fill="#c4514b" stroke="#3b2f2f" strokeWidth="2.3" />
                      <path d="M-14,-8 C-4,-20 16,-14 14,2 C12,16 -8,18 -14,6 C-18,-2 -6,-12 4,-6 C10,-2 6,8 -2,6" fill="none" stroke="#3b2f2f" strokeWidth="2" strokeLinecap="round" />
                    </g>
                    <g transform="translate(194, 152)">
                      <circle cx="0" cy="0" r="25" fill="#bc4b45" stroke="#3b2f2f" strokeWidth="2.3" />
                      <path d="M-12,-8 C-2,-18 16,-12 13,2 C10,15 -8,16 -13,5 C-16,-2 -4,-10 4,-5 C9,-1 5,7 -2,5" fill="none" stroke="#3b2f2f" strokeWidth="2" strokeLinecap="round" />
                    </g>
                    <g transform="translate(150, 134)">
                      <circle cx="0" cy="0" r="27" fill="#f2acb4" stroke="#3b2f2f" strokeWidth="2.3" />
                      <path d="M-14,-8 C-3,-20 16,-14 14,2 C12,16 -8,18 -14,6 C-18,-2 -6,-12 4,-6 C10,-2 6,8 -2,6" fill="none" stroke="#3b2f2f" strokeWidth="2" strokeLinecap="round" />
                    </g>
                    <g transform="translate(124, 184)">
                      <circle cx="0" cy="0" r="23" fill="#f4bac0" stroke="#3b2f2f" strokeWidth="2.2" />
                      <path d="M-11,-6 C-2,-16 13,-10 11,2 C9,12 -6,13 -10,4 C-13,-2 -4,-8 3,-4" fill="none" stroke="#3b2f2f" strokeWidth="1.9" strokeLinecap="round" />
                    </g>
                    <g transform="translate(176, 184)">
                      <circle cx="0" cy="0" r="23" fill="#d66963" stroke="#3b2f2f" strokeWidth="2.2" />
                      <path d="M-11,-6 C-2,-16 13,-10 11,2 C9,12 -6,13 -10,4 C-13,-2 -4,-8 3,-4" fill="none" stroke="#3b2f2f" strokeWidth="1.9" strokeLinecap="round" />
                    </g>

                    {/* Kertas Pembungkus Depan + Pita */}
                    <path
                      d="M78,188 L150,218 L222,188 L178,308 Q150,318 122,308 Z"
                      fill="#edd7bc"
                      stroke="#3b2f2f"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path d="M92,194 L150,224 L208,194" fill="none" stroke="#3b2f2f" strokeWidth="2" />
                    <path d="M126,262 Q150,270 174,262 L171,274 Q150,282 129,274 Z" fill="#c84e4e" stroke="#3b2f2f" strokeWidth="2.2" />
                    <path d="M150,268 C134,254 114,260 120,276 C126,284 142,276 150,270 Z" fill="#d96262" stroke="#3b2f2f" strokeWidth="2" />
                    <path d="M150,268 C166,254 186,260 180,276 C174,284 158,276 150,270 Z" fill="#d96262" stroke="#3b2f2f" strokeWidth="2" />
                    <path d="M146,274 L132,312 M154,274 L168,312" stroke="#c84e4e" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </motion.div>

                {/* POLAROID 3D INTERAKTIF Kenangan 3.jpeg DI SEBELAH KANAN BUKET 2D */}
                <AnimatePresence>
                  {phase === 'polaroidReveal' && <InteractivePolaroid3D />}
                </AnimatePresence>
              </div>

              {/* Tombol Lanjut ke Stage 4 di bawah meja */}
              <div className="min-h-[52px] flex items-center justify-center">
                <AnimatePresence>
                  {phase === 'polaroidReveal' && showContinueBtn && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 12, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        playPop();
                        onComplete();
                      }}
                      className="sketch-btn bg-[#fff6e3] hover:bg-[#fcebd0] text-[#3b2f2f] text-base sm:text-lg font-bold px-6 py-2.5 cursor-pointer"
                    >
                      Lanjut ke Kenangan Lainnya →
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Kucing Punk di pojok kiri-bawah meja */}
      <motion.div
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.85, delay: 0.2, ease: SMOOTH_EASE }}
        className="mt-24 lg:mt-0 lg:fixed lg:left-28 xl:left-36 lg:bottom-6 z-30 flex justify-center"
      >
        <KucingPunk
          message={catMessage}
          pose={catPose}
          mood={catMood}
          size="sm"
          patrol={phase === 'envelope' || phase === 'reading'}
          patrolRange={22}
        />
      </motion.div>
    </motion.section>
  );
};
