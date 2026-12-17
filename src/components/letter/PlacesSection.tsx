import { MapPin } from 'lucide-react';
import type { LetterPlace, LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface PlacesSectionProps {
  places: LetterPlace[];
  theme: LetterTheme;
}

export function PlacesSection({ places, theme }: PlacesSectionProps) {
  const palette = LETTER_THEMES[theme];
  const validPlaces = places.filter((p) => p.name.trim() || p.description.trim());

  if (validPlaces.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="text-center space-y-1">
        <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
          Nuestra historia
        </p>
        <h2 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
          Lugares especiales
        </h2>
      </div>

      <div className="space-y-3">
        {validPlaces.map((place) => (
          <div
            key={place.id}
            className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 shadow-sm ${palette.cardBg} ${palette.cardBorder}`}
          >
            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${palette.sealBg}`}>
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <h3 className={`font-serif text-lg font-semibold ${palette.bodyText}`}>
                {place.name}
              </h3>
              {place.description && (
                <p className={`text-xs sm:text-sm leading-relaxed ${palette.mutedText}`}>
                  {place.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
