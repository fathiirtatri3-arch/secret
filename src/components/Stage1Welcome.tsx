import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import { KucingPunk, type CatMood, type CatPose } from './KucingPunk';
import { playMeow, playPaperFold, playPop } from '../utils/soundEffects';

interface Stage1WelcomeProps {
  onStartBgm?: () => void;
  onStartJourney: () => void;
}

// 0 = Adegan Pembuka Kejar Kecoa & Rem Mendadak, 1..4 = Langkah Interaktif, 5 = Membimbing ke kanan menuju Stage 2
type WelcomeStep = 0 | 1 | 2 | 3 | 4 | 5;
type ChaseSubPhase = 'chasing' | 'skidding' | 'noticing' | 'done';

/**
 * Ilustrasi SVG Kecoa Kecil Hand-Drawn berwarna cokelat sketsa
 * dengan antena bergerak & 6 kaki mungil yang mengayuh cepat.
 */
const SketchCockroach: React.FC = () => (
  <svg
    viewBox="0 0 84 44"
    className="w-16 h-9 sm:w-20 sm:h-10 overflow-visible drop-shadow-[0_3px_2px_rgba(59,47,47,0.18)]"
    aria-hidden="true"
  >
    {/* 6 kaki mungil bergerak cepat berlawanan fase */}
    <motion.g
      stroke="#3b2517"
      strokeWidth="1.9"
      strokeLinecap="round"
      animate={{ rotate: [-14, 14, -14] }}
      transition={{ duration: 0.14, repeat: Infinity, ease: 'linear' }}
      style={{ transformOrigin: '36px 26px' }}
    >
      <path d="M24,26 L18,38" />
      <path d="M36,27 L34,39" />
      <path d="M48,26 L53,38" />
    </motion.g>
    <motion.g
      stroke="#3b2517"
      strokeWidth="1.9"
      strokeLinecap="round"
      animate={{ rotate: [14, -14, 14] }}
      transition={{ duration: 0.14, repeat: Infinity, ease: 'linear' }}
      style={{ transformOrigin: '38px 26px' }}
    >
      <path d="M28,27 L25,39" />
      <path d="M41,27 L43,39" />
      <path d="M51,25 L59,36" />
    </motion.g>

    {/* Antena panjang bergoyang panik */}
    <motion.g
      fill="none"
      stroke="#3b2517"
      strokeWidth="1.6"
      strokeLinecap="round"
      animate={{ rotate: [-8, 10, -8] }}
      transition={{ duration: 0.22, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '56px 20px' }}
    >
      <path d="M57,18 C66,8 74,7 82,11" />
      <path d="M58,21 C68,18 75,20 82,25" />
    </motion.g>

    {/* Badan oval cokelat sketsa + segmen sayap */}
    <ellipse
      cx="36"
      cy="22"
      rx="20"
      ry="9.5"
      fill="#7a492b"
      stroke="#3b2517"
      strokeWidth="2.2"
    />
    <path
      d="M28,14 C31,20 31,24 28,30 M38,13 C41,20 41,24 38,31"
      fill="none"
      stroke="#53301b"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Kepala kecil kecoa */}
    <ellipse
      cx="55"
      cy="21"
      rx="6"
      ry="5.2"
      fill="#5e361e"
      stroke="#3b2517"
      strokeWidth="2"
    />
    {/* Mata mungil panik */}
    <circle cx="57.5" cy="19.5" r="1.4" fill="#fffaf2" />
  </svg>
);

/**
 * 3 Kepulan debu sketsa kecil di telapak kaki Kucing Punk saat mengerem mendadak.
 */
const SkidDustPuffs: React.FC = () => (
  <svg
    viewBox="0 0 120 60"
    className="w-28 h-14 overflow-visible pointer-events-none"
    aria-hidden="true"
  >
    {[
      { cx: 74, cy: 40, r: 10, dx: 26, dy: -12, delay: 0 },
      { cx: 56, cy: 44, r: 13, dx: 18, dy: -20, delay: 0.06 },
      { cx: 38, cy: 46, r: 8, dx: 10, dy: -10, delay: 0.12 },
    ].map((puff, idx) => (
      <motion.g
        key={idx}
        initial={{ x: 0, y: 0, scale: 0.35, opacity: 0.9 }}
        animate={{
          x: puff.dx,
          y: puff.dy,
          scale: [0.4, 1.15, 1.35],
          opacity: [0.9, 0.75, 0],
        }}
        transition={{ duration: 0.65, delay: puff.delay, ease: 'easeOut' }}
      >
        <circle
          cx={puff.cx}
          cy={puff.cy}
          r={puff.r}
          fill="#f2e6d8"
          stroke="#9c8678"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
      </motion.g>
    ))}
  </svg>
);

/**
 * Garis-garis siluet hembusan angin sketsa (SVG wind gusts)
 * yang berhembus lembut dari kanan ke kiri saat Polaroid datang / pergi.
 */
const WindGustLines: React.FC<{ gustKey: number }> = ({ gustKey }) => (
  <motion.svg
    key={gustKey}
    viewBox="0 0 900 260"
    className="pointer-events-none fixed inset-x-0 top-1/4 w-full max-w-5xl mx-auto h-52 sm:h-64 z-20 overflow-visible"
    aria-hidden="true"
    initial={{ opacity: 0 }}
    animate={{ opacity: [0, 0.85, 0.85, 0] }}
    transition={{ duration: 1.35, times: [0, 0.2, 0.72, 1], ease: 'easeInOut' }}
  >
    <motion.path
      d="M 880,68 C 720,42 560,96 380,66 C 280,50 220,76 170,68 C 140,62 132,36 158,30 C 180,25 190,48 168,54"
      fill="none"
      stroke="#9e8577"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={{ pathLength: 0, pathOffset: 0 }}
      animate={{ pathLength: [0, 0.55, 0], pathOffset: [0, 0.35, 1] }}
      transition={{ duration: 1.25, ease: 'easeInOut' }}
    />
    <motion.path
      d="M 900,132 C 740,118 600,162 430,136 C 300,116 180,144 60,126"
      fill="none"
      stroke="#b49a8b"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeDasharray="10 6"
      initial={{ pathLength: 0, pathOffset: 0 }}
      animate={{ pathLength: [0, 0.65, 0], pathOffset: [0, 0.28, 1] }}
      transition={{ duration: 1.15, delay: 0.08, ease: 'easeInOut' }}
    />
    <motion.path
      d="M 840,196 C 680,214 540,174 390,198 C 310,210 250,188 210,196 C 188,200 186,222 206,224 C 222,226 226,208 210,206"
      fill="none"
      stroke="#a88f80"
      strokeWidth="2.4"
      strokeLinecap="round"
      initial={{ pathLength: 0, pathOffset: 0 }}
      animate={{ pathLength: [0, 0.5, 0], pathOffset: [0, 0.38, 1] }}
      transition={{ duration: 1.2, delay: 0.14, ease: 'easeInOut' }}
    />
  </motion.svg>
);

export const Stage1Welcome: React.FC<Stage1WelcomeProps> = ({
  onStartBgm,
  onStartJourney,
}) => {
  const [step, setStep] = useState<WelcomeStep>(0);
  const [chaseSubPhase, setChaseSubPhase] = useState<ChaseSubPhase>('chasing');
  const [showCockroach, setShowCockroach] = useState(true);
  const [step1ButtonReady, setStep1ButtonReady] = useState(false);
  const [step2Landed, setStep2Landed] = useState(false);
  const [step2ButtonReady, setStep2ButtonReady] = useState(false);
  const [windGustKey, setWindGustKey] = useState(0);

  const dialogues = APP_CONFIG.stage1.dialogues;

  // FASE 0: Timeline Kejar Kecoa (2.8s) -> Jeda Reaksi Sadar Ada Adis (0.7s) -> Masuk Langkah 1 (3.5s)
  useEffect(() => {
    setStep(0);
    setChaseSubPhase('chasing');
    setShowCockroach(true);

    // 1.70s: Kucing Punk tiba di tengah layar (x: 0) & mengerem mendadak + debu, sambil melihat kecoa kabur ke kanan
    const skidTimer = window.setTimeout(() => {
      setChaseSubPhase('skidding');
    }, 1700);

    // 2.80s: Kecoa keluar sepenuhnya di kanan layar
    const cockroachExitTimer = window.setTimeout(() => {
      setShowCockroach(false);
    }, 2800);

    // 3.05s: Kucing Punk menoleh ke depan dan kaget sadar ada Adis di layar (mood="alert")
    const noticeTimer = window.setTimeout(() => {
      setChaseSubPhase('noticing');
    }, 3050);

    // 3.50s (0.7s setelah kecoa keluar): Munculkan judul "Hai, Adis ✨" + bubble perkenalan (Langkah 1)
    const introTimer = window.setTimeout(() => {
      setChaseSubPhase('done');
      setStep(1);
    }, 3500);

    return () => {
      window.clearTimeout(skidTimer);
      window.clearTimeout(cockroachExitTimer);
      window.clearTimeout(noticeTimer);
      window.clearTimeout(introTimer);
    };
  }, []);

  // Langkah 1: Tunggu sampai efek ketikan (24ms/karakter) selesai + jeda singkat sebelum tombol "Lanjut 🐾" muncul
  useEffect(() => {
    if (step !== 1) return;
    setStep1ButtonReady(false);
    const typeDurationMs = dialogues[0].length * 24 + 450;
    const timer = window.setTimeout(() => {
      setStep1ButtonReady(true);
    }, typeDurationMs);
    return () => window.clearTimeout(timer);
  }, [step, dialogues]);

  // Langkah 2: Setelah Polaroid mendarat (~900ms), Kucing Punk bereaksi; setelah ketikan selesai, muncul tombol "Selanjutnya →"
  useEffect(() => {
    if (step !== 2) return;
    setStep2Landed(false);
    setStep2ButtonReady(false);

    const landTimer = window.setTimeout(() => {
      setStep2Landed(true);
    }, 900);

    const buttonTimer = window.setTimeout(
      () => {
        setStep2ButtonReady(true);
      },
      900 + dialogues[1].length * 24 + 350
    );

    return () => {
      window.clearTimeout(landTimer);
      window.clearTimeout(buttonTimer);
    };
  }, [step, dialogues]);

  // Langkah 3: Setelah Polaroid terhempas ke kiri & dialog singkat selesai (~1.5 detik jeda), otomatis lanjut ke Langkah 4
  useEffect(() => {
    if (step !== 3) return;
    const autoNextMs = dialogues[2].length * 24 + 1600;
    const timer = window.setTimeout(() => {
      setStep(4);
    }, autoNextMs);
    return () => window.clearTimeout(timer);
  }, [step, dialogues]);

  const handleGoToStep2 = useCallback(() => {
    if (step !== 1) return;
    playPaperFold();
    setWindGustKey((k) => k + 1);
    setStep(2);
  }, [step]);

  const handleGoToStep3 = useCallback(() => {
    if (step !== 2) return;
    playPaperFold();
    setWindGustKey((k) => k + 1);
    setStep(3);
  }, [step]);

  const handleGoToStep4 = useCallback(() => {
    if (step !== 3) return;
    playPop();
    setStep(4);
  }, [step]);

  // Langkah 5: Jeda 0.3 detik, lalu Kucing Punk berjalan santai ke kanan (2.4 detik) -> pindah ke Stage 2
  useEffect(() => {
    if (step !== 5) return;
    const timer = window.setTimeout(() => {
      onStartJourney();
    }, 2700);
    return () => window.clearTimeout(timer);
  }, [step, onStartJourney]);

  const handleStart = () => {
    if (step !== 4) return;
    onStartBgm?.();
    playMeow();
    setStep(5);
  };

  // Tentukan pesan, pose, dan mood Kucing Punk di tiap fase & langkah
  const currentMessage =
    step === 0
      ? undefined
      : step === 1
        ? dialogues[0]
        : step === 2
          ? step2Landed
            ? dialogues[1]
            : undefined
          : step === 3
            ? dialogues[2]
            : step === 4
              ? dialogues[3]
              : APP_CONFIG.stage1.leadOutDialogue;

  const currentPose: CatPose =
    step === 0
      ? chaseSubPhase === 'skidding'
        ? 'lookRight'
        : 'front'
      : step === 2 && step2Landed
        ? 'lookRight'
        : 'front';

  const currentMood: CatMood =
    step === 0
      ? chaseSubPhase === 'noticing'
        ? 'alert'
        : chaseSubPhase === 'skidding'
          ? 'curious'
          : 'excited'
      : step === 2 && step2Landed
        ? 'excited'
        : step === 3
          ? 'curious'
          : 'happy';

  const handleBubbleClick =
    step === 1
      ? handleGoToStep2
      : step === 2 && step2ButtonReady
        ? handleGoToStep3
        : step === 3
          ? handleGoToStep4
          : undefined;

  const bubbleHint =
    step === 1 && step1ButtonReady
      ? 'Ketuk bubble atau tombol Lanjut →'
      : step === 2 && step2ButtonReady
        ? 'Ketuk untuk lanjut →'
        : undefined;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        x: '-100vw',
        opacity: 0,
        transition: { duration: 0.65, ease: 'easeInOut' },
      }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      style={{ transformOrigin: 'left center' }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-20 pb-12 overflow-hidden"
    >
      {/* Efek Garis Siluet Hembusan Angin saat Langkah 2 & 3 */}
      {windGustKey > 0 && <WindGustLines gustKey={windGustKey} />}

      {/* Judul pembuka — TERSEMBUNYI selama Fase 0 dan saat membimbing keluar (Langkah 5) */}
      <div className="relative z-20 text-center mb-6 min-h-[86px] flex flex-col items-center justify-center">
        <AnimatePresence>
          {step >= 1 && step <= 4 && (
            <motion.div
              key="welcome-header"
              initial={{ opacity: 0, y: 14, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="flex flex-col items-center"
            >
              <span className="inline-block text-xs sm:text-sm tracking-widest uppercase text-[#9c6b53] bg-[#f8e7d5]/80 px-3 py-1 rounded-full border border-[#3b2f2f]/20 mb-2">
                Catatan Kecil Untuk {APP_CONFIG.recipientName}
              </span>
              <h1 className="font-caveat text-4xl sm:text-5xl font-bold text-[#3b2f2f]">
                Hai, {APP_CONFIG.recipientName} ✨
              </h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panggung Utama: Adegan Kejar Kecoa + Kucing Punk + Polaroid 3D */}
      <div className="relative w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center pt-28 sm:pt-32 min-h-[340px] sm:min-h-[370px]">
        {/* Kecoa Kecil berlari melintasi layar dari kiri (-52vw) hingga keluar kanan (+55vw) selama 2.8 detik */}
        {showCockroach && (
          <motion.div
            initial={{ x: '-52vw', y: 68 }}
            animate={{ x: '55vw', y: 68 }}
            transition={{ duration: 2.8, ease: 'linear' }}
            className="pointer-events-none absolute z-20 left-1/2 -translate-x-1/2"
          >
            <SketchCockroach />
          </motion.div>
        )}

        {/* Maskot Kucing Punk: lari kejar kecoa -> rem di tengah -> di akhir Stage 1 berjalan santai ke kanan (2.4s) */}
        <motion.div
          initial={{ x: '-62vw', rotate: 4 }}
          animate={
            step === 5
              ? { x: '56vw', rotate: 0 }
              : chaseSubPhase === 'chasing'
                ? { x: 0, rotate: 4 }
                : chaseSubPhase === 'skidding'
                  ? { x: [0, 14, 0], rotate: [4, -14, 3, 0] }
                  : { x: 0, rotate: 0 }
          }
          transition={
            step === 5
              ? {
                  x: { delay: 0.3, duration: 2.4, ease: 'easeInOut' },
                  rotate: { duration: 0.2 },
                }
              : chaseSubPhase === 'chasing'
                ? {
                    x: {
                      duration: 1.7,
                      ease: 'easeOut',
                    },
                    rotate: { duration: 0.2 },
                  }
                : chaseSubPhase === 'skidding'
                  ? { duration: 0.45, ease: 'easeOut' }
                  : { duration: 0.3 }
          }
          className="relative z-10 my-2"
        >
          <KucingPunk
            message={currentMessage}
            pose={currentPose}
            mood={currentMood}
            size="lg"
            walkIn={false}
            isRunning={chaseSubPhase === 'chasing'}
            forceWalk={step === 5}
            patrol={step >= 1 && step <= 4}
            onBubbleClick={handleBubbleClick}
            bubbleHint={bubbleHint}
          />

          {/* Kepulan debu sketsa di telapak kaki saat mengerem mendadak */}
          {chaseSubPhase === 'skidding' && (
            <div className="pointer-events-none absolute -bottom-1 right-0 z-20">
              <SkidDustPuffs />
            </div>
          )}
        </motion.div>

        {/* ================================================================ */}
        {/* FOTO POLAROID 3D KUCING PUNK TERHEMPAS ANGIN (LANGKAH 2 & 3)     */}
        {/* ================================================================ */}
        <AnimatePresence>
          {step === 2 && (
            <motion.div
              key="kucing-punk-polaroid"
              initial={{
                x: 560,
                y: -90,
                rotateZ: 28,
                scale: 0.72,
                opacity: 0,
              }}
              animate={{
                x: 0,
                y: [0, -8, 0],
                rotateZ: 6,
                scale: 1,
                opacity: 1,
              }}
              exit={{
                x: -720,
                y: -95,
                rotateZ: -34,
                scale: 0.68,
                opacity: 0,
                transition: { duration: 1.05, ease: [0.4, 0, 0.2, 1] },
              }}
              transition={{
                x: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
                rotateZ: { duration: 1.05, ease: 'easeOut' },
                scale: { duration: 0.9, ease: 'easeOut' },
                opacity: { duration: 0.45 },
                y: {
                  delay: 1.05,
                  duration: 3.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              style={{ perspective: '1000px' }}
              className="mt-4 lg:mt-0 lg:absolute lg:right-2 xl:right-6 lg:top-0 z-20"
            >
              {/* Inner 3D Card yang berputar 360° memperlihatkan sisi belakang & depan */}
              <motion.div
                initial={{ rotateY: 360, rotateX: 16 }}
                animate={{ rotateY: 0, rotateX: 0 }}
                exit={{
                  rotateY: -300,
                  rotateX: -12,
                  transition: { duration: 1.0, ease: 'easeIn' },
                }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-60 sm:w-68"
              >
                {/* SISI DEPAN POLAROID */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="w-full bg-[#fffefb] p-3 pb-5 border-2 border-[#3b2f2f] rounded-[4px] shadow-[6px_7px_0px_rgba(59,47,47,0.18)]"
                >
                  <div className="w-14 h-4 bg-[#f4d7b5]/75 border border-[#b08d6c]/40 -rotate-2 mx-auto -mt-5 mb-2 rounded-xs" />

                  <div className="w-full aspect-[4/4.2] bg-[#efe5d8] border border-[#3b2f2f]/25 overflow-hidden rounded-[2px]">
                    <img
                      src={encodeURI(APP_CONFIG.assets.kucingPunkPhoto)}
                      alt="Foto Kucing Punk"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <p className="mt-3 font-caveat text-2xl sm:text-[26px] font-bold text-center text-[#3b2f2f] leading-tight">
                    {APP_CONFIG.stage1.polaroidCaption}
                  </p>
                </div>

                {/* SISI BELAKANG POLAROID (Punggung Kertas Krem Sketsa + Stempel Kecil) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 w-full h-full bg-[#f5e9d8] p-4 border-2 border-[#3b2f2f] rounded-[4px] shadow-[6px_7px_0px_rgba(59,47,47,0.18)] flex flex-col items-center justify-between"
                >
                  <div className="w-full h-full border border-dashed border-[#b69c88] rounded-xs p-4 flex flex-col items-center justify-center gap-3">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#a66258] flex flex-col items-center justify-center -rotate-12 text-[#a66258]">
                      <span className="text-xs font-bold tracking-widest uppercase">
                        PUNK
                      </span>
                      <span className="text-base leading-none">🐾</span>
                    </div>
                    <div className="w-24 space-y-2 opacity-45">
                      <div className="h-[2px] bg-[#8d7465] rounded-full" />
                      <div className="h-[2px] bg-[#8d7465] rounded-full w-4/5 mx-auto" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pengingat earphone kecil khusus di Langkah 4 */}
      <AnimatePresence>
        {step === 4 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-2 mb-3 flex items-center gap-2 text-xs sm:text-sm text-[#7a5a4e] bg-[#fffaf2] px-3.5 py-1.5 rounded-full border border-dashed border-[#b08d7b]"
          >
            <Volume2 className="w-4 h-4 text-[#c96b6b] shrink-0" />
            <span>Disarankan pakai earphone & nyalakan volume ya 🎧</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Area Tombol Aksi Bertahap (Tersembunyi selama Fase 0) */}
      <div className="mt-4 min-h-[72px] flex flex-col items-center justify-center gap-3">
        <AnimatePresence mode="wait">
          {step === 1 && step1ButtonReady && (
            <motion.button
              key="btn-step-1"
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleGoToStep2}
              className="sketch-btn bg-[#fff6e3] hover:bg-[#fdefd0] text-[#3b2f2f] font-bold text-lg px-7 py-2.5 cursor-pointer"
            >
              {APP_CONFIG.stage1.nextButtonLabel}
            </motion.button>
          )}

          {step === 2 && step2ButtonReady && (
            <motion.button
              key="btn-step-2"
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleGoToStep3}
              className="sketch-btn bg-[#fff6e3] hover:bg-[#fdefd0] text-[#3b2f2f] font-bold text-lg px-7 py-2.5 cursor-pointer"
            >
              {APP_CONFIG.stage1.step2ButtonLabel}
            </motion.button>
          )}

          {step === 3 && (
            <motion.button
              key="btn-step-3"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              exit={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              onClick={handleGoToStep4}
              className="text-xs sm:text-sm text-[#8a6d60] hover:text-[#3b2f2f] underline underline-offset-4 cursor-pointer"
            >
              {APP_CONFIG.stage1.step3ButtonLabel}
            </motion.button>
          )}

          {step === 4 && (
            <motion.button
              key="btn-step-4"
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleStart}
              className="sketch-btn bg-[#f5c7c7] hover:bg-[#f0b4b4] text-[#3b2f2f] font-bold text-xl px-8 py-3 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-[#9c3e3e]" />
              <span>{APP_CONFIG.stage1.startButtonLabel}</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Indikator 4 langkah (muncul mulai Langkah 1 hingga 4) */}
        {step >= 1 && step <= 4 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mt-1"
          >
            {([1, 2, 3, 4] as const).map((idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === step ? 'w-6 bg-[#c96b6b]' : 'w-2 bg-[#d6c2b4]'
                }`}
              />
            ))}
          </motion.div>
        )}
      </div>
    </motion.section>
  );
};
