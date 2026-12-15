import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { APP_CONFIG } from '../config/content';

function detectMobileOrSmallScreen(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isPhoneUA = /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isNarrowScreen = window.innerWidth < 900;
  return isPhoneUA || isNarrowScreen;
}

/**
 * Ilustrasi sketsa tinta tangan: kucing hitam kecil mengintip dari balik laptop.
 */
const CatPeekingLaptopDoodle: React.FC = () => (
  <svg
    viewBox="0 0 180 118"
    className="w-40 h-28 mx-auto overflow-visible"
    aria-hidden="true"
  >
    {/* Bayangan pensil tipis di bawah laptop */}
    <ellipse cx="90" cy="108" rx="68" ry="6" fill="#d9c6b4" opacity="0.55" />

    {/* Telinga & kepala kucing hitam mengintip di atas layar */}
    <path
      d="M71 42 L67 22 L82 32 Q90 29 98 32 L113 22 L109 42 Z"
      fill="#1e1d24"
      stroke="#111015"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Mata kuning bulat */}
    <circle cx="82" cy="36" r="3.4" fill="#f7d768" />
    <circle cx="98" cy="36" r="3.4" fill="#f7d768" />
    <circle cx="82.6" cy="36" r="1.5" fill="#18161c" />
    <circle cx="98.6" cy="36" r="1.5" fill="#18161c" />
    {/* Hidung mungil */}
    <path d="M88.5 40 L91.5 40 L90 41.8 Z" fill="#e5989b" />

    {/* Cakar kecil bertumpu di tepi atas layar */}
    <ellipse
      cx="73"
      cy="44"
      rx="5.5"
      ry="3.6"
      fill="#1e1d24"
      stroke="#111015"
      strokeWidth="2"
    />
    <ellipse
      cx="107"
      cy="44"
      rx="5.5"
      ry="3.6"
      fill="#1e1d24"
      stroke="#111015"
      strokeWidth="2"
    />

    {/* Layar laptop sketsa */}
    <rect
      x="38"
      y="43"
      width="104"
      height="54"
      rx="6"
      fill="#fffaf2"
      stroke="#3b2f2f"
      strokeWidth="2.6"
    />
    <rect
      x="45"
      y="50"
      width="90"
      height="40"
      rx="3"
      fill="#f5ebe0"
      stroke="#3b2f2f"
      strokeWidth="1.6"
      strokeDasharray="3 2"
    />

    {/* Hati kecil digambar tangan di tengah layar */}
    <path
      d="M90 80 C82 73 77 68 77 63.5 C77 59.8 80 57.5 83.4 57.5 C86.2 57.5 88.6 59.1 90 61.5 C91.4 59.1 93.8 57.5 96.6 57.5 C100 57.5 103 59.8 103 63.5 C103 68 98 73 90 80 Z"
      fill="#e88a96"
      stroke="#3b2f2f"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Alas keyboard laptop */}
    <path
      d="M24 97 L156 97 L148 106 L32 106 Z"
      fill="#efe3d4"
      stroke="#3b2f2f"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <line
      x1="78"
      y1="101.5"
      x2="102"
      y2="101.5"
      stroke="#3b2f2f"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Gerbang khusus Desktop/Laptop:
 * Menampilkan catatan kertas sketsa tulisan tangan jika dibuka lewat HP / layar sempit (< 900px).
 */
export const DesktopOnlyGate: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isMobileView, setIsMobileView] = useState<boolean>(() =>
    detectMobileOrSmallScreen()
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(detectMobileOrSmallScreen());
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  if (!isMobileView) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full sketchbook-paper flex items-center justify-center px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-sm lined-letter-paper sketch-box px-6 pt-7 pb-8"
      >
        {/* Potongan selotip kertas di atas catatan */}
        <div
          aria-hidden="true"
          className="w-20 h-5 bg-[#f2d6b3]/80 border border-[#b08d6c]/45 -rotate-2 mx-auto -mt-10 mb-5 rounded-[2px]"
        />

        {/* Sketsa kucing hitam mengintip di balik laptop */}
        <div className="mb-4">
          <CatPeekingLaptopDoodle />
        </div>

        {/* Sapaan tulisan tangan */}
        <h1 className="font-caveat text-3xl font-bold text-[#9c3e3e] mb-3">
          Halo {APP_CONFIG.recipientName},
        </h1>

        {/* Pesan natural, hangat, dan tidak kaku */}
        <div className="space-y-3 text-[16px] leading-[30px] text-[#3b2f2f]">
          <p>
            Maaf ya, halaman ini cuma bisa dibuka lewat{' '}
            <strong className="font-semibold text-[#8c3232]">
              browser desktop di komputer atau laptop
            </strong>
            .
          </p>

          <p>
            Soalnya kalau dibuka di HP, gambarnya kepotong semua dan kucingnya
            jadi kesempitan buat lari. Buka di laptop dulu ya, terus nyalain
            suaranya atau pakai earphone biar lebih kerasa.
          </p>

          <p>Pelan-pelan aja bukanya,ga harus buru-buru kok. aku tunggu di sana.</p>
        </div>

        <p className="mt-5 font-caveat text-2xl text-right text-[#7a4b43] font-semibold">
          ditunggu di layar yang lebih lebar 🐾
        </p>
      </motion.div>
    </div>
  );
};
