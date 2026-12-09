import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface TierCloud {
  id: number;
  side: 'left' | 'right';
  top: string;
  width: string;
  height: string;
  closedX: string;
  delay: number;
  duration: number;
  zIndex: number;
}

/**
 * Animasi Transisi 4 Tingkat Lidah Awan Cat Air Kiri & Kanan (sesuai sketsa bertingkat):
 * - 4 tingkat awan cat air terpisah di sisi kiri & 4 tingkat di sisi kanan (semuanya tegak alami — puncak putih di atas,
 *   bayangan biru cat air di bawah, tidak dibalik terbalik).
 * - Pangkal luar tiap awan selalu menempel di luar tepi layar sehingga 0% garis potong kotak terlihat.
 * - Saat menutup, 4 tingkat awan kiri & kanan meluncur masuk saling mengunci dengan kecepatan bertingkat (bawah lebih panjang),
 *   lalu membuka kembali secara halus memperlihatkan pelataran kastil Stage 2.
 */
export const CloudPartingOverlay: React.FC = () => {
  const tiers = useMemo<TierCloud[]>(
    () => [
      // === 4 TINGKAT AWAN KIRI (Atas -> Bawah, makin ke bawah makin lebar menyapu) ===
      { id: 0, side: 'left', top: '-12%', width: '74vw', height: '48vh', closedX: '0%', delay: 0.06, duration: 1.78, zIndex: 14 },
      { id: 1, side: 'left', top: '12%', width: '78vw', height: '50vh', closedX: '2%', delay: 0.04, duration: 1.80, zIndex: 18 },
      { id: 2, side: 'left', top: '36%', width: '82vw', height: '52vh', closedX: '4%', delay: 0.02, duration: 1.82, zIndex: 22 },
      { id: 3, side: 'left', top: '56%', width: '88vw', height: '54vh', closedX: '6%', delay: 0.0, duration: 1.84, zIndex: 26 },

      // === 4 TINGKAT AWAN KANAN (Atas -> Bawah, saling mengunci organik dengan sisi kiri) ===
      { id: 4, side: 'right', top: '-10%', width: '76vw', height: '48vh', closedX: '0%', delay: 0.05, duration: 1.79, zIndex: 15 },
      { id: 5, side: 'right', top: '14%', width: '80vw', height: '50vh', closedX: '-2%', delay: 0.03, duration: 1.81, zIndex: 19 },
      { id: 6, side: 'right', top: '38%', width: '84vw', height: '52vh', closedX: '-4%', delay: 0.01, duration: 1.83, zIndex: 23 },
      { id: 7, side: 'right', top: '58%', width: '88vw', height: '54vh', closedX: '-6%', delay: 0.0, duration: 1.85, zIndex: 27 },
    ],
    []
  );

  // 12 kilau bintang kecil yang menyebar lembut saat awan membuka di Stage 2
  const sparkles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${36 + (i % 6) * 5.5}%`,
        top: `${18 + (i % 4) * 18}%`,
        dx: (i % 2 === 0 ? -1 : 1) * (64 + (i % 3) * 32),
        dy: ((i % 3) - 1) * 24,
        size: 10 + (i % 3) * 4,
        delay: 0.94 + (i % 4) * 0.06,
      })),
    []
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Kabut penyatu lembut tepat di momen pertemuan puncak awan (0.40-0.55) agar 0% celah saat ganti stage */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.96, 0.96, 0, 0] }}
        transition={{
          duration: 1.84,
          times: [0, 0.34, 0.44, 0.54, 0.68, 1],
          ease: 'easeInOut',
        }}
        style={{
          background:
            'radial-gradient(ellipse 92% 88% at 50% 50%, #ffffff 0%, #f4f9fe 65%, rgba(232,243,253,0.92) 100%)',
          filter: 'blur(20px)',
        }}
        className="absolute -inset-10 z-10 will-change-transform"
      />

      {/* 4 Tingkat Lidah Awan Kiri & 4 Tingkat Lidah Awan Kanan */}
      {tiers.map((tier) => {
        const isLeft = tier.side === 'left';
        const openX = isLeft ? '-100%' : '100%';

        return (
          <motion.div
            key={tier.id}
            initial={{ x: openX }}
            animate={{ x: [openX, tier.closedX, tier.closedX, openX] }}
            transition={{
              duration: tier.duration,
              delay: tier.delay,
              times: [0, 0.43, 0.54, 1],
              ease: [0.37, 0, 0.63, 1],
            }}
            style={{
              top: tier.top,
              width: tier.width,
              height: tier.height,
              left: isLeft ? '-6vw' : undefined,
              right: isLeft ? undefined : '-6vw',
              zIndex: tier.zIndex,
            }}
            className="absolute will-change-transform"
          >
            {/* Penyambung halus di pangkal luar layar agar tepi kiri/kanan 100% padat */}
            <div
              style={{
                background: isLeft
                  ? 'linear-gradient(90deg, #ffffff 0%, #f8fbff 24%, rgba(248,251,255,0) 54%)'
                  : 'linear-gradient(270deg, #ffffff 0%, #f8fbff 24%, rgba(248,251,255,0) 54%)',
              }}
              className="absolute inset-y-[12%] inset-x-0"
            />
            <img
              src={
                isLeft
                  ? '/assets/transition-cloud-left.png?v=2'
                  : '/assets/transition-cloud-right.png?v=2'
              }
              alt=""
              draggable={false}
              className={`relative w-full h-full object-fill ${
                isLeft ? 'object-left' : 'object-right'
              }`}
            />
          </motion.div>
        );
      })}

      {/* Kilau Cahaya Emas Halus saat Awan Membuka di Stage 2 */}
      {sparkles.map((sp) => (
        <motion.svg
          key={sp.id}
          viewBox="0 0 24 24"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
          animate={{
            x: sp.dx,
            y: sp.dy,
            scale: [0.3, 1.2, 0.4],
            opacity: [0, 0.95, 0],
          }}
          transition={{
            duration: 0.75,
            delay: sp.delay,
            ease: 'easeOut',
          }}
          style={{
            left: sp.left,
            top: sp.top,
            width: sp.size,
            height: sp.size,
            zIndex: 40,
          }}
          className="absolute will-change-transform"
        >
          <path
            d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
            fill="#fff5c4"
            stroke="#e8c468"
            strokeWidth="0.7"
          />
        </motion.svg>
      ))}
    </div>
  );
};
