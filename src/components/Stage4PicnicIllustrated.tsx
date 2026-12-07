import React, { useEffect, useMemo } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Garis hembusan angin sore tipis & lembut bergaya anime Ghibli / komik online
 * yang meluncur pelan melewati langit dan perbukitan lalu memudar halus.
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
      y: [0, -8, 4, -5, 0],
      opacity: [0, opacity, opacity * 0.9, 0],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
    style={{ top, width, height: width * 0.17 }}
    className="absolute left-0 pointer-events-none"
  >
    {/* Garis arus angin utama melengkung lembut */}
    <path
      d="M8 28 Q72 16 142 24 T244 16 Q254 13 246 8 Q236 5 230 12"
      stroke="rgba(255, 251, 238, 0.72)"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Garis arus angin sekunder yang lebih tipis */}
    <path
      d="M36 35 Q102 27 168 33 T232 28"
      stroke="rgba(255, 246, 224, 0.45)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </motion.svg>
);

/**
 * Opsi 2 (Clean Illustrated Ghibli Edition):
 * Latar Piknik Senja Bergaya Ilustrasi Ghibli / Buku Sketsa dengan efek angin sore & kunang-kunang 60fps:
 * - Ilustrasi bersih tanpa overlay bunga/burung tambahan
 * - Riak angin mikro lembut pada area padang rumput di dalam ilustrasi
 * - Hembusan garis angin sore tipis meluncur pelan melewati perbukitan & langit
 * - Kunang-kunang cahaya emas, benih dandelion, bintang berkedip, kelip lentera, & parallax 2.5D
 */
export const Stage4PicnicIllustrated: React.FC = () => {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 45, damping: 18, mass: 0.6 });
  const springY = useSpring(rawY, { stiffness: 45, damping: 18, mass: 0.6 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawX.set(-nx * 14);
      rawY.set(-ny * 7);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [rawX, rawY]);

  // 18 bintang kecil berkedip redup di langit lavender atas
  const stars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19.3) % 88)}%`,
        top: `${4 + ((i * 7.7) % 21)}%`,
        size: 2 + (i % 3),
        duration: 2.6 + (i % 4) * 0.7,
        delay: (i % 6) * 0.45,
      })),
    []
  );

  // 5 hembusan angin sore tipis meluncur pelan di langit & lereng bukit
  const windStreaks = useMemo(
    () => [
      { id: 0, top: '26%', width: 220, duration: 14, delay: 0.5, opacity: 0.45 },
      { id: 1, top: '42%', width: 260, duration: 16, delay: 4.2, opacity: 0.42 },
      { id: 2, top: '53%', width: 240, duration: 13.5, delay: 8.0, opacity: 0.38 },
      { id: 3, top: '34%', width: 190, duration: 15, delay: 11.2, opacity: 0.36 },
      { id: 4, top: '61%', width: 210, duration: 14.5, delay: 6.4, opacity: 0.34 },
    ],
    []
  );

  // 24 kunang-kunang & serbuk cahaya emas lembut melayang di atas padang rumput
  const fireflies = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${4 + ((i * 13.7) % 92)}%`,
        top: `${39 + ((i * 11.3) % 33)}%`,
        size: 3.5 + (i % 4) * 1.6,
        driftX: (i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 7),
        driftY: -(10 + (i % 4) * 6),
        duration: 4.5 + (i % 5) * 1.1,
        delay: (i % 7) * 0.55,
      })),
    []
  );

  // 6 benih dandelion lembut melayang pelan dari kiri ke kanan terbawa angin
  const dandelionSeeds = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        id: i,
        top: `${34 + i * 6.5}%`,
        duration: 18 + i * 3.2,
        delay: i * 2.8,
        size: 4 + (i % 2) * 2,
      })),
    []
  );

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#d8b7b8]"
      aria-hidden="true"
    >
      {/* Lapisan Ilustrasi Piknik Senja dengan Parallax 2.5D Halus */}
      <motion.div
        style={{ x: springX, y: springY }}
        className="absolute -inset-4 will-change-transform"
      >
        {/* 1. Gambar Ilustrasi Utama (Bersih & Tajam) */}
        <img
          src="/assets/stage4-picnic-bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
          draggable={false}
        />

        {/* 2. Riak Angin Mikro Halus pada Area Padang Rumput di Dalam Ilustrasi */}
        <motion.div
          animate={{
            skewX: [-0.85, 0.95, -0.55, 0.75, -0.85],
            x: [-2.5, 3, -1.5, 2, -2.5],
          }}
          transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            transformOrigin: '50% 72%',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 47%, rgba(0,0,0,0.82) 56%, rgba(0,0,0,0.92) 66%, transparent 72%)',
            maskImage:
              'linear-gradient(to bottom, transparent 47%, rgba(0,0,0,0.82) 56%, rgba(0,0,0,0.92) 66%, transparent 72%)',
          }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/assets/stage4-picnic-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
            draggable={false}
          />
        </motion.div>

        {/* Pendar Cahaya Matahari Senja Berdenyut Halus di Balik Lembah */}
        <motion.div
          animate={{ opacity: [0.24, 0.42, 0.24], scale: [0.97, 1.05, 0.97] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'radial-gradient(circle, rgba(255,244,198,0.85) 0%, rgba(255,214,148,0.36) 42%, rgba(255,214,148,0) 74%)',
          }}
          className="absolute left-[34%] top-[16%] w-[26vw] h-[26vw] min-w-[220px] min-h-[220px] rounded-full mix-blend-screen"
        />

        {/* Kelip Cahaya Lilin Hangat di Dalam Lentera Kaca Kanan Bawah */}
        <motion.div
          animate={{
            opacity: [0.48, 0.72, 0.54, 0.76, 0.48],
            scale: [0.96, 1.06, 0.98, 1.04, 0.96],
          }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'radial-gradient(circle, rgba(255,246,196,0.92) 0%, rgba(255,214,132,0.45) 45%, rgba(255,198,110,0) 75%)',
          }}
          className="absolute right-[19.5%] bottom-[17%] w-[11vw] h-[11vw] min-w-[96px] min-h-[96px] rounded-full mix-blend-screen"
        />

        {/* Bintang-Bintang Kecil Berkedip di Langit Atas */}
        {stars.map((st) => (
          <motion.span
            key={st.id}
            animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.25, 0.8] }}
            transition={{
              duration: st.duration,
              delay: st.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              left: st.left,
              top: st.top,
              width: st.size,
              height: st.size,
            }}
            className="absolute rounded-full bg-[#fffbe8] shadow-[0_0_6px_rgba(255,250,218,0.85)]"
          />
        ))}

        {/* 3. Hembusan Angin Sore Tipis Meluncur Pelan Melewati Langit & Bukit */}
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

        {/* 4. Kunang-Kunang & Partikel Cahaya Emas di Atas Padang Rumput */}
        {fireflies.map((ff) => (
          <motion.span
            key={ff.id}
            animate={{
              x: [0, ff.driftX, 0],
              y: [0, ff.driftY, 0],
              opacity: [0.18, 0.9, 0.25, 0.82, 0.18],
              scale: [0.8, 1.25, 0.9, 1.15, 0.8],
            }}
            transition={{
              duration: ff.duration,
              delay: ff.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              left: ff.left,
              top: ff.top,
              width: ff.size,
              height: ff.size,
            }}
            className="absolute rounded-full bg-[#fff3b5] shadow-[0_0_10px_2px_rgba(255,232,145,0.75)]"
          />
        ))}

        {/* Benih Dandelion Halus Terbawa Angin Sore */}
        {dandelionSeeds.map((seed) => (
          <motion.span
            key={seed.id}
            initial={{ x: '-5vw', y: 0, opacity: 0 }}
            animate={{
              x: ['0vw', '108vw'],
              y: [0, -18, 10, -14, 0],
              opacity: [0, 0.78, 0.85, 0.65, 0],
            }}
            transition={{
              duration: seed.duration,
              delay: seed.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              left: '-4vw',
              top: seed.top,
              width: seed.size,
              height: seed.size,
            }}
            className="absolute rounded-full bg-[#fffdf2]/90 shadow-[0_0_8px_rgba(255,250,232,0.8)]"
          />
        ))}
      </motion.div>
    </div>
  );
};
