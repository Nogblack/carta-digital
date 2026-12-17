import { Check } from 'lucide-react';
import type { LetterTheme } from '@/lib/types';
import { THEME_LIST } from '@/utils/theme';

interface ThemeSelectorProps {
  value: LetterTheme;
  onChange: (theme: LetterTheme) => void;
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <div className="space-y-2">
      <span className="text-xs font-medium text-ink-700">Tema visual</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {THEME_LIST.map((theme) => {
          const isSelected = value === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onChange(theme.id)}
              aria-pressed={isSelected}
              className={`relative flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                isSelected
                  ? 'border-burgundy-500 bg-burgundy-50/40 ring-2 ring-burgundy-200/70'
                  : 'border-cream-300 bg-white hover:border-burgundy-300'
              }`}
            >
              {/* Color Swatches */}
              <div className="flex -space-x-1.5 shrink-0">
                {theme.swatches.map((color, idx) => (
                  <span
                    key={idx}
                    className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-serif text-base font-semibold text-ink-900 leading-tight">
                  {theme.name}
                </p>
                <p className="text-[11px] text-ink-500 truncate">
                  {theme.description}
                </p>
              </div>

              {isSelected && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-burgundy-600 text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
