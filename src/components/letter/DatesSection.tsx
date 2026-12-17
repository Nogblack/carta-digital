import { Calendar } from 'lucide-react';
import type { LetterImportantDate, LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface DatesSectionProps {
  dates: LetterImportantDate[];
  theme: LetterTheme;
}

function formatReadableDate(rawDate: string): string {
  if (!rawDate) return '';
  const parsed = new Date(`${rawDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function DatesSection({ dates, theme }: DatesSectionProps) {
  const palette = LETTER_THEMES[theme];
  const validDates = dates.filter((d) => d.title.trim() || d.date);

  if (validDates.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="text-center space-y-1">
        <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
          En el calendario
        </p>
        <h2 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
          Fechas importantes
        </h2>
      </div>

      <div className="space-y-3">
        {validDates.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 shadow-sm ${palette.cardBg} ${palette.cardBorder}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${palette.surfaceBg} ${palette.kickerText}`}>
                <Calendar className="h-4 w-4" />
              </span>
              <span className={`font-serif text-base sm:text-lg font-medium truncate ${palette.bodyText}`}>
                {item.title || 'Fecha especial'}
              </span>
            </div>
            {item.date && (
              <span className={`text-xs font-medium shrink-0 ${palette.kickerText}`}>
                {formatReadableDate(item.date)}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
