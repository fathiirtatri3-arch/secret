import React from 'react';
import { motion } from 'framer-motion';

/**
 * Ornamen coretan tangan tipis di latar belakang kertas sketsa.
 * Tidak mengganggu konten utama (pointer-events-none & opacity lembut).
 */
export const SketchDoodles: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Bintang coretan kiri atas */}
      <motion.svg
        viewBox="0 0 60 60"
        className="w-12 h-12 sm:w-16 sm:h-16 absolute top-14 left-4 sm:left-10 text-[#d99b9b]/45"
        animate={{ rotate: [0, 8, -5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M30,8 L34,24 L50,28 L34,32 L30,48 L26,32 L10,28 L26,24 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Hati coretan kanan atas */}
      <motion.svg
        viewBox="0 0 60 60"
        className="w-10 h-10 sm:w-14 sm:h-14 absolute top-20 right-5 sm:right-12 text-[#d96b6b]/35"
        animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M30,46 C20,38 11,30 12,21 C13,14 21,12 27,18 L30,22 L33,18 C39,12 47,14 48,21 C49,30 40,38 30,46 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Garis gelombang kecil kiri bawah */}
      <svg
        viewBox="0 0 120 40"
        className="w-24 sm:w-32 absolute bottom-8 left-4 sm:left-10 text-[#9c8273]/30"
      >
        <path
          d="M6,22 Q18,8 30,22 T54,22 T78,22 T102,22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>

      {/* Tapak kucing mungil kanan bawah */}
      <svg
        viewBox="0 0 64 64"
        className="w-11 h-11 sm:w-14 sm:h-14 absolute bottom-10 right-6 sm:right-14 text-[#9c8273]/25 rotate-12"
      >
        <circle cx="20" cy="22" r="5" fill="currentColor" />
        <circle cx="32" cy="17" r="5" fill="currentColor" />
        <circle cx="44" cy="22" r="5" fill="currentColor" />
        <path
          d="M21,38 C21,31 43,31 43,38 C43,45 36,48 32,48 C28,48 21,45 21,38 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};
