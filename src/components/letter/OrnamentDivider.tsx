import { Heart } from 'lucide-react';
import type { LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface OrnamentDividerProps {
  theme: LetterTheme;
  withHeart?: boolean;
}

export function OrnamentDivider({
  theme,
  withHeart = false,
}: OrnamentDividerProps) {
  const palette = LETTER_THEMES[theme];

  return (
    <div className="flex items-center justify-center gap-3 py-1" aria-hidden="true">
      <span className={`h-px flex-1 bg-gradient-to-r from-transparent ${palette.dividerLine}`} />
      {withHeart ? (
        <Heart className={`h-3 w-3 fill-current ${palette.dividerIcon}`} />
      ) : (
        <span className={`h-1.5 w-1.5 rotate-45 rounded-[1px] bg-current ${palette.dividerIcon}`} />
      )}
      <span className={`h-px flex-1 bg-gradient-to-l from-transparent ${palette.dividerLine}`} />
    </div>
  );
}
