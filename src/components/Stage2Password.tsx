import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import { KucingPunk } from './KucingPunk';
import {
  playMeow,
  playPaperFold,
  playPop,
  playSuccessChime,
} from '../utils/soundEffects';

interface Stage2PasswordProps {
  onSuccess: () => void;
}

type IntroPhase =
  | 'walkIn'
  | 'lookUp'
  | 'falling'
  | 'impact'
  | 'zooming'
  | 'boxes'
  | 'ready';

type SolvedPhase = 'none' | 'zoomOut' | 'openDoors' | 'enterLight';

/**
 * Speech Bubble Kucing Punk melayang di sisi kanan luar lengkungan gerbang
 * selama mode Deep Zoom-In (saat tubuh Kucing Punk berada di luar viewport bawah),
 * dengan ekor mengarah ke pojok kanan bawah + efek typewriter & playMeow().
 */
const OffscreenCatBubble: React.FC<{ message: string }> = ({ message }) => {
  const [displayed, setDisplayed] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const lastMsgRef = useRef<string>('');

  useEffect(() => {
    if (!message) return;
    if (lastMsgRef.current !== message) {
      lastMsgRef.current = message;
      playMeow();
    }

    setDisplayed('');
    setIsTyping(true);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setDisplayed(message.slice(0, idx));
      if (idx >= message.length) {
        window.clearInterval(timer);
        setIsTyping(false);
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [message]);

  return (
    <motion.div
      key={message}
      initial={{ opacity: 0, y: 12, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.92 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-[270px] sm:w-[310px] max-w-[85vw] bg-[#fffdf8] px-4 py-3.5 sketch-box-soft text-left"
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#9c6b53] bg-[#f8e7d5] px-2 py-0.5 rounded-full">
          🐾 Kucing Punk
        </span>
      </div>
      <p className="text-[15px] sm:text-[16px] leading-snug text-[#3b2f2f] min-h-[2.4em]">
        {displayed}
        {isTyping && (
          <span className="inline-block w-1.5 h-4 ml-0.5 bg-[#3b2f2f] align-middle animate-pulse" />
        )}
      </p>

      {/* Ekor lancip bawah menunjuk lurus tepat ke tengah atas cincin halo Kucing Punk */}
      <svg
        viewBox="0 0 26 16"
        className="w-6 h-4 absolute left-1/2 -translate-x-1/2 -bottom-[14px] pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M2,0 L13,14 L24,0"
          fill="#fffdf8"
          stroke="#4a3a37"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M3,0 L23,0" stroke="#fffdf8" strokeWidth="3.2" />
      </svg>
    </motion.div>
  );
};

/**
 * Efek garis hembusan angin & kepulan debu putih-mutiara lembut yang menyembur
 * keluar dari sisi kiri dan sisi kanan bawah gerbang saat gerbang suci mendarat.
 */
const ImpactWindBurst: React.FC = () => (
  <div
    className="pointer-events-none absolute -inset-x-28 -bottom-4 h-28 z-30 flex items-end justify-between overflow-visible"
    aria-hidden="true"
  >
    <svg viewBox="0 0 180 90" className="w-40 h-20 overflow-visible">
      <motion.path
        d="M 165,68 C 120,64 75,56 18,44"
        fill="none"
        stroke="#d8c39e"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: [0, 1], opacity: [0.9, 0.75, 0] }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
      <motion.path
        d="M 170,76 C 115,78 68,78 10,72"
        fill="none"
        stroke="#e6d6bc"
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
          fill="#fffdf9"
          stroke="#d9c4a3"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0.95 }}
          animate={{ x: p.dx, y: p.dy, scale: [0.4, 1.3], opacity: [0.95, 0] }}
          transition={{ duration: 0.75, delay: idx * 0.06, ease: 'easeOut' }}
        />
      ))}
    </svg>

    <svg viewBox="0 0 180 90" className="w-40 h-20 overflow-visible">
      <motion.path
        d="M 15,68 C 60,64 105,56 162,44"
        fill="none"
        stroke="#d8c39e"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: [0, 1], opacity: [0.9, 0.75, 0] }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />
      <motion.path
        d="M 10,76 C 65,78 112,78 170,72"
        fill="none"
        stroke="#e6d6bc"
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
          fill="#fffdf9"
          stroke="#d9c4a3"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0.95 }}
          animate={{ x: p.dx, y: p.dy, scale: [0.4, 1.3], opacity: [0.95, 0] }}
          transition={{ duration: 0.75, delay: idx * 0.06, ease: 'easeOut' }}
        />
      ))}
    </svg>
  </div>
);

/**
 * Ilustrasi Lengkungan Batu Pintu (Archway) berwarna putih gading/krim mutiara
 * dengan susunan blok batu lengkung, keystone mahkota di puncak, dan pilar aksen emas lembut.
 */
const SacredArchwayFrame: React.FC = () => (
  <svg
    viewBox="0 0 360 390"
    className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
    aria-hidden="true"
  >
    <ellipse cx="180" cy="382" rx="164" ry="8" fill="rgba(166, 140, 102, 0.16)" />

    <g stroke="#9c8259" strokeWidth="2.2" strokeLinejoin="round">
      <rect x="14" y="164" width="32" height="214" rx="4" fill="#fffdf9" />
      <rect x="20" y="176" width="20" height="186" rx="2" fill="#f7f0e6" stroke="#d9b36c" strokeWidth="1.3" />
      <rect x="8" y="366" width="44" height="14" rx="3" fill="#f7f0e6" />
      <rect x="10" y="154" width="40" height="12" rx="3" fill="#f7f0e6" />
      <line x1="12" y1="160" x2="48" y2="160" stroke="#e6c373" strokeWidth="2" />

      <rect x="314" y="164" width="32" height="214" rx="4" fill="#fffdf9" />
      <rect x="320" y="176" width="20" height="186" rx="2" fill="#f7f0e6" stroke="#d9b36c" strokeWidth="1.3" />
      <rect x="308" y="366" width="44" height="14" rx="3" fill="#f7f0e6" />
      <rect x="310" y="154" width="40" height="12" rx="3" fill="#f7f0e6" />
      <line x1="312" y1="160" x2="348" y2="160" stroke="#e6c373" strokeWidth="2" />
    </g>

    <g stroke="#9c8259" strokeWidth="2.2" strokeLinejoin="round">
      <path
        d="M 16,162 A 164,152 0 0,1 344,162 L 314,162 A 134,122 0 0,0 46,162 Z"
        fill="#fffdf9"
      />
      <path
        d="M 24,160 A 156,144 0 0,1 336,160"
        fill="none"
        stroke="#e6c373"
        strokeWidth="1.6"
        strokeDasharray="7 5"
      />
      <path
        d="M 46,162 A 134,122 0 0,1 314,162"
        fill="none"
        stroke="#d9b36c"
        strokeWidth="2.2"
      />

      {[
        { x1: 30, y1: 120, x2: 56, y2: 128 },
        { x1: 58, y1: 72, x2: 80, y2: 90 },
        { x1: 102, y1: 34, x2: 118, y2: 58 },
        { x1: 258, y1: 34, x2: 242, y2: 58 },
        { x1: 302, y1: 72, x2: 280, y2: 90 },
        { x1: 330, y1: 120, x2: 304, y2: 128 },
      ].map((seg, idx) => (
        <line
          key={idx}
          x1={seg.x1}
          y1={seg.y1}
          x2={seg.x2}
          y2={seg.y2}
          stroke="#b89f78"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}

      <path
        d="M 58,72 A 164,152 0 0,1 102,34 L 118,58 A 134,122 0 0,0 80,90 Z"
        fill="#f7f0e6"
        opacity="0.78"
      />
      <path
        d="M 258,34 A 164,152 0 0,1 302,72 L 280,90 A 134,122 0 0,0 242,58 Z"
        fill="#f7f0e6"
        opacity="0.78"
      />

      <path
        d="M 156,6 L 204,6 L 196,46 L 164,46 Z"
        fill="#fffdf9"
        stroke="#9c8259"
        strokeWidth="2.4"
      />
      <path
        d="M 163,13 L 197,13 L 191,40 L 169,40 Z"
        fill="#f7f0e6"
        stroke="#e6c373"
        strokeWidth="1.4"
      />
      <path
        d="M 180,18 L 182.5,24.5 L 189,26.5 L 182.5,28.5 L 180,35 L 177.5,28.5 L 171,26.5 L 177.5,24.5 Z"
        fill="#f0ce78"
        stroke="#b89246"
        strokeWidth="1"
      />
    </g>
  </svg>
);

/**
 * Ornamen Sulur Daun, Engsel, & Cincin Pintu (Door Knocker) Emas-Pastel
 * (diposisikan sedikit lebih bawah agar ruang atas pintu bersih untuk 1 baris 6 kotak password).
 */
const DoorOrnaments: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 135 330"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <path
        d={
          isLeft
            ? 'M 14,128 C 14,58 64,20 122,18 L 122,314 L 14,314 Z'
            : 'M 121,128 C 121,58 71,20 13,18 L 13,314 L 121,314 Z'
        }
        fill="none"
        stroke="#e2c385"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        opacity="0.85"
      />

      {/* Ornamen Sulur Daun Sketsa Emas-Pastel di bawah area kotak password */}
      <g
        fill="none"
        stroke="#d9b36c"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isLeft ? (
          <>
            <path d="M 28,156 C 48,136 82,126 112,126" />
            <path d="M 56,140 C 52,128 64,122 72,130 C 64,136 58,138 56,140 Z" fill="#f7e8c8" />
            <path d="M 86,130 C 88,118 102,116 104,126 C 96,130 90,129 86,130 Z" fill="#f7e8c8" />
            <path d="M 28,288 C 52,300 84,300 112,290" opacity="0.7" />
          </>
        ) : (
          <>
            <path d="M 107,156 C 87,136 53,126 23,126" />
            <path d="M 79,140 C 83,128 71,122 63,130 C 71,136 77,138 79,140 Z" fill="#f7e8c8" />
            <path d="M 49,130 C 47,118 33,116 31,126 C 39,130 45,129 49,130 Z" fill="#f7e8c8" />
            <path d="M 107,288 C 83,300 51,300 23,290" opacity="0.7" />
          </>
        )}
      </g>

      {/* 2 Engsel Sketsa Emas-Pastel */}
      <g fill="#f2deb2" stroke="#b89246" strokeWidth="1.6">
        {isLeft ? (
          <>
            <rect x="0" y="152" width="14" height="18" rx="3" />
            <rect x="0" y="264" width="14" height="18" rx="3" />
            <circle cx="9" cy="161" r="1.8" fill="#b89246" />
            <circle cx="9" cy="273" r="1.8" fill="#b89246" />
          </>
        ) : (
          <>
            <rect x="121" y="152" width="14" height="18" rx="3" />
            <rect x="121" y="264" width="14" height="18" rx="3" />
            <circle cx="126" cy="161" r="1.8" fill="#b89246" />
            <circle cx="126" cy="273" r="1.8" fill="#b89246" />
          </>
        )}
      </g>

      {/* Pegangan Cincin Pintu (Door Knocker) di tengah daun pintu */}
      <g transform={isLeft ? 'translate(106, 204)' : 'translate(29, 204)'}>
        <circle
          cx="0"
          cy="-4"
          r="7.5"
          fill="#f7e7c1"
          stroke="#b89246"
          strokeWidth="1.6"
        />
        <circle cx="0" cy="-4" r="3" fill="#e6c373" />
        <circle
          cx="0"
          cy="10"
          r="11"
          fill="none"
          stroke="#d4ab59"
          strokeWidth="3.2"
        />
        <circle
          cx="0"
          cy="10"
          r="11"
          fill="none"
          stroke="#9c7936"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
      </g>
    </svg>
  );
};

const GATE_LIGHT_SPARKLES = Array.from({ length: 14 }, (_, idx) => ({
  id: idx,
  left: `${14 + ((idx * 17) % 72)}%`,
  top: `${16 + ((idx * 23) % 68)}%`,
  size: 4 + (idx % 3) * 3,
  delay: (idx * 0.14) % 1.1,
  duration: 1.5 + (idx % 4) * 0.35,
}));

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
  const [solvedPhase, setSolvedPhase] = useState<SolvedPhase>('none');
  const [hasDodged, setHasDodged] = useState(false);
  const [visibleWave, setVisibleWave] = useState<0 | 1 | 2 | 3>(0);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [catMessage, setCatMessage] = useState<string>(
    'Waduh hampir aja ketimpa! Nah, coba masukin 6 angka rahasianya di gerbang ini! Kata kuncinya ada di kertas kecil yang barusan kamu terima loh~'
  );

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [pair1, pair2, pair3] = APP_CONFIG.password.pairs;

  // Timeline Adegan Pembuka Stage 2:
  // Fase A (0.35s - 2.75s): Kucing Punk berjalan santai dari kiri -> tengah (2.4s)
  // Fase B (2.75s - 3.85s): Mendongak kaget + bayangan oval lembut membesar (1.1s)
  // Fase C1 (3.85s - 4.60s): Kucing Punk refleks melompat menghindar lebih awal (0.32s) + Gerbang jatuh dari atas (0.75s)
  // Fase C2 (4.60s - 5.40s): Hentakan gerbang + angin & debu putih + Kucing Punk menahan angin (0.8s)
  // Fase D (5.40s - 6.60s): Deep Camera Zoom-In ke bagian atas pintu (scale: 2.25, transformOrigin: '50% 24%', 1.2s)
  // Fase D2 (6.60s+): Muncul 6 kotak sejajar bertahap (27 -> 19 -> 06), lalu bubble chat Kucing Punk di sisi kanan gerbang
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

    const tZoom = window.setTimeout(() => {
      setIntroPhase('zooming');
    }, 5400);

    const tBoxes = window.setTimeout(() => {
      setIntroPhase('boxes');
    }, 6600);

    const tWave1 = window.setTimeout(() => {
      setVisibleWave(1);
      playPop();
    }, 6800);

    const tWave2 = window.setTimeout(() => {
      setVisibleWave(2);
      playPop();
    }, 7250);

    const tWave3 = window.setTimeout(() => {
      setVisibleWave(3);
      playPop();
    }, 7700);

    const tReady = window.setTimeout(() => {
      setIntroPhase('ready');
    }, 8050);

    return () => {
      window.clearTimeout(tLookUp);
      window.clearTimeout(tFalling);
      window.clearTimeout(tImpact);
      window.clearTimeout(tZoom);
      window.clearTimeout(tBoxes);
      window.clearTimeout(tWave1);
      window.clearTimeout(tWave2);
      window.clearTimeout(tWave3);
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

  // Timer 3 menit idle untuk bantuan otomatis (baru aktif setelah seluruh intro selesai)
  useEffect(() => {
    if (introPhase !== 'ready' || isSolved || hintStep > 0) return;

    const timer = window.setTimeout(() => {
      activateHintMode(digits);
    }, APP_CONFIG.password.hintDelayMs);

    return () => window.clearTimeout(timer);
  }, [introPhase, isSolved, hintStep, activateHintMode, digits]);

  // Fokus awal ke kotak pertama setelah seluruh 6 kotak muncul
  useEffect(() => {
    if (introPhase !== 'ready') return;
    const t = window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 200);
    return () => window.clearTimeout(t);
  }, [introPhase]);

  // Fase E: Password Benar -> Zoom-Out Penuh (0.9s) -> Kedua Daun Pintu Terbuka (1.1s) -> Dorong Maju ke Dalam Cahaya (scale 2.8, opacity 0) -> Stage 3
  const handleSolved = useCallback(() => {
    setIsSolved(true);
    setSolvedPhase('zoomOut');
    setCatMessage('Yap benar! Pinter banget sih Adis, yuk kita buka suratnya!');
    playSuccessChime();

    window.setTimeout(() => {
      setSolvedPhase('openDoors');
      playPaperFold();
    }, 950);

    window.setTimeout(() => {
      setSolvedPhase('enterLight');
    }, 2050);

    window.setTimeout(() => {
      onSuccess();
    }, 2880);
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
        disabled={locked || blurred || isSolved || introPhase !== 'ready'}
        onChange={(e) => handleChange(idx, e.target.value)}
        onKeyDown={(e) => handleKeyDown(idx, e)}
        onPaste={handlePaste}
        aria-label={`Angka password ke-${idx + 1}`}
        className={`w-8 h-10 text-center font-caveat text-2xl font-bold rounded-lg border-[1.8px] transition-all duration-300 outline-none shadow-[1.5px_2px_0px_rgba(156,130,89,0.22)] ${
          locked
            ? 'bg-[#e6f5e6]/95 border-[#4b8b55] text-[#286332] shadow-inner'
            : blurred
              ? 'bg-[#f6efe6]/80 border-[#d6c7b4] text-[#a39484] opacity-30 blur-[2px] cursor-not-allowed'
              : highlighted
                ? 'bg-[#fffdf8] border-[#d96b6b] text-[#3b2f2f] ring-2 ring-[#f7c8c8]/90 scale-105'
                : 'bg-[#fffefb]/95 border-[#b89246] text-[#3b2f2f] focus:border-[#c96b6b] focus:ring-2 focus:ring-[#f5d88e]/80'
        }`}
      />
    );
  };

  const gateHasDropped =
    introPhase === 'falling' ||
    introPhase === 'impact' ||
    introPhase === 'zooming' ||
    introPhase === 'boxes' ||
    introPhase === 'ready';

  const isDeepZoomActive =
    (introPhase === 'zooming' ||
      introPhase === 'boxes' ||
      introPhase === 'ready') &&
    solvedPhase === 'none';

  // Animasi Kamera Dunia (World Camera Rig):
  // - Normal (scale: 1) di Fase A–C
  // - Deep Zoom-In (scale: 2.25, transformOrigin: '50% 24%') di Fase D
  // - Smooth Zoom-Out (scale: 1) saat password benar (solvedPhase === 'zoomOut' & 'openDoors')
  // - Dorong Maju Masuk ke Dalam Cahaya Gerbang (scale: 2.8, opacity: 0) di solvedPhase === 'enterLight'
  const cameraAnimate =
    solvedPhase === 'enterLight'
      ? { scale: 2.8, opacity: 0 }
      : isDeepZoomActive
        ? { scale: 2.25, opacity: 1 }
        : { scale: 1, opacity: 1 };

  const cameraTransition =
    solvedPhase === 'enterLight'
      ? { duration: 0.85, ease: [0.4, 0, 0.2, 1] as const }
      : solvedPhase === 'zoomOut'
        ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const }
        : { duration: 1.2, ease: [0.22, 1, 0.36, 1] as const };

  const cameraOrigin =
    solvedPhase === 'enterLight' ? '50% 56%' : '50% 24%';

  return (
    <motion.section
      initial={{ x: '100vw', opacity: 1 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.35 },
      }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-20 pb-12 overflow-hidden"
    >
      {/* Cahaya hangat memenuhi layar saat kamera mendorong maju masuk ke dalam gerbang */}
      <AnimatePresence>
        {solvedPhase === 'enterLight' && (
          <motion.div
            key="gate-light-bloom"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeIn' }}
            className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_center,#ffffff_0%,#fff6dc_55%,#f9e2c4_100%)]"
          />
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* WORLD CAMERA RIG: Menampung Gerbang Suci + Kucing Punk             */}
      {/* Saat Deep Zoom-In (scale 2.25), bagian atas pintu & 6 kotak        */}
      {/* memenuhi tengah layar sementara tubuh Kucing Punk keluar di bawah  */}
      {/* ================================================================== */}
      <motion.div
        animate={cameraAnimate}
        transition={cameraTransition}
        style={{ transformOrigin: cameraOrigin }}
        className="relative w-full max-w-5xl min-h-[480px] flex flex-col items-center justify-center"
      >
        {/* GERBANG LENGKUNG DUA PINTU SUCI */}
        <div className="relative w-[320px] sm:w-[360px] h-[390px] flex items-end justify-center z-10">
          {/* Fase B: Bayangan oval lembut membesar di lantai selama 1.1 detik */}
          <AnimatePresence>
            {(introPhase === 'lookUp' || introPhase === 'falling') && (
              <motion.div
                key="drop-shadow"
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.32 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 1.1, ease: 'easeIn' }}
                className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-72 h-11 rounded-full bg-[#4a3b2c] blur-[5px]"
              />
            )}
          </AnimatePresence>

          {/* Gerbang meluncur jatuh dari atas layar (y: -750 -> y: 0) */}
          <motion.div
            initial={{ y: -750, opacity: 1, scale: 0.96, scaleY: 1 }}
            animate={
              !gateHasDropped
                ? { y: -750, opacity: 1, scale: 0.96, scaleY: 1 }
                : isShaking
                  ? {
                      x: [0, -6, 6, -5, 5, -2, 2, 0],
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
                        scaleY: [1, 0.93, 1.02, 1],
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
            className={`relative w-full h-full ${
              !gateHasDropped ? 'pointer-events-none' : ''
            }`}
          >
            {/* Semburan angin & kepulan debu putih lembut saat mendarat */}
            {introPhase === 'impact' && <ImpactWindBurst />}

            {/* Confetti Bintang/Hati saat password benar */}
            <AnimatePresence>
              {isSolved && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-40">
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
                      className="absolute text-xl"
                    >
                      {piece.emoji}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            {/* Bingkai Lengkungan Batu Putih Gading & Pilar Emas */}
            <SacredArchwayFrame />

            {/* Area Dalam Lengkungan: Cahaya Hangat + 2 Daun Pintu Putih Bercahaya (3D) */}
            <div
              style={{ perspective: '1200px' }}
              className="absolute left-[46px] right-[46px] top-[44px] bottom-[12px] rounded-t-[134px] rounded-b-[4px] overflow-hidden"
            >
              {/* Cahaya Hangat Emas-Putih Mengkilau di Balik Gerbang (tanpa teks) */}
              <motion.div
                animate={
                  solvedPhase === 'openDoors' || solvedPhase === 'enterLight'
                    ? { opacity: 1, scale: 1.08 }
                    : { opacity: 0.35, scale: 1 }
                }
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff_0%,#fff8dc_42%,#fce6be_78%,#f7d6bc_100%)] overflow-hidden pointer-events-none"
              >
                {/* Partikel kilau cahaya halus saat pintu terbuka */}
                {(solvedPhase === 'openDoors' ||
                  solvedPhase === 'enterLight') && (
                  <div className="absolute inset-0">
                    {/* Pendaran inti lembut */}
                    <motion.div
                      animate={{ opacity: [0.65, 1, 0.7], scale: [0.95, 1.12, 1] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute inset-6 rounded-full bg-[radial-gradient(circle,#ffffff_0%,rgba(255,244,200,0.6)_55%,transparent_78%)] blur-md"
                    />
                    {GATE_LIGHT_SPARKLES.map((s) => (
                      <motion.span
                        key={s.id}
                        style={{
                          left: s.left,
                          top: s.top,
                          width: s.size,
                          height: s.size,
                        }}
                        initial={{ opacity: 0, scale: 0.3, y: 10 }}
                        animate={{
                          opacity: [0, 1, 0.8, 0],
                          scale: [0.4, 1.25, 0.6],
                          y: [10, -18],
                        }}
                        transition={{
                          duration: s.duration,
                          delay: s.delay,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                        className="absolute rounded-full bg-[#fffdf2] shadow-[0_0_8px_2px_rgba(255,232,158,0.95)]"
                      />
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Daun Pintu Kiri & Kanan (berayun terbuka lebar setelah Zoom-Out selesai) */}
              <div
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full h-full flex"
              >
                {/* DAUN PINTU KIRI */}
                <motion.div
                  animate={
                    solvedPhase === 'openDoors' || solvedPhase === 'enterLight'
                      ? { rotateY: -115 }
                      : { rotateY: 0 }
                  }
                  transition={{
                    duration: 1.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformOrigin: 'left center',
                    backfaceVisibility: 'hidden',
                  }}
                  className="relative w-1/2 h-full bg-gradient-to-b from-[#ffffff] via-[#fdf9f2] to-[#faf4eb] border-r-[2px] border-[#c9b086] shadow-[inset_-4px_0_10px_rgba(217,179,108,0.12)]"
                >
                  <DoorOrnaments side="left" />
                </motion.div>

                {/* DAUN PINTU KANAN */}
                <motion.div
                  animate={
                    solvedPhase === 'openDoors' || solvedPhase === 'enterLight'
                      ? { rotateY: 115 }
                      : { rotateY: 0 }
                  }
                  transition={{
                    duration: 1.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformOrigin: 'right center',
                    backfaceVisibility: 'hidden',
                  }}
                  className="relative w-1/2 h-full bg-gradient-to-b from-[#ffffff] via-[#fdf9f2] to-[#faf4eb] border-l-[1px] border-[#e2cfab] shadow-[inset_4px_0_10px_rgba(217,179,108,0.12)]"
                >
                  <DoorOrnaments side="right" />
                </motion.div>

                {/* ========================================================== */}
                {/* 6 KOTAK INPUT 1 BARIS SEJAJAR DI BAGIAN ATAS DAUN PINTU    */}
                {/* [ ][ ] - [ ][ ] - [ ][ ] (muncul bertahap 27 -> 19 -> 06)  */}
                {/* ========================================================== */}
                <motion.div
                  animate={
                    isSolved
                      ? { opacity: 0, scale: 0.85 }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{ duration: 0.35 }}
                  className={`absolute inset-x-0 top-[68px] z-20 flex flex-col items-center justify-center ${
                    isSolved ? 'pointer-events-none' : ''
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    {/* Gelombang 1: 2 Kotak Pertama ("27") */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.78, y: 6 }}
                      animate={
                        visibleWave >= 1
                          ? { opacity: 1, scale: 1, y: 0 }
                          : { opacity: 0, scale: 0.78, y: 6 }
                      }
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center gap-[3px]"
                    >
                      {renderInputBox(0)}
                      {renderInputBox(1)}
                    </motion.div>

                    {/* Gelombang 2: Tanda "-" + 2 Kotak Tengah ("19") */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.78, y: 6 }}
                      animate={
                        visibleWave >= 2
                          ? { opacity: 1, scale: 1, y: 0 }
                          : { opacity: 0, scale: 0.78, y: 6 }
                      }
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center gap-[3px]"
                    >
                      <span className="font-caveat text-xl font-bold text-[#b89246] select-none px-0.5">
                        -
                      </span>
                      {renderInputBox(2)}
                      {renderInputBox(3)}
                    </motion.div>

                    {/* Gelombang 3: Tanda "-" + 2 Kotak Kanan ("06") */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.78, y: 6 }}
                      animate={
                        visibleWave >= 3
                          ? { opacity: 1, scale: 1, y: 0 }
                          : { opacity: 0, scale: 0.78, y: 6 }
                      }
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center gap-[3px]"
                    >
                      <span className="font-caveat text-xl font-bold text-[#b89246] select-none px-0.5">
                        -
                      </span>
                      {renderInputBox(4)}
                      {renderInputBox(5)}
                    </motion.div>
                  </div>

                  {/* Indikator kecil mode bantuan bertahap */}
                  {hintStep > 0 && !isSolved && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-2 text-[10px] font-bold text-[#9c5a5a] bg-[#fffaf2]/92 border border-dashed border-[#d99b9b] rounded-full px-2 py-0.5 shadow-xs"
                    >
                      Bantuan {hintStep}/3
                    </motion.span>
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================================================================ */}
        {/* KUCING PUNK (di dalam World Camera Rig):                         */}
        {/* - Fase A–C: Masuk dari kiri -> mendongak -> lompat ke kanan      */}
        {/* - Fase D (Deep Zoom-In): Mengintip di pojok kanan bawah dengan   */}
        {/*   OffscreenCatBubble tepat lurus di atas tengah cincin halonya   */}
        {/* - Fase E (Zoom-Out): Kembali terlihat utuh bersorak di kanan!    */}
        {/* ================================================================ */}
        <motion.div
          initial={{ x: '-56vw', y: 0 }}
          animate={
            !hasDodged
              ? { x: 0, y: 0 }
              : introPhase === 'falling'
                ? { x: 265, y: [0, -34, 0] }
                : isDeepZoomActive
                  ? { x: 215, y: 0 }
                  : { x: 265, y: 0 }
          }
          transition={
            introPhase === 'walkIn'
              ? { x: { delay: 0.35, duration: 2.4, ease: 'easeInOut' } }
              : hasDodged && introPhase === 'falling'
                ? {
                    x: { duration: 0.32, ease: 'easeOut' },
                    y: { duration: 0.32, ease: 'easeOut' },
                  }
                : { duration: 1.1, ease: [0.22, 1, 0.36, 1] }
          }
          className="mt-8 lg:mt-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:bottom-10 z-30 flex justify-center"
        >
          {/* Speech Bubble presisi lurus di atas tengah cincin halo Kucing Punk selama Deep Zoom-In (scale 1/2.25 agar tajam & tidak terpotong tepi layar) */}
          <AnimatePresence mode="wait">
            {introPhase === 'ready' && solvedPhase === 'none' && (
              <div
                style={{
                  transform: 'scale(0.4444)',
                  transformOrigin: 'bottom center',
                }}
                className="pointer-events-auto absolute bottom-[92%] left-1/2 -translate-x-1/2 z-40"
              >
                <OffscreenCatBubble message={catMessage} />
              </div>
            )}
          </AnimatePresence>

          <KucingPunk
            message={
              solvedPhase === 'zoomOut' || solvedPhase === 'openDoors'
                ? catMessage
                : undefined
            }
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
            lookUp={
              introPhase === 'lookUp' ||
              (introPhase === 'falling' && !hasDodged)
            }
            braceWind={introPhase === 'impact'}
            patrol={solvedPhase === 'zoomOut' || solvedPhase === 'openDoors'}
            patrolRange={24}
          />
        </motion.div>
      </motion.div>

      {/* Tombol kecil "Butuh bantuan Punk?" di pojok bawah kiri */}
      {introPhase === 'ready' && !isSolved && hintStep === 0 && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={() => {
            playPop();
            activateHintMode(digits);
          }}
          className="fixed bottom-4 left-4 z-30 flex items-center gap-1.5 text-xs sm:text-sm text-[#7a5a4e] bg-[#fffaf2]/92 hover:bg-[#fff0dc] px-3.5 py-1.5 rounded-full border border-[#3b2f2f]/25 shadow-xs transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#b84a4a]" />
          <span>{APP_CONFIG.stage2.helpButtonLabel}</span>
        </motion.button>
      )}
    </motion.section>
  );
};
