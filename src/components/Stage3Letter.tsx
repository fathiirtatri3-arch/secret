import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { APP_CONFIG } from '../config/content';
import { KucingPunk } from './KucingPunk';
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
  | 'bouquet';

const FALLING_PETALS = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 6.5 + 3) % 96}%`,
  delay: (idx * 0.55) % 6,
  duration: 7 + (idx % 5) * 1.4,
  size: 14 + (idx % 4) * 4,
  drift: idx % 2 === 0 ? 36 : -36,
  color: idx % 3 === 0 ? '#f4b6bd' : idx % 3 === 1 ? '#e88d96' : '#f9d5d3',
}));

export const Stage3Letter: React.FC<Stage3LetterProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<LetterPhase>('envelope');
  const [commentIdx, setCommentIdx] = useState(0);

  // Komentar kecil Kucing Punk sesekali saat Adis membaca surat
  useEffect(() => {
    if (phase !== 'reading') return;
    const comments = APP_CONFIG.stage3.readingComments;
    if (comments.length <= 1) return;

    const timer = window.setInterval(() => {
      setCommentIdx((prev) => (prev + 1) % comments.length);
    }, 9500);

    return () => window.clearInterval(timer);
  }, [phase]);

  // Rangkaian animasi Fase C: Melipat kertas -> Menulis "I Love You" -> Buket Bunga Kertas -> Lanjut Tahap 4
  useEffect(() => {
    if (phase === 'folding') {
      const t = window.setTimeout(() => {
        playPop();
        setPhase('writing');
      }, 1150);
      return () => window.clearTimeout(t);
    }

    if (phase === 'writing') {
      const t = window.setTimeout(() => {
        playPaperFold();
        setPhase('bouquet');
      }, 1900);
      return () => window.clearTimeout(t);
    }

    if (phase === 'bouquet') {
      const t = window.setTimeout(() => {
        onComplete();
      }, 6500);
      return () => window.clearTimeout(t);
    }
  }, [phase, onComplete]);

  const handleOpenEnvelope = () => {
    if (phase !== 'envelope') return;
    playPaperFold();
    setPhase('opening');
    window.setTimeout(() => {
      setPhase('reading');
    }, 850);
  };

  const handleSaveNote = () => {
    playPaperFold();
    setPhase('folding');
  };

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 1.06,
        filter: 'blur(8px)',
        transition: { duration: 0.75, ease: 'easeInOut' },
      }}
      transition={{ duration: 0.5 }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-28 pb-16 overflow-hidden"
    >
      {/* Animasi Kelopak Bunga Berjatuhan Lembut saat surat terbuka & buket */}
      {(phase === 'reading' ||
        phase === 'folding' ||
        phase === 'writing' ||
        phase === 'bouquet') && (
        <div
          className="fixed inset-0 pointer-events-none overflow-hidden z-0"
          aria-hidden="true"
        >
          {FALLING_PETALS.map((petal) => (
            <motion.svg
              key={petal.id}
              viewBox="0 0 24 24"
              style={{
                left: petal.left,
                width: petal.size,
                height: petal.size,
              }}
              className="absolute -top-8 opacity-70"
              initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }}
              animate={{
                y: ['0vh', '108vh'],
                x: [0, petal.drift, -petal.drift * 0.5, petal.drift * 0.4],
                rotate: [0, 140, 290, 420],
                opacity: [0, 0.78, 0.78, 0],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            >
              <path
                d="M12,2 C18,6 20,14 12,22 C4,14 6,6 12,2 Z"
                fill={petal.color}
                stroke="#c47d85"
                strokeWidth="0.9"
              />
            </motion.svg>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ================================================================ */}
        {/* FASE A: AMPLOP MERAH HAND-DRAWN                                   */}
        {/* ================================================================ */}
        {(phase === 'envelope' || phase === 'opening') && (
          <motion.div
            key="envelope-phase"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -20 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex flex-col items-center gap-6"
          >
            <KucingPunk
              message={APP_CONFIG.stage3.envelopeDialogue}
              pose="front"
              mood="excited"
              size="md"
            />

            {/* Amplop Merah Melayang Berputar Pelan dari Sudut Atas */}
            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              initial={{ x: 130, y: -130, rotate: 22, scale: 0.68, opacity: 0 }}
              animate={
                phase === 'envelope'
                  ? {
                      x: 0,
                      y: [0, -8, 0],
                      rotate: [-1.5, 1.5, -1.5],
                      scale: 1,
                      opacity: 1,
                    }
                  : { x: 0, y: 0, rotate: 0, scale: 1.04, opacity: 1 }
              }
              transition={
                phase === 'envelope'
                  ? {
                      x: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: 0.9, ease: 'easeOut' },
                      opacity: { duration: 0.65 },
                      y: {
                        delay: 0.95,
                        duration: 3.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      rotate: {
                        delay: 0.95,
                        duration: 3.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }
                  : { duration: 0.3 }
              }
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-72 h-48 sm:w-84 sm:h-56 cursor-pointer focus:outline-none"
              aria-label="Buka amplop merah"
            >
              <svg
                viewBox="0 0 320 210"
                className="w-full h-full drop-shadow-[0_10px_18px_rgba(120,40,40,0.22)] overflow-visible"
              >
                {/* Kertas surat mengintip keluar saat phase === 'opening' */}
                <motion.g
                  initial={{ y: 20, opacity: 0 }}
                  animate={
                    phase === 'opening'
                      ? { y: -42, opacity: 1 }
                      : { y: 12, opacity: 0 }
                  }
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                  <rect
                    x="36"
                    y="24"
                    width="248"
                    height="130"
                    rx="6"
                    fill="#fffdf8"
                    stroke="#3b2f2f"
                    strokeWidth="2.4"
                  />
                  <line
                    x1="58"
                    y1="52"
                    x2="180"
                    y2="52"
                    stroke="#d2b8a8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="58"
                    y1="72"
                    x2="254"
                    y2="72"
                    stroke="#d2b8a8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="58"
                    y1="92"
                    x2="230"
                    y2="92"
                    stroke="#d2b8a8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </motion.g>

                {/* Badan Amplop Merah */}
                <path
                  d="M16,38 Q160,34 304,38 L300,192 Q160,198 20,192 Z"
                  fill="#c84e4e"
                  stroke="#3b2f2f"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                {/* Jahitan garis putus-putus tepi sketsa */}
                <path
                  d="M25,47 L294,47 L291,184 L29,184 Z"
                  fill="none"
                  stroke="#f7d5d5"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                  opacity="0.65"
                />

                {/* Lipatan Samping & Bawah Amplop */}
                <path
                  d="M20,192 L134,112 L186,112 L300,192"
                  fill="#b54242"
                  stroke="#3b2f2f"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M16,38 L128,116"
                  stroke="#3b2f2f"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M304,38 L192,116"
                  stroke="#3b2f2f"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* Tutup Amplop Atas (terbuka ke atas saat diklik) */}
                <motion.g
                  animate={
                    phase === 'opening'
                      ? { scaleY: -0.75, y: -4 }
                      : { scaleY: 1, y: 0 }
                  }
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                  style={{ transformOrigin: '160px 38px' }}
                >
                  <path
                    d="M16,38 L160,130 L304,38 Z"
                    fill="#d95b5b"
                    stroke="#3b2f2f"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {/* Segel Hati Krem/Emas */}
                  <circle
                    cx="160"
                    cy="118"
                    r="19"
                    fill="#fff4de"
                    stroke="#3b2f2f"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M160,127 C153,122 149,117 150,113 C151,109 156,109 160,113 C164,109 169,109 170,113 C171,117 167,122 160,127 Z"
                    fill="#c84e4e"
                  />
                </motion.g>
              </svg>

              <span className="block mt-2 text-sm text-[#8a5a52] group-hover:text-[#3b2f2f] transition-colors">
                ✨ {APP_CONFIG.stage3.envelopeHint}
              </span>
            </motion.button>
          </motion.div>
        )}

        {/* ================================================================ */}
        {/* FASE B: MEMBACA SURAT PANJANG                                     */}
        {/* ================================================================ */}
        {phase === 'reading' && (
          <motion.div
            key="reading-phase"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72, y: 20 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-5"
          >
            {/* Lembaran Kertas Surat Bergaris */}
            <div className="relative w-full lined-letter-paper sketch-box px-6 py-7 sm:px-10 sm:py-9 max-h-[62vh] sm:max-h-[65vh] overflow-y-auto">
              {/* Selotip pastel dekoratif di sudut atas */}
              <div className="w-20 h-5 bg-[#f4d7b5]/70 border border-[#b08d6c]/40 -rotate-3 mx-auto -mt-10 mb-5 rounded-xs" />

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

              {/* Satu-satunya tombol utama di bagian paling bawah surat */}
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

            {/* Kucing Punk di bagian bawah (tidak menutupi teks surat) */}
            <div className="w-full flex justify-end sm:pr-2">
              <KucingPunk
                message={APP_CONFIG.stage3.readingComments[commentIdx]}
                pose="front"
                mood="warm"
                size="sm"
                bubblePosition="left"
              />
            </div>
          </motion.div>
        )}

        {/* ================================================================ */}
        {/* FASE C: MELIPAT SURAT -> "I LOVE YOU" -> BUKET BUNGA KERTAS       */}
        {/* ================================================================ */}
        {(phase === 'folding' || phase === 'writing' || phase === 'bouquet') && (
          <motion.div
            key="bouquet-phase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 w-full max-w-xl flex flex-col items-center justify-center gap-5"
          >
            {/* Tahap 1 & 2: Kertas terlipat rapi menjadi persegi kecil + tulisan "I Love You" */}
            {(phase === 'folding' || phase === 'writing') && (
              <div className="flex flex-col items-center justify-center min-h-[280px]">
                <motion.div
                  initial={{ width: 280, height: 320, borderRadius: 12, rotate: 0 }}
                  animate={{
                    width: 176,
                    height: 136,
                    borderRadius: 10,
                    rotate: -2,
                  }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="relative bg-[#fffdf8] border-[2.5px] border-[#3b2f2f] shadow-[5px_5px_0px_rgba(59,47,47,0.16)] flex items-center justify-center overflow-hidden"
                >
                  {/* Garis lipatan kertas */}
                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#d4c0b0]/80" />
                  <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#d4c0b0]/60" />

                  {/* Animasi goresan tulisan tangan "I Love You" */}
                  {phase === 'writing' && (
                    <motion.div
                      initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.7 }}
                      animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                      transition={{ duration: 1.3, ease: 'easeInOut' }}
                      className="relative z-10 px-3 py-1"
                    >
                      <span className="font-caveat text-4xl font-bold text-[#b84444] tracking-wide">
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
                          transition={{ duration: 0.9, delay: 0.55 }}
                        />
                      </motion.svg>
                    </motion.div>
                  )}
                </motion.div>

                <p className="mt-4 text-sm sm:text-base text-[#7c6158] italic">
                  {phase === 'folding'
                    ? 'Melipat surat dengan rapi...'
                    : 'Menuliskan pesan kecil di atas lipatan kertas...'}
                </p>
              </div>
            )}

            {/* Tahap 3: Buket Bunga Kertas Mawar Merah Bata & Pink Lembut + Note Terselip */}
            {phase === 'bouquet' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative w-72 h-80 sm:w-80 sm:h-88 flex items-center justify-center">
                  {/* SVG Buket Bunga Kertas Hand-Drawn / Paper-Craft */}
                  <svg
                    viewBox="0 0 300 340"
                    className="w-full h-full drop-shadow-[0_10px_18px_rgba(59,47,47,0.16)] overflow-visible"
                    aria-label="Ilustrasi Buket Bunga Kertas"
                  >
                    {/* Kertas pembungkus belakang (kraft krem) */}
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

                    {/* Lipatan Kertas "I Love You" Diselipkan Manis di Atas Buket */}
                    <motion.g
                      initial={{ y: -72, rotate: -14, opacity: 0 }}
                      animate={{ y: 0, rotate: -6, opacity: 1 }}
                      transition={{
                        delay: 0.3,
                        duration: 0.85,
                        type: 'spring',
                        bounce: 0.35,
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

                    {/* Mawar Kertas 1 (Kiri — Merah Bata) */}
                    <g transform="translate(106, 152)">
                      <circle
                        cx="0"
                        cy="0"
                        r="26"
                        fill="#c4514b"
                        stroke="#3b2f2f"
                        strokeWidth="2.3"
                      />
                      <path
                        d="M-14,-8 C-4,-20 16,-14 14,2 C12,16 -8,18 -14,6 C-18,-2 -6,-12 4,-6 C10,-2 6,8 -2,6"
                        fill="none"
                        stroke="#3b2f2f"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Mawar Kertas 2 (Kanan — Merah Bata) */}
                    <g transform="translate(194, 152)">
                      <circle
                        cx="0"
                        cy="0"
                        r="25"
                        fill="#bc4b45"
                        stroke="#3b2f2f"
                        strokeWidth="2.3"
                      />
                      <path
                        d="M-12,-8 C-2,-18 16,-12 13,2 C10,15 -8,16 -13,5 C-16,-2 -4,-10 4,-5 C9,-1 5,7 -2,5"
                        fill="none"
                        stroke="#3b2f2f"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Mawar Kertas 3 (Tengah Atas — Pink Lembut) */}
                    <g transform="translate(150, 134)">
                      <circle
                        cx="0"
                        cy="0"
                        r="27"
                        fill="#f2acb4"
                        stroke="#3b2f2f"
                        strokeWidth="2.3"
                      />
                      <path
                        d="M-14,-8 C-3,-20 16,-14 14,2 C12,16 -8,18 -14,6 C-18,-2 -6,-12 4,-6 C10,-2 6,8 -2,6"
                        fill="none"
                        stroke="#3b2f2f"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Mawar Kertas 4 (Kiri Bawah — Pink Lembut) */}
                    <g transform="translate(124, 184)">
                      <circle
                        cx="0"
                        cy="0"
                        r="23"
                        fill="#f4bac0"
                        stroke="#3b2f2f"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M-11,-6 C-2,-16 13,-10 11,2 C9,12 -6,13 -10,4 C-13,-2 -4,-8 3,-4"
                        fill="none"
                        stroke="#3b2f2f"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Mawar Kertas 5 (Kanan Bawah — Merah Bata Muda) */}
                    <g transform="translate(176, 184)">
                      <circle
                        cx="0"
                        cy="0"
                        r="23"
                        fill="#d66963"
                        stroke="#3b2f2f"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M-11,-6 C-2,-16 13,-10 11,2 C9,12 -6,13 -10,4 C-13,-2 -4,-8 3,-4"
                        fill="none"
                        stroke="#3b2f2f"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Kertas Pembungkus Depan Buket */}
                    <path
                      d="M78,188 L150,218 L222,188 L178,308 Q150,318 122,308 Z"
                      fill="#edd7bc"
                      stroke="#3b2f2f"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M92,194 L150,224 L208,194"
                      fill="none"
                      stroke="#3b2f2f"
                      strokeWidth="2"
                    />

                    {/* Pita Merah Bata Cantik */}
                    <path
                      d="M126,262 Q150,270 174,262 L171,274 Q150,282 129,274 Z"
                      fill="#c84e4e"
                      stroke="#3b2f2f"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M150,268 C134,254 114,260 120,276 C126,284 142,276 150,270 Z"
                      fill="#d96262"
                      stroke="#3b2f2f"
                      strokeWidth="2"
                    />
                    <path
                      d="M150,268 C166,254 186,260 180,276 C174,284 158,276 150,270 Z"
                      fill="#d96262"
                      stroke="#3b2f2f"
                      strokeWidth="2"
                    />
                    <path
                      d="M146,274 L132,312 M154,274 L168,312"
                      stroke="#c84e4e"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Pesan hangat Kucing Punk + tombol cepat ke Tahap 4 */}
                <KucingPunk
                  message={APP_CONFIG.stage3.bouquetDialogue}
                  pose="front"
                  mood="warm"
                  size="sm"
                  bubblePosition="left"
                />

                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onComplete();
                  }}
                  className="sketch-btn bg-[#fff6e3] hover:bg-[#fcebd0] text-[#3b2f2f] text-sm sm:text-base font-bold px-5 py-2 cursor-pointer"
                >
                  {APP_CONFIG.stage3.continueFromBouquetLabel}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
