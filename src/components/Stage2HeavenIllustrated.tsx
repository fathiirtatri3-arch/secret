import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Garis hembusan angin tipis & lembut melintas pelan di langit surga.
 */
const GentleWindStreak: React.FC<{
  top: string;
  width: number;
  duration: number;
  delay: number;
  opacity: number;
}> = ({ top, width, duration, delay, opacity }) => (
  <motion.svg
    viewBox="0 0 260 44"
    fill="none"
    initial={{ x: '-22vw', opacity: 0 }}
    animate={{
      x: ['-22vw', '115vw'],
      y: [0, -7, 4, -5, 0],
      opacity: [0, opacity, opacity * 0.9, 0],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
    style={{ top, width, height: width * 0.17 }}
    className="absolute left-0 pointer-events-none will-change-transform"
  >
    <path
      d="M8 28 Q72 16 142 24 T244 16 Q254 13 246 8 Q236 5 230 12"
      stroke="rgba(255, 253, 245, 0.78)"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M36 35 Q102 27 168 33 T232 28"
      stroke="rgba(255, 248, 232, 0.45)"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
  </motion.svg>
);

/**
 * Efek kilau aliran air terjun vertikal tipis pada pulau melayang sisi kiri & kanan.
 */
const WaterfallShimmer: React.FC<{
  style: React.CSSProperties;
  delay?: number;
}> = ({ style, delay = 0 }) => (
  <div
    style={style}
    className="absolute overflow-hidden pointer-events-none rounded-full"
  >
    {[0, 1, 2].map((idx) => (
      <motion.div
        key={idx}
        initial={{ y: '-110%', opacity: 0 }}
        animate={{ y: '120%', opacity: [0, 0.78, 0.5, 0] }}
        transition={{
          duration: 1.85,
          delay: delay + idx * 0.62,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute inset-x-0 h-[45%] rounded-full will-change-transform"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.86) 50%, rgba(226,244,255,0) 100%)',
        }}
      />
    ))}
  </div>
);

interface Stage2HeavenIllustratedProps {
  closeUp?: boolean;
}

/**
 * Latar Belakang Ilustrasi Pelataran Kastil Surga Statis (Stage 2)
 * - Mendukung crossfade mulus antara tampilan pelataran (stage2-heaven-bg.jpg) dan tampilan close-up (stage2-door-closeup-bg.jpg).
 * - KAMERA 100% STATIS (tanpa cursor parallax) agar pijakan pelataran batu di bawah tetap stabil.
 * - Efek ambient halus 60fps: Divine Sunbeams Glow (0.35 -> 0.65, 6s), 2 Air Terjun Pulau Melayang,
 *   12 Bulu Cahaya Putih-Emas, 18 Bintang Kerdip, & 3 Garis Hembusan Angin.
 */
export const Stage2HeavenIllustrated: React.FC<Stage2HeavenIllustratedProps> = ({
  closeUp = false,
}) => {
  // 18 kilau bintang kecil (twinkling 4-point sparkles) di langit atas
  const sparkles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${5 + ((i * 18.7) % 90)}%`,
        top: `${3 + ((i * 7.9) % 32)}%`,
        size: 7 + (i % 4) * 3,
        duration: 2.5 + (i % 5) * 0.65,
        delay: (i % 7) * 0.4,
      })),
    []
  );

  // 12 partikel bulu cahaya putih-emas melayang turun berayun pelan
  const feathers = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${6 + i * 8}%`,
        duration: 13 + (i % 4) * 2.6,
        delay: i * 1.25,
        swayX: (i % 2 === 0 ? 1 : -1) * (20 + (i % 3) * 10),
        scale: 0.72 + (i % 3) * 0.16,
      })),
    []
  );

  // 3 garis hembusan angin tipis melintas pelan di langit
  const windStreaks = useMemo(
    () => [
      { id: 0, top: '14%', width: 225, duration: 15, delay: 0.5, opacity: 0.42 },
      { id: 1, top: '26%', width: 255, duration: 17, delay: 5.4, opacity: 0.38 },
      { id: 2, top: '38%', width: 210, duration: 14.5, delay: 10.1, opacity: 0.34 },
    ],
    []
  );

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#d6eaff]"
      aria-hidden="true"
    >
      {/* Gambar Ilustrasi Pelataran Kastil Surga Statis (TANPA cursor parallax) */}
      <img
        src="/assets/stage2-heaven-bg.jpg"
        alt=""
        className="w-full h-full object-cover object-center"
        draggable={false}
      />

      {/* Crossfade Halus ke Latar Sudut Pandang Close-Up Gerbang & Kastil (stage2-door-closeup-bg.jpg) */}
      <motion.img
        src="/assets/stage2-door-closeup-bg.jpg"
        alt=""
        initial={false}
        animate={{ opacity: closeUp ? 1 : 0 }}
        transition={{ duration: 0.75, ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        draggable={false}
      />

      {/* Pendar Cahaya Surya dari Atas (Divine Sunbeams) menyinari kubah kastil & tangga (0.35 -> 0.65, 6s) */}
      <motion.div
        animate={{ opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          background:
            'radial-gradient(ellipse 48% 58% at 50% 10%, rgba(255,253,234,0.9) 0%, rgba(255,241,196,0.48) 38%, rgba(255,232,188,0.14) 68%, rgba(255,232,188,0) 88%)',
        }}
        className="absolute inset-0 mix-blend-screen will-change-transform"
      />

      {/* Kilau Air Terjun Pulau Melayang Sisi Kiri & Kanan (khusus tampilan pelataran jauh) */}
      {!closeUp && (
        <>
          <WaterfallShimmer
            style={{
              left: '4.9%',
              top: '47%',
              width: '1.5%',
              minWidth: '8px',
              height: '11.5%',
            }}
            delay={0}
          />
          <WaterfallShimmer
            style={{
              right: '3.1%',
              top: '46.5%',
              width: '1.45%',
              minWidth: '8px',
              height: '11.5%',
            }}
            delay={0.55}
          />
        </>
      )}

      {/* 18 Kilau Bintang Kecil (Twinkling Sparkles) di Langit Atas */}
      {sparkles.map((sp) => (
        <motion.svg
          key={sp.id}
          viewBox="0 0 24 24"
          animate={{ opacity: [0.16, 0.92, 0.16], scale: [0.72, 1.2, 0.72] }}
          transition={{
            duration: sp.duration,
            delay: sp.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            left: sp.left,
            top: sp.top,
            width: sp.size,
            height: sp.size,
          }}
          className="absolute will-change-transform"
        >
          <path
            d="M12 1 L14.3 9.7 L23 12 L14.3 14.3 L12 23 L9.7 14.3 L1 12 L9.7 9.7 Z"
            fill="#fffef6"
            stroke="#e4cfa6"
            strokeWidth="0.6"
          />
        </motion.svg>
      ))}

      {/* 3 Garis Hembusan Angin Tipis Melintas Pelan di Langit */}
      {windStreaks.map((w) => (
        <GentleWindStreak
          key={w.id}
          top={w.top}
          width={w.width}
          duration={w.duration}
          delay={w.delay}
          opacity={w.opacity}
        />
      ))}

      {/* 12 Partikel Bulu Cahaya Putih-Emas Melayang Turun Berayun Pelan */}
      {feathers.map((f) => (
        <motion.svg
          key={f.id}
          viewBox="0 0 28 16"
          initial={{ y: '-8vh', x: 0, rotate: -14, opacity: 0 }}
          animate={{
            y: ['-8vh', '92vh'],
            x: [0, f.swayX, -f.swayX * 0.65, f.swayX * 0.8, 0],
            rotate: [-16, 18, -12, 14, -16],
            opacity: [0, 0.85, 0.92, 0.72, 0],
          }}
          transition={{
            duration: f.duration,
            delay: f.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            left: f.left,
            width: 22 * f.scale,
            height: 13 * f.scale,
          }}
          className="absolute top-0 will-change-transform"
        >
          <path
            d="M2 11 Q12 1 26 5 Q16 14 2 11 Z"
            fill="#fffdf4"
            stroke="#e2cca3"
            strokeWidth="0.9"
          />
          <path
            d="M3 10.5 Q14 7.5 24 5.5"
            fill="none"
            stroke="#ebd7b2"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </div>
  );
};
