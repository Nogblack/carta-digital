import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MailOpen, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { DatesSection } from '@/components/letter/DatesSection';
import { DreamsSection } from '@/components/letter/DreamsSection';
import { MusicPlayer } from '@/components/letter/MusicPlayer';
import { OrnamentDivider } from '@/components/letter/OrnamentDivider';
import { PhotoGallery } from '@/components/letter/PhotoGallery';
import { PlacesSection } from '@/components/letter/PlacesSection';
import type { LetterRecord } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface LetterContentViewProps {
  letter: LetterRecord;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  onReplayEnvelope: () => void;
}

const letterContainerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const letterItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

function RevealBlock({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function LetterContentView({
  letter,
  isAudioPlaying = false,
  onToggleAudio,
  onReplayEnvelope,
}: LetterContentViewProps) {
  const { recipient, content, theme } = letter;
  const palette = LETTER_THEMES[theme];

  return (
    <div className={`min-h-screen ${palette.textureClass} px-4 sm:px-6 py-10 sm:py-14 ${palette.pageBg}`}>
      <div className="mx-auto max-w-2xl space-y-12">
        {/* Top bar with replay envelope button */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex items-center justify-between"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] uppercase tracking-[0.2em] ${palette.badgeBg}`}
          >
            <Heart className="h-3 w-3 fill-current" />
            Para {recipient}
          </span>

          <button
            type="button"
            onClick={onReplayEnvelope}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-sm transition-colors ${palette.outlineButtonBg}`}
          >
            <MailOpen className="h-3.5 w-3.5" />
            Ver sobre
          </button>
        </motion.div>

        {/* 1. Main Letter with Staggered Reveal */}
        <motion.article
          variants={letterContainerVariants}
          initial="hidden"
          animate="visible"
          className={`relative rounded-3xl border p-7 sm:p-11 shadow-paper space-y-6 ${palette.cardBg} ${palette.cardBorder}`}
        >
          {/* Subtle inner stationary border */}
          <div className={`pointer-events-none absolute inset-2.5 rounded-[20px] border ${palette.innerFrame}`} />

          <motion.header variants={letterItemVariants} className="relative text-center space-y-2">
            <h1 className={`font-serif text-3xl sm:text-4xl font-semibold leading-tight ${palette.accentText}`}>
              {content.title || 'Una carta para ti'}
            </h1>
            {content.senderName && (
              <p className={`text-xs sm:text-sm ${palette.mutedText}`}>
                De {content.senderName}
              </p>
            )}
          </motion.header>

          <motion.div variants={letterItemVariants}>
            <OrnamentDivider theme={theme} withHeart />
          </motion.div>

          <motion.div
            variants={letterItemVariants}
            className={`relative font-serif text-lg sm:text-[21px] leading-[1.75] whitespace-pre-line ${palette.bodyText}`}
          >
            {content.message}
          </motion.div>

          {(content.signature || content.senderName) && (
            <motion.p
              variants={letterItemVariants}
              className={`relative font-serif italic text-xl sm:text-2xl text-right pt-3 ${palette.accentText}`}
            >
              — {content.signature || content.senderName}
            </motion.p>
          )}
        </motion.article>

        {/* 2. Photos */}
        {content.photos.length > 0 && (
          <RevealBlock>
            <OrnamentDivider theme={theme} />
            <div className="pt-8">
              <PhotoGallery photos={content.photos} theme={theme} />
            </div>
          </RevealBlock>
        )}

        {/* 3. Special Places */}
        {content.places.length > 0 && (
          <RevealBlock>
            <OrnamentDivider theme={theme} />
            <div className="pt-8">
              <PlacesSection places={content.places} theme={theme} />
            </div>
          </RevealBlock>
        )}

        {/* 4. Important Dates */}
        {content.importantDates.length > 0 && (
          <RevealBlock>
            <OrnamentDivider theme={theme} />
            <div className="pt-8">
              <DatesSection dates={content.importantDates} theme={theme} />
            </div>
          </RevealBlock>
        )}

        {/* 5. Dreams & Wishes */}
        {content.dreams.length > 0 && (
          <RevealBlock>
            <OrnamentDivider theme={theme} />
            <div className="pt-8">
              <DreamsSection dreams={content.dreams} theme={theme} />
            </div>
          </RevealBlock>
        )}

        {/* 6. Music */}
        {content.music && (
          <RevealBlock>
            <OrnamentDivider theme={theme} withHeart />
            <div className="pt-8">
              <MusicPlayer
                music={content.music}
                theme={theme}
                isAudioPlaying={isAudioPlaying}
                onToggleAudio={onToggleAudio}
              />
            </div>
          </RevealBlock>
        )}

        {/* Floating Background Audio Toggle */}
        {content.music?.type === 'audio' && onToggleAudio && (
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={isAudioPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo'}
            className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-paper backdrop-blur-md transition-all ${palette.outlineButtonBg}`}
          >
            {isAudioPlaying ? (
              <>
                <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                <span className="hidden sm:inline">Música</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">En pausa</span>
              </>
            )}
          </button>
        )}

        {/* Subtle Footer */}
        <footer className="pt-6 pb-8 text-center space-y-3 border-t border-current/10">
          <button
            type="button"
            onClick={onReplayEnvelope}
            className={`inline-flex items-center gap-1.5 text-xs transition-colors hover:opacity-80 ${palette.mutedText}`}
          >
            <MailOpen className="h-3.5 w-3.5" />
            Volver a ver la animación del sobre
          </button>
          <p className={`text-[11px] ${palette.mutedText}`}>
            Hecho con{' '}
            <Link to="/" className="underline hover:opacity-80">
              Carta Digital
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
