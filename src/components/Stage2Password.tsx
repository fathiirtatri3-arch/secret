import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import { KucingPunk } from './KucingPunk';
import { Stage2HeavenIllustrated } from './Stage2HeavenIllustrated';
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
 * Ilustrasi Lengkungan Batu Pintu (Archway) bergaya buku sketsa Ghibli:
 * warna krem gading hangat & batu pualam (#f3ead8 -> #dfd2bc), garis tepi tinta coklat-abu tua (#4a413d, 2px),
 * arsiran bayangan sketsa halus, serta sulur tanaman hijau & bunga ungu pastel di sisi lengkung.
 */
const SacredArchwayFrame: React.FC = () => (
  <svg
    viewBox="0 0 360 390"
    className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10 drop-shadow-[0_12px_22px_rgba(74,65,61,0.24)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="archStoneGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f3ead8" />
        <stop offset="55%" stopColor="#e8dcc6" />
        <stop offset="100%" stopColor="#dfd2bc" />
      </linearGradient>
      <linearGradient id="archShadowGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e6d9c3" />
        <stop offset="100%" stopColor="#d4c4aa" />
      </linearGradient>
    </defs>

    <ellipse cx="180" cy="382" rx="164" ry="8" fill="rgba(74, 65, 61, 0.22)" />

    {/* Pilar Batu Kiri & Kanan dengan Outline Tinta Sketsa #4a413d */}
    <g stroke="#4a413d" strokeWidth="2" strokeLinejoin="round">
      <rect x="14" y="164" width="32" height="214" rx="4" fill="url(#archStoneGrad)" />
      <rect x="20" y="176" width="20" height="186" rx="2" fill="url(#archShadowGrad)" stroke="#7c6e62" strokeWidth="1.2" />
      <rect x="8" y="366" width="44" height="14" rx="3" fill="#dfd2bc" />
      <rect x="10" y="154" width="40" height="12" rx="3" fill="#e6d9c2" />

      <rect x="314" y="164" width="32" height="214" rx="4" fill="url(#archStoneGrad)" />
      <rect x="320" y="176" width="20" height="186" rx="2" fill="url(#archShadowGrad)" stroke="#7c6e62" strokeWidth="1.2" />
      <rect x="308" y="366" width="44" height="14" rx="3" fill="#dfd2bc" />
      <rect x="310" y="154" width="40" height="12" rx="3" fill="#e6d9c2" />
    </g>

    {/* Arsiran bayangan sketsa halus pada pilar batu */}
    <g stroke="#7a6d62" strokeWidth="1" strokeLinecap="round" opacity="0.42">
      <line x1="22" y1="210" x2="36" y2="206" />
      <line x1="22" y1="218" x2="34" y2="215" />
      <line x1="22" y1="296" x2="38" y2="292" />
      <line x1="22" y1="304" x2="34" y2="301" />
      <line x1="324" y1="224" x2="338" y2="220" />
      <line x1="324" y1="232" x2="336" y2="229" />
      <line x1="324" y1="312" x2="338" y2="308" />
    </g>

    {/* Lengkungan Batu Utama + Blok Batu + Keystone Mahkota */}
    <g stroke="#4a413d" strokeWidth="2" strokeLinejoin="round">
      <path
        d="M 16,162 A 164,152 0 0,1 344,162 L 314,162 A 134,122 0 0,0 46,162 Z"
        fill="url(#archStoneGrad)"
      />
      <path
        d="M 24,160 A 156,144 0 0,1 336,160"
        fill="none"
        stroke="#8c7d6d"
        strokeWidth="1.2"
        strokeDasharray="6 5"
        opacity="0.65"
      />
      <path
        d="M 46,162 A 134,122 0 0,1 314,162"
        fill="none"
        stroke="#4a413d"
        strokeWidth="2"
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
          stroke="#5c514a"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      ))}

      <path
        d="M 58,72 A 164,152 0 0,1 102,34 L 118,58 A 134,122 0 0,0 80,90 Z"
        fill="#dfd2bc"
        opacity="0.72"
      />
      <path
        d="M 258,34 A 164,152 0 0,1 302,72 L 280,90 A 134,122 0 0,0 242,58 Z"
        fill="#dfd2bc"
        opacity="0.72"
      />

      {/* Batu Keystone Mahkota di Puncak */}
      <path
        d="M 156,6 L 204,6 L 196,46 L 164,46 Z"
        fill="#f0e5d1"
        stroke="#4a413d"
        strokeWidth="2.1"
      />
      <path
        d="M 163,13 L 197,13 L 191,40 L 169,40 Z"
        fill="#e3d5be"
        stroke="#7a6d62"
        strokeWidth="1.2"
      />
      <path
        d="M 180,18 L 182.5,24.5 L 189,26.5 L 182.5,28.5 L 180,35 L 177.5,28.5 L 171,26.5 L 177.5,24.5 Z"
        fill="#e5c372"
        stroke="#4a413d"
        strokeWidth="1.2"
      />
    </g>

    {/* Sulur Tanaman Hijau Merambat & Bunga Ungu Pastel di Sisi Lengkung Kusen */}
    <g stroke="#4a413d" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {/* Sulur Kiri */}
      <path
        d="M 24,188 C 12,152 26,118 48,88 C 64,66 86,52 108,42"
        fill="none"
        stroke="#576d49"
        strokeWidth="1.8"
      />
      <ellipse cx="22" cy="148" rx="6.5" ry="3.8" transform="rotate(-32 22 148)" fill="#96b67c" />
      <ellipse cx="36" cy="116" rx="7" ry="4" transform="rotate(24 36 116)" fill="#85a66c" />
      <ellipse cx="58" cy="82" rx="6.5" ry="3.8" transform="rotate(-18 58 82)" fill="#a1bf85" />
      <ellipse cx="82" cy="58" rx="6" ry="3.5" transform="rotate(15 82 58)" fill="#8dae72" />
      <circle cx="48" cy="96" r="4.2" fill="#cfa7e6" />
      <circle cx="48" cy="96" r="1.4" fill="#f7da74" stroke="none" />
      <circle cx="72" cy="67" r="3.4" fill="#dec2f0" />

      {/* Sulur Kanan */}
      <path
        d="M 336,204 C 348,162 332,120 308,86 C 292,64 274,52 254,44"
        fill="none"
        stroke="#576d49"
        strokeWidth="1.8"
      />
      <ellipse cx="338" cy="158" rx="6.5" ry="3.8" transform="rotate(30 338 158)" fill="#8fae73" />
      <ellipse cx="322" cy="122" rx="7" ry="4" transform="rotate(-24 322 122)" fill="#9bb980" />
      <ellipse cx="300" cy="86" rx="6.5" ry="3.8" transform="rotate(22 300 86)" fill="#83a46a" />
      <ellipse cx="276" cy="60" rx="6" ry="3.5" transform="rotate(-15 276 60)" fill="#9bb980" />
      <circle cx="312" cy="100" r="4.2" fill="#cfa7e6" />
      <circle cx="312" cy="100" r="1.4" fill="#f7da74" stroke="none" />
      <circle cx="288" cy="70" r="3.4" fill="#dec2f0" />
    </g>
  </svg>
);

/**
 * Ornamen Pintu Kayu-Gading Antik Bergaya Buku Sketsa Ghibli:
 * serat kayu tipis, arsiran bayangan sketsa, ukiran panel, engsel besi tempa, & cincin ketukan pintu.
 */
const DoorOrnaments: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 135 330"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      {/* Tekstur papan kayu & serat tipis sketsa */}
      <g stroke="#8e7e6c" strokeWidth="1" strokeLinecap="round" opacity="0.34">
        <line x1="42" y1="24" x2="42" y2="322" />
        <line x1="90" y1="22" x2="90" y2="322" />
        <path d="M 24,182 Q 28,210 25,240" fill="none" />
        <path d="M 66,144 Q 63,178 67,212" fill="none" />
        <path d="M 108,225 Q 104,262 109,296" fill="none" />
      </g>

      {/* Bingkai Panel Ukiran Sketsa dengan Garis Tinta #4a413d */}
      <path
        d={
          isLeft
            ? 'M 14,128 C 14,58 64,20 122,18 L 122,314 L 14,314 Z'
            : 'M 121,128 C 121,58 71,20 13,18 L 13,314 L 121,314 Z'
        }
        fill="none"
        stroke="#4a413d"
        strokeWidth="1.6"
        opacity="0.72"
      />
      <path
        d={
          isLeft
            ? 'M 22,134 C 22,68 68,30 114,28 L 114,304 L 22,304 Z'
            : 'M 113,134 C 113,68 67,30 21,28 L 21,304 L 113,304 Z'
        }
        fill="none"
        stroke="#9b8870"
        strokeWidth="1.2"
        strokeDasharray="5 4"
        opacity="0.78"
      />

      {/* Ornamen Sulur Ukiran Antik di bawah area kotak password */}
      <g
        fill="none"
        stroke="#4a413d"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isLeft ? (
          <>
            <path d="M 28,156 C 48,136 82,126 112,126" />
            <path d="M 56,140 C 52,128 64,122 72,130 C 64,136 58,138 56,140 Z" fill="#e5d3b2" />
            <path d="M 86,130 C 88,118 102,116 104,126 C 96,130 90,129 86,130 Z" fill="#e5d3b2" />
            <path d="M 28,288 C 52,300 84,300 112,290" stroke="#7c6d5f" opacity="0.7" />
          </>
        ) : (
          <>
            <path d="M 107,156 C 87,136 53,126 23,126" />
            <path d="M 79,140 C 83,128 71,122 63,130 C 71,136 77,138 79,140 Z" fill="#e5d3b2" />
            <path d="M 49,130 C 47,118 33,116 31,126 C 39,130 45,129 49,130 Z" fill="#e5d3b2" />
            <path d="M 107,288 C 83,300 51,300 23,290" stroke="#7c6d5f" opacity="0.7" />
          </>
        )}
      </g>

      {/* 2 Engsel Besi Tempa Antik */}
      <g fill="#73665d" stroke="#4a413d" strokeWidth="1.8">
        {isLeft ? (
          <>
            <rect x="0" y="152" width="16" height="18" rx="3" />
            <rect x="0" y="264" width="16" height="18" rx="3" />
            <circle cx="10" cy="161" r="1.9" fill="#d9c6a5" stroke="none" />
            <circle cx="10" cy="273" r="1.9" fill="#d9c6a5" stroke="none" />
          </>
        ) : (
          <>
            <rect x="119" y="152" width="16" height="18" rx="3" />
            <rect x="119" y="264" width="16" height="18" rx="3" />
            <circle cx="125" cy="161" r="1.9" fill="#d9c6a5" stroke="none" />
            <circle cx="125" cy="273" r="1.9" fill="#d9c6a5" stroke="none" />
          </>
        )}
      </g>

      {/* Pegangan Cincin Pintu (Door Knocker) Kuningan Antik dengan Outline #4a413d */}
      <g transform={isLeft ? 'translate(106, 204)' : 'translate(29, 204)'}>
        <circle
          cx="0"
          cy="-4"
          r="8"
          fill="#d9b976"
          stroke="#4a413d"
          strokeWidth="1.9"
        />
        <circle cx="0" cy="-4" r="3.2" fill="#8b6d3c" />
        <circle
          cx="0"
          cy="11"
          r="11.5"
          fill="none"
          stroke="#4a413d"
          strokeWidth="5"
        />
        <circle
          cx="0"
          cy="11"
          r="11.5"
          fill="none"
          stroke="#cfa95d"
          strokeWidth="2.6"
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
  const [visibleWave, setVisibleWave] = useState<0 | 1 | 2 | 3>(0);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [catMessage, setCatMessage] = useState<string>(
    'Waduh hampir aja ketimpa! Nah, coba masukin 6 angka rahasianya di gerbang ini! Coba perhatiin lagi tanggal-tanggal di longtext WA yang barusan kamu baca loh~'
  );

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [pair1, pair2, pair3] = APP_CONFIG.password.pairs;

  // Timeline Adegan Pembuka Stage 2:
  // Fase A (0.3s - 2.6s): Kucing Punk berjalan diagonal masuk pelataran batu (24%,96% -> 43%,80%, scale 1.08 -> 0.85)
  // Fase B (2.6s - 3.3s): Tiba di pelataran tengah, bayangan oval lembut membesar di depan (49%,73%)
  // Fase C1 (3.3s - 4.0s): Pintu 3D jatuh dari atas (y: -320 -> 0) di depan kucing
  // Fase C2 (4.0s - 4.85s): Hentakan pintu + kepulan debu + Kucing Punk kaget melonjak di tempat (43%,80%) dengan ikon "!"
  // Fase D (4.85s - 6.0s): Camera Zoom-In halus ke pintu & kotak sandi (transformOrigin: '49% 56%')
  // Fase D2 (6.0s+): Muncul 6 kotak sejajar bertahap (27 -> 19 -> 06), lalu bubble chat Kucing Punk
  useEffect(() => {
    const tLookUp = window.setTimeout(() => {
      setIntroPhase('lookUp');
    }, 2600);

    const tFalling = window.setTimeout(() => {
      setIntroPhase('falling');
    }, 3300);

    const tImpact = window.setTimeout(() => {
      setIntroPhase('impact');
      playPop();
      playPaperFold();
    }, 4000);

    const tZoom = window.setTimeout(() => {
      setIntroPhase('zooming');
    }, 4900);

    const tBoxes = window.setTimeout(() => {
      setIntroPhase('boxes');
    }, 6000);

    const tWave1 = window.setTimeout(() => {
      setVisibleWave(1);
      playPop();
    }, 6200);

    const tWave2 = window.setTimeout(() => {
      setVisibleWave(2);
      playPop();
    }, 6650);

    const tWave3 = window.setTimeout(() => {
      setVisibleWave(3);
      playPop();
    }, 7100);

    const tReady = window.setTimeout(() => {
      setIntroPhase('ready');
    }, 7450);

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
    setCatMessage('Yap benar! Pinter banget sih Adista, yuk kita buka suratnya!');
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

  // Mode 2D Close-Up aktif begitu zoom-in pelataran selesai (masuk fase boxes/ready hingga pintu terbuka ke Stage 3)
  const isCloseUpView = introPhase === 'boxes' || introPhase === 'ready';

  return (
    <motion.section
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.35 },
      }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-20 pb-12 overflow-hidden"
    >
      {/* Latar Belakang Ilustrasi Statis: crossfade mulus dari pelataran jauh -> close-up gerbang & kastil */}
      <Stage2HeavenIllustrated closeUp={isCloseUpView} />

      {/* Cahaya hangat memenuhi layar saat kamera mendorong maju menembus pintu menuju Stage 3 */}
      <AnimatePresence>
        {solvedPhase === 'enterLight' && (
          <motion.div
            key="gate-light-bloom"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.94 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeIn' }}
            className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_center,#ffffff_0%,#fff6dc_55%,#f9e2c4_100%)]"
          />
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* FASE A–D1: TAMPILAN PELATARAN BATU (3D PERSPEKTIF + ZOOM 1 -> 1.65)*/}
      {/* ================================================================== */}
      <AnimatePresence>
        {!isCloseUpView && (
          <motion.div
            key="courtyard-3d-rig"
            initial={{ scale: 1, opacity: 1 }}
            animate={
              introPhase === 'zooming'
                ? { scale: 1.65, opacity: 1 }
                : { scale: 1, opacity: 1 }
            }
            exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeOut' } }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '54.5% 70%' }}
            className="absolute inset-0 w-full h-full z-10 will-change-transform"
          >
            {/* 3. PINTU JATUH BERORIENTASI 3D TEGAK (garis merah: left 54.5%, top 76.5%) */}
            <div
              style={{
                left: '54.5%',
                top: '76.5%',
                perspective: '900px',
                transformOrigin: 'bottom center',
              }}
              className="absolute -translate-x-1/2 -translate-y-full w-[250px] sm:w-[285px] h-[290px] sm:h-[330px] flex items-end justify-center z-10"
            >
              {/* Bayangan oval lembut membesar di pelataran sebelum pintu jatuh */}
              <AnimatePresence>
                {(introPhase === 'lookUp' || introPhase === 'falling') && (
                  <motion.div
                    key="drop-shadow"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.34 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.7, ease: 'easeIn' }}
                    className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-60 h-10 rounded-full bg-[#4a3b2c] blur-[5px]"
                  />
                )}
              </AnimatePresence>

              {/* Orientasi 3D Perspektif TEGAK (tanpa rotateX jatuh ke belakang) mengikuti garis merah pelataran */}
              <div
                style={{
                  transform: 'rotateY(-24deg) skewY(4deg)',
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'bottom center',
                }}
                className="relative w-full h-full will-change-transform"
              >
                <motion.div
                  initial={{ y: -320, opacity: 0, scale: 0.96, scaleY: 1 }}
                  animate={
                    !gateHasDropped
                      ? { y: -320, opacity: 0, scale: 0.96, scaleY: 1 }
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
                    introPhase === 'falling'
                      ? {
                          y: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.22 },
                          scale: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                        }
                      : introPhase === 'impact'
                        ? { scaleY: { duration: 0.42, ease: 'easeOut' } }
                        : { duration: 0.2 }
                  }
                  style={{
                    transformOrigin: 'bottom center',
                    boxShadow:
                      '10px 6px 0px rgba(122, 108, 92, 0.45), 18px 14px 26px rgba(58, 46, 36, 0.28)',
                  }}
                  className={`relative w-full h-full rounded-t-[140px] rounded-b-[4px] ${
                    !gateHasDropped ? 'pointer-events-none' : ''
                  }`}
                >
                  {/* Ketebalan Sisi Samping 3D Kusen Batu di Tepi Kanan */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[132px] bottom-[10px] -right-[11px] w-[12px] bg-gradient-to-b from-[#e6dac6] via-[#d7c8b0] to-[#c4b397] border-r-[2px] border-y-[1.8px] border-[#4a413d] rounded-r-[3px] z-0"
                  />

                  {/* Semburan angin & kepulan debu putih lembut saat mendarat di batu */}
                  {introPhase === 'impact' && <ImpactWindBurst />}

                  {/* Bingkai Lengkungan Batu Ghibli + Sulur Tanaman */}
                  <SacredArchwayFrame />

                  {/* Daun Pintu Kayu-Gading Antik Sketsa */}
                  <div className="absolute left-[42px] right-[42px] top-[40px] bottom-[12px] rounded-t-[124px] rounded-b-[4px] overflow-hidden flex">
                    <div className="relative w-1/2 h-full bg-gradient-to-b from-[#f3ead8] via-[#eae0cc] to-[#dfd2bc] border-r-[2px] border-[#4a413d]/70">
                      <DoorOrnaments side="left" />
                    </div>
                    <div className="relative w-1/2 h-full bg-gradient-to-b from-[#f3ead8] via-[#eae0cc] to-[#dfd2bc] border-l-[1px] border-[#9b8870]">
                      <DoorOrnaments side="right" />
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* KUCING PUNK: Berjalan diagonal proporsional (24%,96% scale 0.92 -> garis kuning 51%,83.5% scale 0.74) + Kaget di tempat */}
            <motion.div
              initial={{ left: '24%', top: '96%', scale: 0.92 }}
              animate={{ left: '51%', top: '83.5%', scale: 0.74 }}
              transition={
                introPhase === 'walkIn'
                  ? { delay: 0.3, duration: 2.3, ease: 'linear' }
                  : { duration: 0.2 }
              }
              style={{ transformOrigin: 'bottom center' }}
              className="absolute -translate-x-1/2 -translate-y-full z-30 flex justify-center will-change-transform"
            >
              {/* Ikon Tanda Seru Kaget (!) singkat di atas kepala saat pintu menghantam batu */}
              <AnimatePresence>
                {introPhase === 'impact' && (
                  <motion.div
                    key="startle-exclamation"
                    initial={{ opacity: 0, y: 8, scale: 0.4 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      y: [8, -16, -22, -26],
                      scale: [0.4, 1.35, 1.15, 0.9],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 z-50 w-9 h-9 rounded-full bg-[#fffaf2] border-2 border-[#c94a4a] shadow-md flex items-center justify-center"
                  >
                    <span className="font-caveat text-3xl font-extrabold text-[#c94a4a] leading-none">
                      !
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Reaksi Kaget Kucing di Tempat (melonjak vertikal + melengkung terkejut tanpa bergeser posisi) */}
              <motion.div
                animate={
                  introPhase === 'impact'
                    ? {
                        y: [0, -28, 4, 0],
                        scaleY: [1, 1.16, 0.9, 1],
                        scaleX: [1, 0.9, 1.08, 1],
                      }
                    : { y: 0, scaleY: 1, scaleX: 1 }
                }
                transition={
                  introPhase === 'impact'
                    ? { duration: 0.55, times: [0, 0.35, 0.72, 1], ease: 'easeOut' }
                    : { duration: 0.25 }
                }
                style={{ transformOrigin: 'bottom center' }}
              >
                <KucingPunk
                  pose={introPhase === 'walkIn' ? 'lookRight' : 'front'}
                  mood={
                    introPhase === 'lookUp' ||
                    introPhase === 'falling' ||
                    introPhase === 'impact'
                      ? 'alert'
                      : 'happy'
                  }
                  size="md"
                  forceWalk={introPhase === 'walkIn'}
                  lookUp={introPhase === 'lookUp' || introPhase === 'falling'}
                  braceWind={introPhase === 'impact'}
                  patrol={false}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* FASE D2–E: TAMPILAN 2D CLOSE-UP TEGAK (SETENGAH PINTU BESAR DEPAN) */}
      {/* Di atas & belakang lengkung pintu terlihat jelas tangga & kastil   */}
      {/* ================================================================== */}
      <AnimatePresence>
        {isCloseUpView && (
          <motion.div
            key="closeup-2d-rig"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={
              solvedPhase === 'enterLight'
                ? { scale: 2.6, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={
              solvedPhase === 'enterLight'
                ? { duration: 0.85, ease: [0.4, 0, 0.2, 1] }
                : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
            }
            style={{ transformOrigin: '50% 66%' }}
            className="absolute inset-0 w-full h-full z-20 flex items-end justify-center overflow-hidden will-change-transform"
          >
            {/* PINTU 2D FRONTAL TEGAK BESAR (Menampilkan setengah pintu atas-tengah lengkap dengan 6 kotak sandi) */}
            <motion.div
              animate={
                isShaking
                  ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.45 }}
              className="relative w-[360px] sm:w-[440px] md:w-[490px] h-[440px] sm:h-[520px] md:h-[560px] -mb-[135px] sm:-mb-[160px] md:-mb-[175px] shrink-0"
            >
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
                        className="absolute text-2xl"
                      >
                        {piece.emoji}
                      </motion.span>
                    ))}
                  </div>
                )}
              </AnimatePresence>

              {/* Bingkai Lengkungan Batu Ghibli Sketsa */}
              <SacredArchwayFrame />

              {/* Area Dalam Lengkungan: Cahaya Hangat + 2 Daun Pintu Kayu-Gading Antik (2D Frontal) */}
              <div
                style={{ perspective: '1200px' }}
                className="absolute left-[12.8%] right-[12.8%] top-[11.2%] bottom-[3%] rounded-t-[190px] rounded-b-[4px] overflow-hidden"
              >
                {/* Cahaya Hangat Emas-Putih Mengkilau di Balik Gerbang saat terbuka */}
                <motion.div
                  animate={
                    solvedPhase === 'openDoors' || solvedPhase === 'enterLight'
                      ? { opacity: 1, scale: 1.08 }
                      : { opacity: 0.35, scale: 1 }
                  }
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute inset-0 bg-[radial-gradient(circle_at_center,#ffffff_0%,#fff8dc_42%,#fce6be_78%,#f7d6bc_100%)] overflow-hidden pointer-events-none"
                >
                  {(solvedPhase === 'openDoors' ||
                    solvedPhase === 'enterLight') && (
                    <div className="absolute inset-0">
                      <motion.div
                        animate={{ opacity: [0.65, 1, 0.7], scale: [0.95, 1.12, 1] }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="absolute inset-6 rounded-full bg-[radial-gradient(circle,#ffffff_0%,rgba(255,244,200,0.65)_48%,transparent_78%)] will-change-transform"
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

                {/* Daun Pintu Kiri & Kanan (berayun terbuka lebar ke dalam saat sandi benar) */}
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
                    className="relative w-1/2 h-full bg-gradient-to-b from-[#f3ead8] via-[#eae0cc] to-[#dfd2bc] border-r-[2px] border-[#4a413d]/75 shadow-[inset_-6px_0_12px_rgba(122,102,78,0.16)] will-change-transform"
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
                    className="relative w-1/2 h-full bg-gradient-to-b from-[#f3ead8] via-[#eae0cc] to-[#dfd2bc] border-l-[1px] border-[#9b8870] shadow-[inset_6px_0_12px_rgba(122,102,78,0.16)] will-change-transform"
                  >
                    <DoorOrnaments side="right" />
                  </motion.div>

                  {/* 6 KOTAK INPUT 1 BARIS SEJAJAR BESAR & JELAS DI BAGIAN TENGAH-ATAS PINTU */}
                  <motion.div
                    animate={
                      isSolved
                        ? { opacity: 0, scale: 0.85 }
                        : { opacity: 1, scale: 1 }
                    }
                    transition={{ duration: 0.35 }}
                    className={`absolute inset-x-0 top-[20%] sm:top-[22%] z-20 flex flex-col items-center justify-center ${
                      isSolved ? 'pointer-events-none' : ''
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Gelombang 1: 2 Kotak Pertama ("27") */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.78, y: 6 }}
                        animate={
                          visibleWave >= 1
                            ? { opacity: 1, scale: 1, y: 0 }
                            : { opacity: 0, scale: 0.78, y: 6 }
                        }
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                        className="flex items-center gap-1"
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
                        className="flex items-center gap-1"
                      >
                        <span className="font-caveat text-2xl font-bold text-[#7c613b] select-none px-0.5">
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
                        className="flex items-center gap-1"
                      >
                        <span className="font-caveat text-2xl font-bold text-[#7c613b] select-none px-0.5">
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
                        className="mt-2 text-xs font-bold text-[#9c5a5a] bg-[#fffaf2]/95 border border-dashed border-[#d99b9b] rounded-full px-2.5 py-0.5 shadow-xs"
                      >
                        Bantuan {hintStep}/3
                      </motion.span>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>

            {/* KUCING PUNK & SPEECH BUBBLE DI SISI KANAN BAWAH (Menghadap depan-kiri ke arah pintu & Adis) */}
            <div className="pointer-events-none absolute right-4 sm:right-10 lg:right-16 bottom-4 sm:bottom-6 z-30 flex flex-col items-center">
              <AnimatePresence mode="wait">
                {((introPhase === 'ready' && solvedPhase === 'none') ||
                  solvedPhase === 'zoomOut' ||
                  solvedPhase === 'openDoors') && (
                  <div className="pointer-events-auto mb-2">
                    <OffscreenCatBubble message={catMessage} />
                  </div>
                )}
              </AnimatePresence>

              {/* Flip horizontal (-scale-x-100) agar tubuh duduk Kucing Punk menghadap depan-kiri ke arah pintu (bukan ke tepi kanan) */}
              <div className="pointer-events-auto -scale-x-100">
                <KucingPunk
                  pose="front"
                  mood={
                    isSolved
                      ? 'excited'
                      : hintStep > 0
                        ? 'curious'
                        : 'happy'
                  }
                  size="sm"
                  patrol={false}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
