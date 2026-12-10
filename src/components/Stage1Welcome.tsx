import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../config/content';
import { KucingPunk, type CatMood, type CatPose } from './KucingPunk';
import { Stage1HeavenIllustrated } from './Stage1HeavenIllustrated';
import { playMeow, playPaperFold, playPop } from '../utils/soundEffects';

interface Stage1WelcomeProps {
  onStartBgm?: () => void;
  onStartJourney: () => void;
}

// 0 = Adegan Pembuka Kupu-Kupu & Kucing Punk Menerobos Awan Kanan -> Lari Jembatan ke Batu Kiri
// 1..4 = Langkah Interaktif di Batu Paling Kiri (35%, 82%), 5 = Berjalan naik jembatan kembali ke kanan menuju Stage 2
type WelcomeStep = 0 | 1 | 2 | 3 | 4 | 5;
type ChaseSubPhase = 'waiting' | 'chasing' | 'skidding' | 'noticing' | 'done';

interface BridgeWaypoint {
  left: number;
  top: number;
  scale: number;
  tiltDeg: number;
}

// 7 titik kontur lantai batu jembatan (dikalibrasi langsung pada permukaan anak tangga & batu jalanan)
// Catatan: canvas KucingPunk memiliki GROUND_Y di 192/216 (11.1% di atas tepi bawah container),
// sehingga nilai top sudah diberi offset tapak kaki (+1.5%..+2.5%) agar telapak benar-benar menempel di batu.
const BRIDGE_DESCEND_WAYPOINTS: BridgeWaypoint[] = [
  { left: 86.0, top: 59.0, scale: 0.54, tiltDeg: -16 }, // 1. Ujung Tangga Kanan Atas (Keluar/Masuk Awan)
  { left: 82.5, top: 67.2, scale: 0.63, tiltDeg: -20 }, // 2. Tengah Tangga Kanan Turun
  { left: 77.5, top: 73.2, scale: 0.72, tiltDeg: -6 },  // 3. Dataran Batu Sebelum Lengkung Jembatan
  { left: 65.5, top: 72.2, scale: 0.82, tiltDeg: -4 },  // 4. Lantai Dalam Jembatan (di balik pagar batu depan)
  { left: 56.5, top: 76.0, scale: 0.90, tiltDeg: -22 }, // 5. Tengah Anak Tangga Batu Kiri Turun
  { left: 52.0, top: 84.0, scale: 0.98, tiltDeg: -14 }, // 6. Anak Tangga Terbawah Menuju Pelataran
  { left: 42.0, top: 93.5, scale: 1.04, tiltDeg: 0 },   // 7. Titik Berhenti Akhir (Tengah Batu Cobblestone Depan)
];

// Jalur kupu-kupu pastel melayang 6%-8% tepat di atas lantai jembatan lalu terus terbang menghilang ke kiri
const BUTTERFLY_WAYPOINTS: BridgeWaypoint[] = [
  { left: 86.0, top: 51.0, scale: 0.52, tiltDeg: -14 },
  { left: 82.5, top: 58.5, scale: 0.62, tiltDeg: 10 },
  { left: 77.5, top: 63.5, scale: 0.72, tiltDeg: -12 },
  { left: 65.0, top: 60.5, scale: 0.82, tiltDeg: 12 },
  { left: 56.5, top: 66.5, scale: 0.90, tiltDeg: -12 },
  { left: 52.0, top: 74.0, scale: 0.96, tiltDeg: 8 },
  { left: 42.0, top: 82.0, scale: 1.00, tiltDeg: -10 },
  { left: 20.0, top: 72.0, scale: 1.02, tiltDeg: 8 },
  { left: -8.0, top: 60.0, scale: 0.95, tiltDeg: -8 },
];

function catmullRom(p0: number, p1: number, p2: number, p3: number, u: number): number {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * u3)
  );
}

/**
 * Mengubah daftar waypoint menjadi kurva Catmull-Rom berkelanjutan yang di-resample
 * berdasarkan panjang busur (arc-length), sehingga kecepatan gerak 100% konstan
 * saat diputar dengan ease: "linear" (tanpa berhenti-berhenti di tiap waypoint).
 */
function buildSmoothSplineKeyframes(
  waypoints: BridgeWaypoint[],
  tiltScale: number,
  sampleCount = 60
) {
  const segCount = waypoints.length - 1;
  const denseSteps = segCount * 36;
  const dense: Array<BridgeWaypoint & { dist: number }> = [];

  let totalDist = 0;
  for (let i = 0; i <= denseSteps; i++) {
    const raw = (i / denseSteps) * segCount;
    const seg = Math.min(segCount - 1, Math.floor(raw));
    const u = raw - seg;

    const p0 = waypoints[Math.max(0, seg - 1)];
    const p1 = waypoints[seg];
    const p2 = waypoints[Math.min(segCount, seg + 1)];
    const p3 = waypoints[Math.min(segCount, seg + 2)];

    const left = catmullRom(p0.left, p1.left, p2.left, p3.left, u);
    const top = catmullRom(p0.top, p1.top, p2.top, p3.top, u);
    const scale = catmullRom(p0.scale, p1.scale, p2.scale, p3.scale, u);
    const tiltDeg = catmullRom(p0.tiltDeg, p1.tiltDeg, p2.tiltDeg, p3.tiltDeg, u);

    if (i > 0) {
      const prev = dense[i - 1];
      totalDist += Math.hypot(left - prev.left, top - prev.top);
    }

    dense.push({ left, top, scale, tiltDeg, dist: totalDist });
  }

  const leftArr: string[] = [];
  const topArr: string[] = [];
  const scaleArr: number[] = [];
  const rotateArr: number[] = [];

  let cursor = 0;
  for (let k = 0; k < sampleCount; k++) {
    const targetDist = (k / (sampleCount - 1)) * totalDist;
    while (cursor < dense.length - 2 && dense[cursor + 1].dist < targetDist) {
      cursor++;
    }
    const a = dense[cursor];
    const b = dense[cursor + 1];
    const span = b.dist - a.dist;
    const f = span > 1e-6 ? (targetDist - a.dist) / span : 0;

    const left = a.left + (b.left - a.left) * f;
    const top = a.top + (b.top - a.top) * f;
    const scale = a.scale + (b.scale - a.scale) * f;
    const tiltDeg = a.tiltDeg + (b.tiltDeg - a.tiltDeg) * f;

    leftArr.push(`${left.toFixed(2)}%`);
    topArr.push(`${top.toFixed(2)}%`);
    scaleArr.push(Number(scale.toFixed(3)));
    rotateArr.push(Number((tiltDeg * tiltScale).toFixed(1)));
  }

  return {
    left: leftArr,
    top: topArr,
    scale: scaleArr,
    rotate: rotateArr,
  };
}

const SPLINE_SAMPLES = 60;

// Jalur kupu-kupu melayang anggun menyusuri kurva jembatan lalu terus menghilang ke kiri
const BUTTERFLY_PATH_KF = {
  ...buildSmoothSplineKeyframes(BUTTERFLY_WAYPOINTS, 0.75, SPLINE_SAMPLES),
  opacity: Array.from({ length: SPLINE_SAMPLES }, (_, i) => {
    const t = i / (SPLINE_SAMPLES - 1);
    if (t < 0.08) return Number((t / 0.08).toFixed(2));
    if (t > 0.88) return Number(Math.max(0, (1 - t) / 0.12).toFixed(2));
    return 1;
  }),
};

// Jalur lari Kucing Punk menyusuri kurva mulus 7 titik jembatan (kanan atas -> batu kiri)
const CAT_DESCEND_KF = {
  ...buildSmoothSplineKeyframes(BRIDGE_DESCEND_WAYPOINTS, 0.42, SPLINE_SAMPLES),
  opacity: Array.from({ length: SPLINE_SAMPLES }, (_, i) => {
    const t = i / (SPLINE_SAMPLES - 1);
    return t < 0.05 ? Number((t / 0.05).toFixed(2)) : 1;
  }),
};

// Jalur lari keluar Langkah 5: naik kembali menyusuri kurva jembatan ke awan kanan atas
const CAT_EXIT_KF = {
  ...buildSmoothSplineKeyframes([...BRIDGE_DESCEND_WAYPOINTS].reverse(), 0.35, SPLINE_SAMPLES),
  opacity: Array.from({ length: SPLINE_SAMPLES }, (_, i) => {
    const t = i / (SPLINE_SAMPLES - 1);
    return t > 0.86 ? Number(Math.max(0, (1 - t) / 0.14).toFixed(2)) : 1;
  }),
};

const CAT_FINAL_PT = BRIDGE_DESCEND_WAYPOINTS[BRIDGE_DESCEND_WAYPOINTS.length - 1];

/**
 * Ilustrasi SVG Kupu-Kupu Surga Pastel (Biru-Lavender & Putih Keemasan)
 * dengan garis tinta sketsa tipis dan kepakan sayap lembut.
 */
const HeavenButterfly: React.FC = () => (
  <motion.div
    animate={{ y: [0, -7, 2, -5, 0] }}
    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
    className="w-12 h-10 sm:w-14 sm:h-12 flex items-center justify-center drop-shadow-[0_4px_8px_rgba(148,136,196,0.35)]"
    aria-hidden="true"
  >
    <svg viewBox="0 0 64 52" className="w-full h-full overflow-visible">
      <defs>
        <linearGradient id="butterflyWingTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9fc5f8" />
          <stop offset="55%" stopColor="#c9b4f2" />
          <stop offset="100%" stopColor="#fff8e6" />
        </linearGradient>
        <linearGradient id="butterflyWingBottom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9c6f7" />
          <stop offset="65%" stopColor="#fff3d6" />
          <stop offset="100%" stopColor="#fce4b8" />
        </linearGradient>
      </defs>

      {/* Sayap Kiri mengepak lembut */}
      <motion.g
        style={{ transformOrigin: '32px 26px' }}
        animate={{ scaleX: [1, 0.28, 1] }}
        transition={{ duration: 0.32, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M31 24 C20 6 4 8 6 22 C8 30 20 31 30 28 Z"
          fill="url(#butterflyWingTop)"
          stroke="#4c3d46"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M30 28 C18 30 10 42 19 46 C26 48 30 38 31 31 Z"
          fill="url(#butterflyWingBottom)"
          stroke="#4c3d46"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="19" r="2.2" fill="#fffdf6" opacity="0.9" />
        <circle cx="21" cy="39" r="1.5" fill="#fffdf6" opacity="0.85" />
      </motion.g>

      {/* Sayap Kanan mengepak lembut */}
      <motion.g
        style={{ transformOrigin: '32px 26px' }}
        animate={{ scaleX: [1, 0.28, 1] }}
        transition={{ duration: 0.32, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M33 24 C44 6 60 8 58 22 C56 30 44 31 34 28 Z"
          fill="url(#butterflyWingTop)"
          stroke="#4c3d46"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M34 28 C46 30 54 42 45 46 C38 48 34 38 33 31 Z"
          fill="url(#butterflyWingBottom)"
          stroke="#4c3d46"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <circle cx="47" cy="19" r="2.2" fill="#fffdf6" opacity="0.9" />
        <circle cx="43" cy="39" r="1.5" fill="#fffdf6" opacity="0.85" />
      </motion.g>

      {/* Tubuh & Antena Mungil */}
      <ellipse cx="32" cy="28" rx="2.3" ry="9" fill="#5e4c59" />
      <path
        d="M31 20 Q27 11 23 11 M33 20 Q37 11 41 11"
        fill="none"
        stroke="#5e4c59"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  </motion.div>
);

/**
 * Efek ledakan kepulan awan kecil berhamburan (Cloud Puff Burst)
 * saat Kucing Punk menerobos keluar dari balik awan ujung tangga kanan atas.
 */
const CloudPuffBurst: React.FC = () => {
  const puffs = [
    { dx: -44, dy: -26, r: 16, delay: 0 },
    { dx: -26, dy: -42, r: 13, delay: 0.03 },
    { dx: 8, dy: -46, r: 15, delay: 0.02 },
    { dx: 34, dy: -30, r: 14, delay: 0.05 },
    { dx: 46, dy: -4, r: 17, delay: 0.04 },
    { dx: 30, dy: 24, r: 13, delay: 0.06 },
    { dx: -10, dy: 28, r: 15, delay: 0.04 },
    { dx: -42, dy: 14, r: 14, delay: 0.03 },
    { dx: -54, dy: -6, r: 12, delay: 0.07 },
    { dx: 18, dy: -18, r: 11, delay: 0.01 },
  ];

  const motes = [
    { dx: -56, dy: -36, delay: 0.04 },
    { dx: -16, dy: -54, delay: 0.06 },
    { dx: 42, dy: -40, delay: 0.05 },
    { dx: 54, dy: 12, delay: 0.08 },
    { dx: -38, dy: 30, delay: 0.07 },
    { dx: 14, dy: 38, delay: 0.09 },
  ];

  return (
    <div
      style={{ left: '86%', top: '58%' }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30"
      aria-hidden="true"
    >
      <svg viewBox="-80 -80 160 160" className="w-36 h-36 overflow-visible">
        {puffs.map((p, idx) => (
          <motion.circle
            key={idx}
            cx={0}
            cy={0}
            r={p.r}
            fill="#fffdf6"
            stroke="#c9cde0"
            strokeWidth="1.5"
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{
              x: p.dx,
              y: p.dy,
              scale: 1.5,
              opacity: 0,
            }}
            transition={{
              duration: 0.9,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        ))}
        {motes.map((m, idx) => (
          <motion.circle
            key={`mote-${idx}`}
            cx={0}
            cy={0}
            r={3.2}
            fill="#fff4c4"
            initial={{ x: 0, y: 0, scale: 0.5, opacity: 1 }}
            animate={{ x: m.dx, y: m.dy, scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.85, delay: m.delay, ease: 'easeOut' }}
          />
        ))}
      </svg>
    </div>
  );
};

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
 * yang berhembus lembut dari kiri ke kanan saat Polaroid datang / pergi.
 */
const WindGustLines: React.FC<{ gustKey: number }> = ({ gustKey }) => (
  <motion.svg
    key={gustKey}
    viewBox="0 0 900 260"
    className="pointer-events-none fixed inset-x-0 top-1/4 w-full max-w-5xl mx-auto h-52 sm:h-64 z-20 overflow-visible -scale-x-100"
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
  const [chaseSubPhase, setChaseSubPhase] = useState<ChaseSubPhase>('waiting');
  const [showButterfly, setShowButterfly] = useState(true);
  const [showCloudBurst, setShowCloudBurst] = useState(false);
  const [step1ButtonReady, setStep1ButtonReady] = useState(false);
  const [step2Landed, setStep2Landed] = useState(false);
  const [step2ButtonReady, setStep2ButtonReady] = useState(false);
  const [windGustKey, setWindGustKey] = useState(0);
  const [isCloudVeilExiting, setIsCloudVeilExiting] = useState(false);

  const dialogues = APP_CONFIG.stage1.dialogues;
  const greetingDialogue = dialogues[0].replace(/kecoa/gi, 'kupu-kupu');

  // FASE 0: Kupu-kupu keluar lebih dulu & terbang menjauh hilang ke kiri (0.0s..2.8s)
  // -> Kucing Punk menerobos awan kanan + Cloud Puff Burst (0.55s)
  // -> Lari menuruni 7 titik jembatan (0.55s..2.75s) -> Rem di batu depan (2.75s) -> Sadar Adis (3.15s) -> Sapaan (3.55s)
  useEffect(() => {
    setStep(0);
    setChaseSubPhase('waiting');
    setShowButterfly(true);
    setShowCloudBurst(false);

    // 0.55s: Kucing Punk menerobos keluar dari awan kanan atas + ledakan kepulan awan
    const burstTimer = window.setTimeout(() => {
      setShowCloudBurst(true);
      setChaseSubPhase('chasing');
    }, 550);

    // 1.55s: Kepulan awan selesai memudar
    const burstEndTimer = window.setTimeout(() => {
      setShowCloudBurst(false);
    }, 1550);

    // 2.95s: Kupu-kupu sudah terbang menjauh keluar & menghilang ke arah kiri layar
    const butterflyExitTimer = window.setTimeout(() => {
      setShowButterfly(false);
    }, 2950);

    // 3.15s (0.55s + 2.6s lari mulus): Kucing Punk tiba di batu kiri (36%, 83.5%) & mengerem halus 0.25s
    const skidTimer = window.setTimeout(() => {
      setChaseSubPhase('skidding');
    }, 3150);

    // 3.40s: Kucing Punk menoleh ke depan & sadar ada Adis
    const noticeTimer = window.setTimeout(() => {
      setChaseSubPhase('noticing');
    }, 3400);

    // 3.75s: Munculkan judul "Hai, Adis ✨" + bubble sapaan (Langkah 1)
    const introTimer = window.setTimeout(() => {
      setChaseSubPhase('done');
      setStep(1);
    }, 3750);

    return () => {
      window.clearTimeout(burstTimer);
      window.clearTimeout(burstEndTimer);
      window.clearTimeout(butterflyExitTimer);
      window.clearTimeout(skidTimer);
      window.clearTimeout(noticeTimer);
      window.clearTimeout(introTimer);
    };
  }, []);

  // Langkah 1: Tunggu sampai efek ketikan (24ms/karakter) selesai + jeda singkat sebelum tombol "Lanjut 🐾" muncul
  useEffect(() => {
    if (step !== 1) return;
    setStep1ButtonReady(false);
    const typeDurationMs = greetingDialogue.length * 24 + 450;
    const timer = window.setTimeout(() => {
      setStep1ButtonReady(true);
    }, typeDurationMs);
    return () => window.clearTimeout(timer);
  }, [step, greetingDialogue]);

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

  // Langkah 5: Kucing Punk berjalan naik tangga jembatan -> 2.1s: Zoom-In halus (1 -> 1.25) ke ujung tangga (84% 58%)
  // + pemicu Cloud-Parting Transition langsung (swap ke Stage 2 di +0.44s di balik belahan awan)
  useEffect(() => {
    if (step !== 5) return;
    setIsCloudVeilExiting(false);

    const zoomAndCloudTimer = window.setTimeout(() => {
      setIsCloudVeilExiting(true);
      onStartJourney();
    }, 1850);

    return () => {
      window.clearTimeout(zoomAndCloudTimer);
    };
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
        ? greetingDialogue
        : step === 2
          ? step2Landed
            ? dialogues[1]
            : undefined
          : step === 3
            ? dialogues[2]
            : step === 4
              ? dialogues[3]
              : undefined;

  const isRunningLeft =
    step === 0 && (chaseSubPhase === 'chasing' || chaseSubPhase === 'skidding');

  const currentPose: CatPose =
    step === 0
      ? isRunningLeft
        ? 'lookRight'
        : 'front'
      : step === 2 && step2Landed
        ? 'lookRight'
        : step === 5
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
      initial={{ opacity: 0, scale: 1 }}
      animate={
        isCloudVeilExiting
          ? { opacity: 1, scale: 1.25 }
          : { opacity: 1, scale: 1 }
      }
      exit={{
        opacity: 0,
        transition: { duration: 0.05 },
      }}
      transition={
        isCloudVeilExiting
          ? { duration: 0.78, ease: 'easeInOut' }
          : { duration: 0.25, ease: 'easeOut' }
      }
      style={{ transformOrigin: '84% 58%' }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-between px-4 pt-16 pb-8 overflow-hidden will-change-transform"
    >
      {/* Latar Belakang Ilustrasi Surga & Jembatan Batu Statis (tanpa cursor parallax agar pijakan presisi) */}
      <Stage1HeavenIllustrated />

      {/* Efek Garis Siluet Hembusan Angin saat Langkah 2 & 3 */}
      {windGustKey > 0 && <WindGustLines gustKey={windGustKey} />}

      {/* Judul pembuka — TERSEMBUNYI selama Fase 0 dan saat membimbing keluar (Langkah 5) */}
      <div className="relative z-20 text-center min-h-[86px] flex flex-col items-center justify-center">
        <AnimatePresence>
          {step >= 1 && step <= 4 && (
            <motion.div
              key="welcome-header"
              initial={{ opacity: 0, y: 14, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="flex flex-col items-center"
            >
              <span className="inline-block text-xs sm:text-sm tracking-widest uppercase text-[#9c6b53] bg-[#fffaf2]/90 backdrop-blur-xs px-3 py-1 rounded-full border border-[#3b2f2f]/20 mb-2 shadow-xs">
                Catatan Kecil Untuk {APP_CONFIG.recipientName}
              </span>
              <h1 className="font-caveat text-4xl sm:text-5xl font-bold text-[#3b2f2f] drop-shadow-[0_2px_8px_rgba(255,250,240,0.85)]">
                Hai, {APP_CONFIG.recipientName} ✨
              </h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================================================================== */}
      {/* LAPISAN JEMBATAN BATU (KOORDINAT PERSEN 1:1 DENGAN ILUSTRASI LATAR)*/}
      {/* Kupu-kupu & Kucing Punk muncul dari awan kanan atas -> batu kiri   */}
      {/* ================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {/* 1. Kupu-Kupu Surga Pastel: muncul lebih dulu dari awan kanan atas -> terus menjauh & menghilang ke kiri */}
        {showButterfly && (
          <motion.div
            initial={{
              left: BUTTERFLY_PATH_KF.left[0],
              top: BUTTERFLY_PATH_KF.top[0],
              scale: BUTTERFLY_PATH_KF.scale[0],
              rotate: BUTTERFLY_PATH_KF.rotate[0],
              opacity: 0,
            }}
            animate={{
              left: BUTTERFLY_PATH_KF.left,
              top: BUTTERFLY_PATH_KF.top,
              scale: BUTTERFLY_PATH_KF.scale,
              rotate: BUTTERFLY_PATH_KF.rotate,
              opacity: BUTTERFLY_PATH_KF.opacity,
            }}
            transition={{ duration: 2.9, ease: 'linear' }}
            style={{ transformOrigin: 'center center' }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-20 will-change-transform"
          >
            <HeavenButterfly />
          </motion.div>
        )}

        {/* 2. Efek Ledakan Kepulan Awan Berhamburan saat Kucing Punk Menerobos Awan Kanan Atas */}
        {showCloudBurst && <CloudPuffBurst />}

        {/* 3. Maskot Kucing Punk: menerobos awan kanan (87%,56%) -> lari 7 titik jembatan -> berhenti manis di batu kiri (35%,82%) */}
        <motion.div
          initial={{
            left: CAT_DESCEND_KF.left[0],
            top: CAT_DESCEND_KF.top[0],
            scale: CAT_DESCEND_KF.scale[0],
            rotate: CAT_DESCEND_KF.rotate[0],
            opacity: 0,
          }}
          animate={
            step === 5
              ? {
                  left: CAT_EXIT_KF.left,
                  top: CAT_EXIT_KF.top,
                  scale: CAT_EXIT_KF.scale,
                  rotate: CAT_EXIT_KF.rotate,
                  opacity: CAT_EXIT_KF.opacity,
                }
              : chaseSubPhase === 'waiting'
                ? {
                    left: CAT_DESCEND_KF.left[0],
                    top: CAT_DESCEND_KF.top[0],
                    scale: 0.45,
                    rotate: CAT_DESCEND_KF.rotate[0],
                    opacity: 0,
                  }
                : chaseSubPhase === 'chasing'
                  ? {
                      left: CAT_DESCEND_KF.left,
                      top: CAT_DESCEND_KF.top,
                      scale: CAT_DESCEND_KF.scale,
                      rotate: CAT_DESCEND_KF.rotate,
                      opacity: CAT_DESCEND_KF.opacity,
                    }
                  : chaseSubPhase === 'skidding'
                    ? {
                        left: `${CAT_FINAL_PT.left}%`,
                        top: `${CAT_FINAL_PT.top}%`,
                        scale: CAT_FINAL_PT.scale,
                        rotate: [8, -5, 2, 0],
                        opacity: 1,
                      }
                    : {
                        left: `${CAT_FINAL_PT.left}%`,
                        top: `${CAT_FINAL_PT.top}%`,
                        scale: CAT_FINAL_PT.scale,
                        rotate: 0,
                        opacity: 1,
                      }
          }
          transition={
            step === 5
              ? {
                  duration: 2.0,
                  ease: 'linear',
                }
              : chaseSubPhase === 'chasing'
                ? {
                    duration: 2.6,
                    ease: 'linear',
                  }
                : chaseSubPhase === 'skidding'
                  ? { duration: 0.25, ease: 'easeOut' }
                  : { duration: 0.35, ease: 'easeOut' }
          }
          style={{ transformOrigin: 'bottom center' }}
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-full z-20 will-change-transform"
        >
          {/* Flip horizontal (scaleX: -1) HANYA saat lari ke kiri (tidak ada bubble teks agar teks tidak terbalik) */}
          <div style={{ transform: isRunningLeft ? 'scaleX(-1)' : undefined }}>
            <KucingPunk
              message={currentMessage}
              pose={currentPose}
              mood={currentMood}
              size="md"
              walkIn={false}
              isRunning={chaseSubPhase === 'chasing' || step === 5}
              forceWalk={false}
              patrol={false}
              onBubbleClick={handleBubbleClick}
              bubbleHint={bubbleHint}
            />
          </div>

          {/* Kepulan debu sketsa di telapak kaki saat mengerem halus di batu paling kiri */}
          {chaseSubPhase === 'skidding' && (
            <div className="pointer-events-none absolute -bottom-1 -left-4 z-20 -scale-x-100">
              <SkidDustPuffs />
            </div>
          )}
        </motion.div>

        {/* 4. Lapisan Pagar Batu Depan Jembatan (2.5D Occlusion) agar Kucing Punk tampak berjalan DI DALAM lantai jembatan, bukan di atas pagar */}
        <img
          src="/assets/stage1-heaven-bg.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            clipPath:
              'polygon(56.5% 84.5%, 58.8% 75.0%, 62.2% 69.8%, 65.5% 67.3%, 69.0% 66.8%, 72.5% 68.5%, 76.0% 72.2%, 78.5% 76.0%, 75.0% 85.0%, 62.0% 85.0%)',
          }}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center z-30 select-none"
        />
      </div>

      {/* ================================================================ */}
      {/* FOTO POLAROID 3D KUCING PUNK TERHEMPAS ANGIN (LANGKAH 2 & 3)     */}
      {/* Diposisikan di sisi kanan agar seimbang dengan Kucing Punk di batu kiri */}
      {/* ================================================================ */}
      <div className="relative z-20 w-full max-w-5xl flex-1 flex items-center justify-end pointer-events-none">
        <AnimatePresence>
          {step === 2 && (
            <motion.div
              key="kucing-punk-polaroid"
              initial={{
                x: -720,
                y: -90,
                rotateZ: -28,
                scale: 0.72,
                opacity: 0,
              }}
              animate={{
                x: 0,
                y: [0, -8, 0],
                rotateZ: 5,
                scale: 1,
                opacity: 1,
              }}
              exit={{
                x: 640,
                y: -95,
                rotateZ: 34,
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
              className="pointer-events-auto mr-2 sm:mr-8 lg:mr-14 z-20"
            >
              {/* Inner 3D Card yang berputar 360° memperlihatkan sisi belakang & depan */}
              <motion.div
                initial={{ rotateY: -360, rotateX: 16 }}
                animate={{ rotateY: 0, rotateX: 0 }}
                exit={{
                  rotateY: 300,
                  rotateX: -12,
                  transition: { duration: 1.0, ease: 'easeIn' },
                }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-56 sm:w-64"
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

      {/* Pengingat earphone & Area Tombol Aksi Bertahap di Bawah Layar (z-30) */}
      <div className="relative z-30 flex flex-col items-center justify-center">
        <AnimatePresence>
          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="mb-3 flex items-center gap-2 text-xs sm:text-sm text-[#7a5a4e] bg-[#fffaf2]/95 px-3.5 py-1.5 rounded-full border border-dashed border-[#b08d7b] shadow-xs"
            >
              <Volume2 className="w-4 h-4 text-[#c96b6b] shrink-0" />
              <span>Disarankan pakai earphone & nyalakan volume ya 🎧</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Area Tombol Aksi Bertahap (Tersembunyi selama Fase 0) */}
        <div className="min-h-[72px] flex flex-col items-center justify-center gap-3">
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
      </div>
    </motion.section>
  );
};
