import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { LetterPhoto, LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface PhotoGalleryProps {
  photos: LetterPhoto[];
  theme: LetterTheme;
}

function LazyPhoto({
  photo,
  index,
  theme,
  onSelect,
}: {
  photo: LetterPhoto;
  index: number;
  theme: LetterTheme;
  onSelect: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const palette = LETTER_THEMES[theme];

  return (
    <motion.figure
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.35) }}
      className={`group rounded-2xl border p-2.5 pb-3.5 shadow-paper transition-transform duration-300 sm:hover:-translate-y-1 ${palette.cardBg} ${palette.cardBorder} ${
        index % 2 === 0 ? 'sm:-rotate-[0.6deg]' : 'sm:rotate-[0.6deg]'
      } sm:hover:rotate-0`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="relative block w-full aspect-[4/3] rounded-xl bg-cream-200/30 overflow-hidden focus:outline-none"
      >
        {!loaded && (
          <div className="absolute inset-0 animate-pulse bg-cream-200/40" />
        )}
        <img
          src={photo.url}
          alt={photo.caption || `Recuerdo ${index + 1}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </button>

      {(photo.caption || photo.date) && (
        <figcaption className="pt-3 px-1.5 space-y-1">
          {photo.caption && (
            <p className={`font-serif text-base leading-snug ${palette.bodyText}`}>
              {photo.caption}
            </p>
          )}
          {photo.date && (
            <p className={`text-[11px] font-medium ${palette.kickerText}`}>{photo.date}</p>
          )}
        </figcaption>
      )}
    </motion.figure>
  );
}

export function PhotoGallery({ photos, theme }: PhotoGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const palette = LETTER_THEMES[theme];

  const hasMultiple = photos.length > 1;
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft' && hasMultiple) handlePrev();
      if (e.key === 'ArrowRight' && hasMultiple) handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, hasMultiple, handlePrev, handleNext]);

  if (photos.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="text-center space-y-1">
        <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
          Recuerdos
        </p>
        <h2 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
          Lo que más me gusta de ti
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {photos.map((photo, index) => (
          <LazyPhoto
            key={photo.id}
            photo={photo}
            index={index}
            theme={theme}
            onSelect={() => setSelectedIndex(index)}
          />
        ))}
      </div>

      <AnimatePresence>
        {selectedPhoto && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/90 backdrop-blur-md p-4"
          >
            <motion.div
              key={selectedPhoto.id}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-xl w-full rounded-3xl overflow-hidden bg-white shadow-2xl border border-cream-200"
            >
              <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
                <span className="rounded-full bg-ink-900/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  {selectedIndex + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Cerrar imagen"
                  className="pointer-events-auto rounded-full bg-ink-900/70 p-2 text-white hover:bg-ink-900 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative bg-ink-900 flex items-center justify-center">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption || 'Recuerdo'}
                  className="w-full max-h-[72vh] object-contain"
                />

                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Foto anterior"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2 text-ink-900 shadow-md hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Siguiente foto"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2 text-ink-900 shadow-md hover:bg-white transition-colors"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {(selectedPhoto.caption || selectedPhoto.date) && (
                <div className="p-4 sm:p-5 bg-cream-50 space-y-1 text-center">
                  {selectedPhoto.caption && (
                    <p className="font-serif text-lg text-ink-800">
                      {selectedPhoto.caption}
                    </p>
                  )}
                  {selectedPhoto.date && (
                    <p className="text-xs text-gold-600 font-medium">
                      {selectedPhoto.date}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
