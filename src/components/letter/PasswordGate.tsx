import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import type { LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';

interface PasswordGateProps {
  recipient: string;
  theme: LetterTheme;
  isVerifying: boolean;
  error: string | null;
  onUnlock: (password: string) => void;
}

export function PasswordGate({
  recipient,
  theme,
  isVerifying,
  error,
  onUnlock,
}: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const palette = LETTER_THEMES[theme];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim() || isVerifying) return;
    onUnlock(password.trim());
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center px-5 py-10 ${palette.pageBg} ${palette.textureClass}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className={`w-full max-w-sm rounded-3xl border p-7 sm:p-8 shadow-paper text-center space-y-6 ${palette.cardBg} ${palette.cardBorder}`}
      >
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full shadow-sm ring-4 ${palette.sealBg} ${palette.sealRing}`}
        >
          <Lock className="h-5 w-5" />
        </div>

        <div className="space-y-1.5">
          <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
            Carta privada
          </p>
          <h1 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
            Para {recipient}
          </h1>
          <p className={`text-xs sm:text-sm ${palette.mutedText}`}>
            Ingresa la contraseña para abrir este sobre.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              autoFocus
              required
              className={`w-full rounded-xl border pl-4 pr-11 py-3 text-sm focus:border-burgundy-400 focus:outline-none ${palette.inputBg}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          {error && (
            <p className="rounded-xl bg-burgundy-50 border border-burgundy-200 px-3 py-2 text-xs text-burgundy-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isVerifying || !password.trim()}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium shadow-sm disabled:opacity-60 transition-colors ${palette.buttonBg}`}
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              'Abrir sobre'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
