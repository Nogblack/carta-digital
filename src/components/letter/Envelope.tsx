import { useState } from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import type { LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface EnvelopeProps {
  recipient: string;
  senderName?: string;
  theme: LetterTheme;
  onStartOpen?: () => void;
  onOpened: () => void;
}

export function Envelope({
  recipient,
  senderName,
  theme,
  onStartOpen,
  onOpened,
}: EnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);
  const palette = LETTER_THEMES[theme];

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    onStartOpen?.();
    window.setTimeout(() => {
      onOpened();
    }, 1250);
  };

  return (
    <div
      className={`min-h-screen ${palette.textureClass} flex flex-col items-center justify-center px-5 py-10 overflow-hidden ${palette.pageBg}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm flex flex-col items-center text-center"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className={`text-[11px] uppercase tracking-[0.28em] mb-2 ${palette.kickerText}`}
        >
          Tienes una carta
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.55 }}
          className={`font-serif text-3xl sm:text-4xl font-semibold mb-10 ${palette.accentText}`}
        >
          Para {recipient}
        </motion.h1>

        {/* Breathing Wrapper */}
        <motion.div
          animate={
            isOpening
              ? { y: 0 }
              : { y: [0, -6, 0] }
          }
          transition={
            isOpening
              ? { duration: 0.25 }
              : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative w-full max-w-[330px]"
        >
          {/* Interactive Envelope */}
          <motion.button
            type="button"
            onClick={handleOpen}
            disabled={isOpening}
            whileTap={!isOpening ? { scale: 0.98 } : undefined}
            aria-label={`Abrir carta para ${recipient}`}
            className="group relative w-full aspect-[4/3] focus:outline-none cursor-pointer"
            style={{ perspective: '1200px' }}
          >
            {/* Envelope Base */}
            <div
              className={`relative w-full h-full rounded-2xl border shadow-envelope overflow-visible transition-shadow duration-500 ${palette.envelopeBody}`}
            >
              {/* Subtle inner recess shadow */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  boxShadow: 'inset 0 12px 24px -12px rgba(38, 31, 27, 0.14)',
                }}
              />

              {/* Inner Letter Sheet Peeking Out */}
              <motion.div
                initial={{ y: 0, scale: 0.98, opacity: 0.96 }}
                animate={
                  isOpening
                    ? { y: -96, scale: 1.02, opacity: 1 }
                    : { y: 0, scale: 0.98, opacity: 0.96 }
                }
                transition={{
                  delay: 0.42,
                  duration: 0.72,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`absolute inset-x-4 top-3 bottom-4 rounded-xl border shadow-paper flex flex-col items-center justify-center px-5 z-10 ${palette.innerSheetBg}`}
              >
                <span className={`text-[9px] uppercase tracking-[0.24em] mb-1.5 ${palette.kickerText}`}>
                  Con cariño
                </span>
                <div className="w-8 h-px bg-gold-300/60 mb-2" />
                <p className={`font-serif text-xl font-semibold ${palette.accentText}`}>
                  {recipient}
                </p>
                {senderName && (
                  <p className={`text-[11px] mt-1 ${palette.mutedText}`}>De {senderName}</p>
                )}
              </motion.div>

              {/* Left & Right Envelope Folds (depth) */}
              <div
                className={`absolute inset-0 rounded-2xl pointer-events-none z-20 opacity-70 ${palette.envelopeFlap}`}
                style={{
                  clipPath: 'polygon(0 0, 0 100%, 50% 58%)',
                }}
              />
              <div
                className={`absolute inset-0 rounded-2xl pointer-events-none z-20 opacity-70 ${palette.envelopeFlap}`}
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 50% 58%)',
                }}
              />

              {/* Bottom Pocket (Front Layer) */}
              <div
                className={`absolute inset-0 rounded-2xl border overflow-hidden z-20 pointer-events-none ${palette.envelopePocket} ${palette.cardBorder}`}
                style={{
                  clipPath: 'polygon(0 30%, 50% 64%, 100% 30%, 100% 100%, 0 100%)',
                  boxShadow: '0 -4px 16px rgba(38, 31, 27, 0.06)',
                }}
              />

              {/* Top Flap with Natural 3D Curve */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={isOpening ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{
                  delay: 0.12,
                  duration: 0.68,
                  ease: [0.34, 1.15, 0.64, 1],
                }}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                  zIndex: isOpening ? 5 : 30,
                }}
                className="absolute inset-x-0 top-0 h-[60%] pointer-events-none"
              >
                <div
                  className={`w-full h-full rounded-t-2xl border-t border-x ${palette.envelopeFlap} ${palette.cardBorder}`}
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    filter: 'drop-shadow(0 4px 8px rgba(38, 31, 27, 0.08))',
                  }}
                />
              </motion.div>

              {/* Detailed Wax Seal */}
              <div className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none">
                <motion.div
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={
                    isOpening
                      ? { scale: [1, 1.12, 0.65], opacity: [1, 1, 0], y: -8 }
                      : { scale: 1, opacity: 1, y: 0 }
                  }
                  transition={
                    isOpening
                      ? { duration: 0.32, ease: 'easeOut' }
                      : { delay: 0.3, duration: 0.45, ease: [0.34, 1.4, 0.64, 1] }
                  }
                >
                  <div
                    className={`relative h-16 w-16 rounded-full flex items-center justify-center shadow-lg ring-4 transition-transform duration-300 group-hover:scale-105 ${palette.sealBg} ${palette.sealRing}`}
                    style={{
                      boxShadow:
                        '0 8px 20px -4px rgba(78, 25, 41, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.25), inset 0 -3px 6px rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    {/* Inner embossed ring */}
                    <div className="absolute inset-1.5 rounded-full border border-white/25 pointer-events-none" />
                    <Heart className="h-5 w-5 fill-current drop-shadow-sm" />
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.button>

          {/* Soft Ground Shadow reacting to breathing */}
          <motion.div
            animate={
              isOpening
                ? { scale: 0.9, opacity: 0.15 }
                : { scale: [1, 0.92, 1], opacity: [0.22, 0.14, 0.22] }
            }
            transition={
              isOpening
                ? { duration: 0.3 }
                : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="mx-auto mt-5 h-3 w-3/4 rounded-full bg-burgundy-700/20 blur-md pointer-events-none"
          />
        </motion.div>

        <motion.p
          animate={
            isOpening
              ? { opacity: 0.85 }
              : { opacity: [0.55, 1, 0.55] }
          }
          transition={
            isOpening
              ? { duration: 0.2 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className={`mt-6 text-xs sm:text-sm ${palette.mutedText}`}
        >
          {isOpening ? 'Abriendo tu carta...' : 'Toca el sello para abrir tu carta'}
        </motion.p>
      </motion.div>
    </div>
  );
}
