import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Animasi Transisi Lukisan Awan Cat Air Bersih (Zero Rectangular Cut Edges):
 * - Sayap awan kiri & kanan menempel penuh dari tepi luar layar (-6vw s/d +106vw dan -8vh s/d +108vh)
 *   sehingga TIDAK ADA satu pun garis potong kotak yang terlihat di layar.
 * - Satu-satunya tepi yang tampak adalah lekukan & sapuan kuas awan cat air alami dari lukisan asli.
 * - Menutup penuh 100% pandangan dengan tempo normal (0.00s - 0.78s), berganti ke Stage 2 di balik awan (0.82s),
 *   lalu membuka kembali dengan halus ke kiri & kanan (0.96s - 1.82s).
 */
export const CloudPartingOverlay: React.FC = () => {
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
      {/* Kabut penyatu lembut tepat di puncak pertemuan awan (0.40-0.55) agar 0% celah saat ganti Stage 1 -> Stage 2 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.96, 0.96, 0, 0] }}
        transition={{
          duration: 1.82,
          times: [0, 0.34, 0.44, 0.54, 0.68, 1],
          ease: 'easeInOut',
        }}
        style={{
          background:
            'radial-gradient(ellipse 90% 85% at 50% 50%, #ffffff 0%, #f4f9fe 65%, rgba(232,243,253,0.9) 100%)',
          filter: 'blur(20px)',
        }}
        className="absolute -inset-10 z-10 will-change-transform"
      />

      {/* ================================================================== */}
      {/* SAYAP AWAN KIRI PENUH (Tepi kiri/atas/bawah selalu di luar layar)  */}
      {/* ================================================================== */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: ['-100%', '0%', '0%', '-100%'] }}
        transition={{
          duration: 1.82,
          times: [0, 0.43, 0.54, 1],
          ease: [0.37, 0, 0.63, 1],
        }}
        className="absolute -inset-y-[8vh] left-[-4vw] w-[74vw] z-20 will-change-transform"
      >
        {/* Lapisan latar putih-biru lembut di sisi luar kiri agar tepi kiri 100% padat tanpa celah */}
        <div
          style={{
            background:
              'linear-gradient(90deg, #ffffff 0%, #f9fcff 36%, rgba(249,252,255,0) 76%)',
          }}
          className="absolute inset-0"
        />

        {/* Lukisan Awan Kiri Atas (terbalik vertikal & memudar halus di tepi bawahnya) */}
        <img
          src="/assets/transition-cloud-left.png?v=2"
          alt=""
          draggable={false}
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, black 62%, transparent 98%)',
            maskImage:
              'linear-gradient(to bottom, black 0%, black 62%, transparent 98%)',
          }}
          className="absolute top-0 left-0 w-full h-[64%] object-cover object-left-top -scale-y-100"
        />

        {/* Lukisan Awan Kiri Bawah-Tengah (memudar halus di tepi atasnya agar menyatu tanpa garis potong) */}
        <img
          src="/assets/transition-cloud-left.png?v=2"
          alt=""
          draggable={false}
          style={{
            WebkitMaskImage:
              'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
            maskImage:
              'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
          }}
          className="absolute bottom-0 left-0 w-full h-[72%] object-cover object-left-bottom"
        />
      </motion.div>

      {/* ================================================================== */}
      {/* SAYAP AWAN KANAN PENUH (Tepi kanan/atas/bawah selalu di luar layar)*/}
      {/* ================================================================== */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: ['100%', '0%', '0%', '100%'] }}
        transition={{
          duration: 1.82,
          times: [0, 0.43, 0.54, 1],
          ease: [0.37, 0, 0.63, 1],
        }}
        className="absolute -inset-y-[8vh] right-[-4vw] w-[74vw] z-20 will-change-transform"
      >
        {/* Lapisan latar putih-biru lembut di sisi luar kanan agar tepi kanan 100% padat tanpa celah */}
        <div
          style={{
            background:
              'linear-gradient(270deg, #ffffff 0%, #f9fcff 36%, rgba(249,252,255,0) 76%)',
          }}
          className="absolute inset-0"
        />

        {/* Lukisan Awan Kanan Atas (terbalik vertikal & memudar halus di tepi bawahnya) */}
        <img
          src="/assets/transition-cloud-right.png?v=2"
          alt=""
          draggable={false}
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, black 62%, transparent 98%)',
            maskImage:
              'linear-gradient(to bottom, black 0%, black 62%, transparent 98%)',
          }}
          className="absolute top-0 right-0 w-full h-[64%] object-cover object-right-top -scale-y-100"
        />

        {/* Lukisan Awan Kanan Bawah-Tengah (memudar halus di tepi atasnya agar menyatu tanpa garis potong) */}
        <img
          src="/assets/transition-cloud-right.png?v=2"
          alt=""
          draggable={false}
          style={{
            WebkitMaskImage:
              'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
            maskImage:
              'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
          }}
          className="absolute bottom-0 right-0 w-full h-[72%] object-cover object-right-bottom"
        />
      </motion.div>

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
