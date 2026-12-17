import { Sparkles } from 'lucide-react';
import type { LetterDream, LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface DreamsSectionProps {
  dreams: LetterDream[];
  theme: LetterTheme;
}

export function DreamsSection({ dreams, theme }: DreamsSectionProps) {
  const palette = LETTER_THEMES[theme];
  const validDreams = dreams.filter((d) => d.title.trim());

  if (validDreams.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="text-center space-y-1">
        <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
          Hacia el futuro
        </p>
        <h2 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
          Sueños y deseos
        </h2>
      </div>

      <div
        className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${palette.cardBg} ${palette.cardBorder}`}
      >
        <ul className="space-y-3">
          {validDreams.map((dream) => (
            <li key={dream.id} className="flex items-start gap-3">
              <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${palette.kickerText}`} />
              <span className={`text-sm leading-relaxed ${palette.bodyText}`}>
                {dream.title}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
