import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Lock, Unlock } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import { KucingPunk } from './KucingPunk';
import { playPaperFold, playPop, playSuccessChime } from '../utils/soundEffects';

interface Stage2PasswordProps {
  onSuccess: () => void;
}

type IntroPhase = 'walkIn' | 'lookUp' | 'falling' | 'impact' | 'ready';

/**
 * Efek garis hembusan angin & kepulan debu sketsa yang menyembur keluar
 * dari sisi kiri dan sisi kanan bawah kotak saat kotak password mendarat menghentak.
 */
const ImpactWindBurst: React.FC = () => (
  <div
    className="pointer-events-none absolute -inset-x-24 -bottom-6 h-28 z-20 flex items-end justify-between overflow-visible"
    aria-hidden="true"
  >
    {/* Semburan angin & debu sisi KIRI */}
    <svg viewBox="0 0 180 90" className="w-40 h-20 overflow-visible">
      <motion.path
        d="M 165,68 C 120,66 75,58 18,46"
        fill="none"
        stroke="#8d7465"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: [0, 1], opacity: [0.9, 0.75, 0] }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
      <motion.path
        d="M 170,76 C 115,78 68,78 10,72"
        fill="none"
        stroke="#a99080"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="8 5"
        initial={{ pathLength: 0, opacity: 0.85 }}
        animate={{ pathLength: [0, 1], opacity: [0.85, 0.65, 0] }}
        transition={{ duration: 0.8, delay: 0.04, ease: 'easeOut' }}
      />
      {[
        { cx: 138, cy: 66, r: 10, dx: -52, dy: -16 },
        { cx: 118, cy: 74, r: 13, dx: -74, dy: -8 },
      ].map((p, idx) => (
        <motion.circle
          key={idx}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill="#f2e6d8"
          stroke="#9c8678"
          strokeWidth="1.7"
          strokeDasharray="4 3"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0.9 }}
          animate={{ x: p.dx, y: p.dy, scale: [0.4, 1.25], opacity: [0.9, 0] }}
          transition={{ duration: 0.75, delay: idx * 0.06, ease: 'easeOut' }}
        />
      ))}
    </svg>

    {/* Semburan angin & debu sisi KANAN (menerpa Kucing Punk) */}
    <svg viewBox="0 0 180 90" className="w-40 h-20 overflow-visible">
      <motion.path
        d="M 15,68 C 60,66 105,58 162,46"
        fill="none"
        stroke="#8d7465"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: [0, 1], opacity: [0.9, 0.75, 0] }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
      <motion.path
        d="M 10,76 C 65,78 112,78 170,72"
        fill="none"
        stroke="#a99080"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="8 5"
        initial={{ pathLength: 0, opacity: 0.85 }}
        animate={{ pathLength: [0, 1], opacity: [0.85, 0.65, 0] }}
        transition={{ duration: 0.8, delay: 0.04, ease: 'easeOut' }}
      />
      {[
        { cx: 42, cy: 66, r: 10, dx: 52, dy: -16 },
        { cx: 62, cy: 74, r: 13, dx: 74, dy: -8 },
      ].map((p, idx) => (
        <motion.circle
          key={idx}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill="#f2e6d8"
          stroke="#9c8678"
          strokeWidth="1.7"
          strokeDasharray="4 3"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0.9 }}
          animate={{ x: p.dx, y: p.dy, scale: [0.4, 1.25], opacity: [0.9, 0] }}
          transition={{ duration: 0.75, delay: idx * 0.06, ease: 'easeOut' }}
        />
      ))}
    </svg>
  </div>
);

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  emoji: idx % 3 === 0 ? '✨' : idx % 3 === 1 ? '💕' : '⭐',
  x: (Math.random() - 0.5) * 320,
  y: -120 - Math.random() * 140,
  rotate: (Math.random() - 0.5) * 360,
  delay: Math.random() * 0.2,
}));

export const Stage2Password: React.FC<Stage2PasswordProps> = ({
  onSuccess,
}) => {
  const [introPhase, setIntroPhase] = useState<IntroPhase>('walkIn');
  const [hasDodged, setHasDodged] = useState(false);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0); // 0 = belum hint, 1 = kotak 1-2, 2 = kotak 3-4, 3 = kotak 5-6
  const [isShaking, setIsShaking] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [catMessage, setCatMessage] = useState<string>(
    APP_CONFIG.stage2.initialDialogue
  );

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [pair1, pair2, pair3] = APP_CONFIG.password.pairs;

  // Adegan Pembuka Stage 2 (sinkronisasi tanpa tabrakan):
  // Fase A (0.35s - 2.75s): Kucing Punk berjalan santai dari kiri (-56vw) -> tengah (2.4s)
  // Fase B (2.75s - 3.85s): Mendongak kaget ke atas + bayangan oval gelap membesar (1.1s)
  // Fase C1 (3.85s - 4.60s): Tepat saat kotak mulai meluncur jatuh (t=0.0s), Kucing Punk SEKETIKA melompat cepat menghindar ke kanan (0.32s) sehingga sudah aman sebelum kotak mencapai lantai (0.75s)
  // Fase C2 (4.60s - 5.50s): Kotak menyentuh lantai (squash & bounce) + angin & debu + Kucing Punk menahan angin (0.9s)
  // Fase D (5.50s+): Kembali santai + muncul dialog pertama + mulai timer bantuan 3 menit
  useEffect(() => {
    const tLookUp = window.setTimeout(() => {
      setIntroPhase('lookUp');
    }, 2750);

    const tFalling = window.setTimeout(() => {
      setIntroPhase('falling');
      setHasDodged(true);
    }, 3850);

    const tImpact = window.setTimeout(() => {
      setIntroPhase('impact');
      playPop();
      playPaperFold();
    }, 4600);

    const tReady = window.setTimeout(() => {
      setIntroPhase('ready');
    }, 5500);

    return () => {
      window.clearTimeout(tLookUp);
      window.clearTimeout(tFalling);
      window.clearTimeout(tImpact);
      window.clearTimeout(tReady);
    };
  }, []);

  const triggerShake = useCallback(() => {
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 500);
  }, []);

  // Aktifkan mode bantuan bertahap (otomatis setelah 3 menit atau saat tombol bantuan diklik)
  const activateHintMode = useCallback(
    (currentDigits: string[]) => {
      if (isSolved) return;
      const p1 = `${currentDigits[0]}${currentDigits[1]}`;
      const p2 = `${currentDigits[2]}${currentDigits[3]}`;

      if (p1 === pair1 && p2 === pair2) {
        setHintStep(3);
        setCatMessage(APP_CONFIG.stage2.hints.step3);
        window.setTimeout(() => inputRefs.current[4]?.focus(), 100);
      } else if (p1 === pair1) {
        setHintStep(2);
        setCatMessage(APP_CONFIG.stage2.hints.step2);
        window.setTimeout(() => inputRefs.current[2]?.focus(), 100);
      } else {
        setHintStep(1);
        setCatMessage(APP_CONFIG.stage2.hints.step1);
        window.setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    },
    [isSolved, pair1, pair2]
  );

  // Timer 3 menit idle untuk bantuan otomatis (baru aktif setelah fase pembuka selesai)
  useEffect(() => {
    if (introPhase !== 'ready' || isSolved || hintStep > 0) return;

    const timer = window.setTimeout(() => {
      activateHintMode(digits);
    }, APP_CONFIG.password.hintDelayMs);

    return () => window.clearTimeout(timer);
  }, [introPhase, isSolved, hintStep, activateHintMode, digits]);

  // Fokus awal ke kotak pertama setelah adegan pembuka selesai
  useEffect(() => {
    if (introPhase !== 'ready') return;
    const t = window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 250);
    return () => window.clearTimeout(t);
  }, [introPhase]);

  const handleSolved = useCallback(() => {
    setIsSolved(true);
    setCatMessage(APP_CONFIG.stage2.successDialogue);
    playSuccessChime();
    window.setTimeout(() => {
      onSuccess();
    }, 1850);
  }, [onSuccess]);

  const isBoxLocked = (idx: number): boolean => {
    if (isSolved) return true;
    if (hintStep === 2 && idx < 2) return true;
    if (hintStep === 3 && idx < 4) return true;
    return false;
  };

  const isBoxBlurred = (idx: number): boolean => {
    if (isSolved || hintStep === 0) return false;
    if (hintStep === 1 && idx >= 2) return true;
    if (hintStep === 2 && idx >= 4) return true;
    return false;
  };

  const isBoxHighlighted = (idx: number): boolean => {
    if (isSolved || hintStep === 0) return false;
    if (hintStep === 1 && (idx === 0 || idx === 1)) return true;
    if (hintStep === 2 && (idx === 2 || idx === 3)) return true;
    if (hintStep === 3 && (idx === 4 || idx === 5)) return true;
    return false;
  };

  const evaluateDigits = (nextDigits: string[]) => {
    // Mode Bantuan Bertahap aktif: validasi per pasang digit
    if (hintStep === 1) {
      if (nextDigits[0] && nextDigits[1]) {
        const entered = `${nextDigits[0]}${nextDigits[1]}`;
        if (entered === pair1) {
          playPop();
          setHintStep(2);
          setCatMessage(APP_CONFIG.stage2.hints.step2);
          window.setTimeout(() => inputRefs.current[2]?.focus(), 120);
        } else {
          triggerShake();
          setCatMessage(APP_CONFIG.stage2.wrongDialogue);
          window.setTimeout(() => {
            setDigits((prev) => ['', '', prev[2], prev[3], prev[4], prev[5]]);
            inputRefs.current[0]?.focus();
          }, 420);
        }
      }
      return;
    }

    if (hintStep === 2) {
      if (nextDigits[2] && nextDigits[3]) {
        const entered = `${nextDigits[2]}${nextDigits[3]}`;
        if (entered === pair2) {
          playPop();
          setHintStep(3);
          setCatMessage(APP_CONFIG.stage2.hints.step3);
          window.setTimeout(() => inputRefs.current[4]?.focus(), 120);
        } else {
          triggerShake();
          setCatMessage(APP_CONFIG.stage2.wrongDialogue);
          window.setTimeout(() => {
            setDigits((prev) => [prev[0], prev[1], '', '', prev[4], prev[5]]);
            inputRefs.current[2]?.focus();
          }, 420);
        }
      }
      return;
    }

    if (hintStep === 3) {
      if (nextDigits[4] && nextDigits[5]) {
        const entered = `${nextDigits[4]}${nextDigits[5]}`;
        if (entered === pair3) {
          handleSolved();
        } else {
          triggerShake();
          setCatMessage(APP_CONFIG.stage2.wrongDialogue);
          window.setTimeout(() => {
            setDigits((prev) => [prev[0], prev[1], prev[2], prev[3], '', '']);
            inputRefs.current[4]?.focus();
          }, 420);
        }
      }
      return;
    }

    // Mode Normal (belum hint): validasi ketika semua 6 digit terisi
    if (nextDigits.every((d) => d !== '')) {
      const fullCode = nextDigits.join('');
      if (fullCode === APP_CONFIG.password.full) {
        handleSolved();
      } else {
        triggerShake();
        setCatMessage(APP_CONFIG.stage2.wrongDialogue);
        window.setTimeout(() => {
          setDigits(['', '', '', '', '', '']);
          inputRefs.current[0]?.focus();
        }, 480);
      }
    }
  };

  const handleChange = (idx: number, rawValue: string) => {
    if (isBoxLocked(idx) || isBoxBlurred(idx) || isSolved) return;

    const clean = rawValue.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }

    const digit = clean.slice(-1);
    const next = [...digits];
    next[idx] = digit;
    setDigits(next);
    playPop();

    // Auto-focus ke kotak berikutnya jika tersedia & tidak diblur
    const nextIdx = idx + 1;
    if (nextIdx < 6 && !isBoxBlurred(nextIdx) && !isBoxLocked(nextIdx)) {
      inputRefs.current[nextIdx]?.focus();
    }

    evaluateDigits(next);
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace') {
      if (digits[idx] === '' && idx > 0 && !isBoxLocked(idx - 1)) {
        const prevIdx = idx - 1;
        const next = [...digits];
        next[prevIdx] = '';
        setDigits(next);
        inputRefs.current[prevIdx]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0 && !isBoxLocked(idx - 1)) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5 && !isBoxBlurred(idx + 1)) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (isSolved || hintStep > 0) return;
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
    evaluateDigits(next);
  };

  const renderInputBox = (idx: number) => {
    const locked = isBoxLocked(idx);
    const blurred = isBoxBlurred(idx);
    const highlighted = isBoxHighlighted(idx);

    return (
      <input
        key={idx}
        ref={(el) => {
          inputRefs.current[idx] = el;
        }}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={1}
        value={digits[idx]}
        disabled={locked || blurred || isSolved}
        onChange={(e) => handleChange(idx, e.target.value)}
        onKeyDown={(e) => handleKeyDown(idx, e)}
        onPaste={handlePaste}
        aria-label={`Angka password ke-${idx + 1}`}
        className={`w-10 h-13 sm:w-12 sm:h-15 text-center font-caveat text-3xl sm:text-4xl font-bold rounded-xl border-2 transition-all duration-300 outline-none ${
          locked
            ? 'bg-[#e5f4e5] border-[#4b8b55] text-[#286332] shadow-inner'
            : blurred
              ? 'bg-[#f4ece3] border-[#c5b5a8] text-[#9b8c80] opacity-30 blur-[2px] cursor-not-allowed'
              : highlighted
                ? 'bg-[#fffdf5] border-[#d96b6b] text-[#3b2f2f] ring-4 ring-[#f7c8c8]/80 scale-105'
                : 'bg-[#fffdf9] border-[#4a3a37] text-[#3b2f2f] focus:border-[#c95b5b] focus:ring-3 focus:ring-[#f5c7c7]/70'
        }`}
      />
    );
  };

  const boxHasDropped =
    introPhase === 'falling' || introPhase === 'impact' || introPhase === 'ready';

  return (
    <motion.section
      initial={{ x: '100vw', opacity: 1 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{
        scale: 1.45,
        opacity: 0,
        filter: 'blur(4px)',
        transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] },
      }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-24 pb-16 overflow-hidden"
    >
      {/* Layout responsif: Wadah Password (kiri/tengah) + Kucing Punk (kanan) */}
      <div className="relative w-full max-w-4xl flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 min-h-[300px]">
        {/* Slot Kiri/Tengah: Bayangan Benda Jatuh (Fase B) -> Kotak Kode Meluncur Jatuh dari Atas (Fase C & D) */}
        <div className="order-2 lg:order-1 relative w-full max-w-md min-h-[250px] flex items-center justify-center">
          {/* Fase B & awal jatuh: Bayangan oval gelap membesar di lantai selama 1.1 detik */}
          <AnimatePresence>
            {(introPhase === 'lookUp' || introPhase === 'falling') && (
              <motion.div
                key="drop-shadow"
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.35 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 1.1, ease: 'easeIn' }}
                className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-72 h-11 rounded-full bg-[#2a1f1b] blur-[5px]"
              />
            )}
          </AnimatePresence>

          {/* Kotak "Kode Rahasia Kita" selalu ter-render di atas luar viewport (y: -750) lalu meluncur jatuh mulus ke y: 0 */}
          <motion.div
            initial={{ y: -750, opacity: 1, scale: 0.96, scaleY: 1 }}
            animate={
              !boxHasDropped
                ? { y: -750, opacity: 1, scale: 0.96, scaleY: 1 }
                : isShaking
                  ? {
                      x: [0, -10, 10, -8, 8, -4, 4, 0],
                      y: 0,
                      opacity: 1,
                      scale: 1,
                      scaleY: 1,
                    }
                  : introPhase === 'impact'
                    ? {
                        x: 0,
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        scaleY: [1, 0.92, 1.03, 1],
                      }
                    : { x: 0, y: 0, opacity: 1, scale: 1, scaleY: 1 }
            }
            transition={
              isShaking
                ? { duration: 0.45 }
                : introPhase === 'falling'
                  ? {
                      y: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                    }
                  : introPhase === 'impact'
                    ? {
                        scaleY: { duration: 0.42, ease: 'easeOut' },
                      }
                    : { duration: 0.2 }
            }
            style={{ transformOrigin: 'bottom center' }}
            className={`relative w-full bg-[#fffaf2] px-5 py-7 sm:px-7 sm:py-8 sketch-box-red ${
              !boxHasDropped ? 'pointer-events-none' : ''
            }`}
          >
            {/* Semburan garis angin & kepulan debu sketsa dari sisi kiri & kanan bawah kotak saat menyentuh lantai */}
            {introPhase === 'impact' && <ImpactWindBurst />}
          {/* Confetti Bintang/Hati saat benar */}
          <AnimatePresence>
            {isSolved && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-20">
                {CONFETTI_PIECES.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.5, rotate: 0 }}
                    animate={{
                      opacity: [1, 1, 0],
                      x: piece.x,
                      y: piece.y,
                      scale: [0.6, 1.25, 0.9],
                      rotate: piece.rotate,
                    }}
                    transition={{
                      duration: 1.5,
                      delay: piece.delay,
                      ease: 'easeOut',
                    }}
                    className="absolute text-xl sm:text-2xl"
                  >
                    {piece.emoji}
                  </motion.span>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Header kotak password */}
          <div className="flex flex-col items-center text-center mb-6">
            <div
              className={`w-11 h-11 rounded-full border-2 flex items-center justify-center mb-2.5 transition-colors ${
                isSolved
                  ? 'bg-[#dff3df] border-[#4b8b55] text-[#2c6b36]'
                  : 'bg-[#fce8e8] border-[#b84a4a] text-[#b84a4a]'
              }`}
            >
              {isSolved ? (
                <Unlock className="w-5 h-5" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <h2 className="font-caveat text-3xl sm:text-4xl font-bold text-[#3b2f2f]">
              {APP_CONFIG.stage2.title}
            </h2>
            <p className="text-sm sm:text-base text-[#7a645a] mt-0.5">
              {APP_CONFIG.stage2.subtitle}
            </p>
          </div>

          {/* 6 Kotak Input: [ ][ ] - [ ][ ] - [ ][ ] */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5">
              {renderInputBox(0)}
              {renderInputBox(1)}
            </div>

            <span className="font-caveat text-2xl sm:text-3xl font-bold text-[#b84a4a] px-0.5 select-none">
              -
            </span>

            <div className="flex items-center gap-1.5">
              {renderInputBox(2)}
              {renderInputBox(3)}
            </div>

            <span className="font-caveat text-2xl sm:text-3xl font-bold text-[#b84a4a] px-0.5 select-none">
              -
            </span>

            <div className="flex items-center gap-1.5">
              {renderInputBox(4)}
              {renderInputBox(5)}
            </div>
          </div>

          {/* Indikator progres bantuan bertahap */}
          {hintStep > 0 && !isSolved && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-center text-xs sm:text-sm text-[#9c5a5a] bg-[#fdf0f0] border border-dashed border-[#d99b9b] rounded-lg px-3 py-1.5"
            >
              Mode Bantuan Aktif — Langkah {hintStep} dari 3
            </motion.p>
          )}
          </motion.div>
        </div>

        {/* Slot Kanan: Maskot Kucing Punk (Fase A berjalan santai 2.4s -> Fase B mendongak 1.1s -> Fase C1 lompat menghindar seketika 0.32s -> Fase C2 menahan angin 0.9s -> Fase D santai) */}
        <motion.div
          initial={{ x: '-56vw', y: 0 }}
          animate={
            !hasDodged
              ? { x: -240, y: 0 }
              : introPhase === 'falling'
                ? { x: 0, y: [0, -32, 0] }
                : { x: 0, y: 0 }
          }
          transition={
            introPhase === 'walkIn'
              ? { x: { delay: 0.35, duration: 2.4, ease: 'easeInOut' } }
              : hasDodged && introPhase === 'falling'
                ? {
                    x: { duration: 0.32, ease: 'easeOut' },
                    y: { duration: 0.32, ease: 'easeOut' },
                  }
                : { duration: 0.3, ease: 'easeOut' }
          }
          className="order-1 lg:order-2 z-20"
        >
          <KucingPunk
            message={introPhase === 'ready' ? catMessage : undefined}
            pose="front"
            mood={
              introPhase === 'lookUp' ||
              introPhase === 'falling' ||
              introPhase === 'impact'
                ? 'alert'
                : isSolved
                  ? 'excited'
                  : hintStep > 0
                    ? 'curious'
                    : 'happy'
            }
            size="md"
            forceWalk={introPhase === 'walkIn'}
            lookUp={introPhase === 'lookUp' || (introPhase === 'falling' && !hasDodged)}
            braceWind={introPhase === 'impact'}
            patrol={introPhase === 'ready'}
          />
        </motion.div>
      </div>

      {/* Tombol kecil "Butuh bantuan Punk?" di pojok bawah agar bisa mempercepat tanpa menunggu 3 menit */}
      {introPhase === 'ready' && !isSolved && hintStep === 0 && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={() => {
            playPop();
            activateHintMode(digits);
          }}
          className="fixed bottom-4 right-4 z-30 flex items-center gap-1.5 text-xs sm:text-sm text-[#7a5a4e] bg-[#fffaf2]/90 hover:bg-[#fff0dc] px-3 py-1.5 rounded-full border border-[#3b2f2f]/30 shadow-xs transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#b84a4a]" />
          <span>{APP_CONFIG.stage2.helpButtonLabel}</span>
        </motion.button>
      )}
    </motion.section>
  );
};
