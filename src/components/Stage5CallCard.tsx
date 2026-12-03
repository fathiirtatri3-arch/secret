import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhoneOff, MessageCircle } from 'lucide-react';
import { APP_CONFIG, getWhatsAppUrl } from '../config/content';
import { KucingPunk } from './KucingPunk';
import { playPop } from '../utils/soundEffects';

type ForgiveChoice = 'forgive' | 'reject' | null;

export const Stage5CallCard: React.FC = () => {
  const [choice, setChoice] = useState<ForgiveChoice>(null);

  const handleSelectChoice = (selected: 'forgive' | 'reject') => {
    playPop();
    setChoice(selected);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 pt-24 pb-16 gap-6"
    >
      {/* Card Profil Panggilan Berakhir: Incoming-Call Shake singkat lalu Scale-Focus dramatis */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0, filter: 'blur(6px)' }}
        animate={{
          x: [0, -10, 10, -8, 8, -4, 4, 0],
          scale: [0.82, 0.94, 1.05, 1],
          opacity: [0, 1, 1, 1],
          filter: ['blur(6px)', 'blur(2px)', 'blur(0px)', 'blur(0px)'],
        }}
        transition={{
          x: { duration: 0.45, ease: 'easeInOut' },
          scale: { duration: 0.85, times: [0, 0.45, 0.78, 1], ease: 'easeOut' },
          opacity: { duration: 0.35 },
          filter: { duration: 0.75, ease: 'easeOut' },
        }}
        className="w-full max-w-md bg-[#fffaf2] px-6 py-7 sm:px-8 sm:py-8 sketch-box flex flex-col items-center text-center"
      >
        {/* Avatar Profil Kosong (Siluet Default Abu-abu) */}
        <div className="relative mb-3">
          <div className="w-24 h-24 rounded-full bg-[#e4e1dc] border-[2.5px] border-[#3b2f2f] flex items-center justify-center overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 100 100"
              className="w-20 h-20 text-[#9e9a94] translate-y-2"
              aria-hidden="true"
            >
              <circle cx="50" cy="34" r="18" fill="currentColor" />
              <path
                d="M16,92 C16,66 30,56 50,56 C70,56 84,66 84,92 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          {/* Badge kecil ikon telepon berakhir */}
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#f8d7d7] border-2 border-[#3b2f2f] flex items-center justify-center">
            <PhoneOff className="w-4 h-4 text-[#b84a4a]" />
          </div>
        </div>

        {/* Username: Fat */}
        <h2 className="font-caveat text-4xl font-bold text-[#3b2f2f]">
          {APP_CONFIG.stage5.callerName}
        </h2>

        {/* Status Panggilan Berwarna Merah Lembut */}
        <p className="mt-1 text-sm sm:text-base font-medium text-[#c95b5b] bg-[#fceaea] px-3.5 py-0.5 rounded-full border border-[#e7b5b5]">
          {APP_CONFIG.stage5.callStatus}
        </p>

        {/* Garis pemisah sketsa */}
        <div className="w-full border-t-2 border-dashed border-[#d9c7b8] my-6" />

        {/* Kotak Pertanyaan Tulus dari Fat */}
        <div className="w-full">
          <p className="text-lg sm:text-xl text-[#3b2f2f] leading-snug mb-5">
            “{APP_CONFIG.stage5.question}”
          </p>

          {/* Dua Tombol Pilihan */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleSelectChoice('forgive')}
              className={`sketch-btn w-full py-3 px-4 text-base sm:text-lg font-bold cursor-pointer transition-all ${
                choice === 'forgive'
                  ? 'bg-[#d4ebd2] text-[#234d28] ring-3 ring-[#91c48f]'
                  : choice === 'reject'
                    ? 'bg-[#f4eee7] text-[#8d7d74] opacity-65'
                    : 'bg-[#f7d8d8] hover:bg-[#f2c4c4] text-[#3b2f2f]'
              }`}
            >
              {APP_CONFIG.stage5.forgiveButtonLabel}
            </button>

            <button
              type="button"
              onClick={() => handleSelectChoice('reject')}
              className={`sketch-btn w-full py-3 px-4 text-base sm:text-lg font-bold cursor-pointer transition-all ${
                choice === 'reject'
                  ? 'bg-[#f2dada] text-[#7a3333] ring-3 ring-[#d99b9b]'
                  : choice === 'forgive'
                    ? 'bg-[#f4eee7] text-[#8d7d74] opacity-65'
                    : 'bg-[#fffdf9] hover:bg-[#f6ece0] text-[#5c4b45]'
              }`}
            >
              {APP_CONFIG.stage5.rejectButtonLabel}
            </button>
          </div>
        </div>

        {/* Tombol Utama WhatsApp — muncul setelah salah satu opsi dipilih */}
        <AnimatePresence>
          {choice && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full mt-6 pt-5 border-t border-dashed border-[#d9c7b8]"
            >
              <a
                href={getWhatsAppUrl(choice)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playPop()}
                className="sketch-btn w-full py-3.5 px-5 bg-[#86c98a] hover:bg-[#72be77] text-[#1d3b20] font-bold text-lg sm:text-xl flex items-center justify-center gap-2.5 no-underline"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{APP_CONFIG.stage5.whatsappButtonLabel}</span>
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Pesan Penutup Hangat dari Kucing Punk */}
      <div className="mt-24 sm:mt-28">
        <KucingPunk
          message={
            choice
              ? APP_CONFIG.stage5.closingDialogueAfterChoice
              : APP_CONFIG.stage5.closingDialogueBeforeChoice
          }
          pose="front"
          mood="warm"
          size="sm"
        />
      </div>
    </motion.section>
  );
};
