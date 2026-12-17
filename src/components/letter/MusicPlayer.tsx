import { Disc3, ExternalLink } from 'lucide-react';
import type { LetterMusic, LetterTheme } from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';
import { extractYouTubeId } from '@/utils/youtube';

interface MusicPlayerProps {
  music?: LetterMusic | null;
  theme: LetterTheme;
}

export function MusicPlayer({ music, theme }: MusicPlayerProps) {
  if (!music || !music.url) return null;

  const palette = LETTER_THEMES[theme];
  const youtubeId = music.type === 'youtube' ? extractYouTubeId(music.url) : null;

  return (
    <section className="space-y-4">
      <div className="text-center space-y-1">
        <p className={`text-[11px] uppercase tracking-[0.22em] ${palette.kickerText}`}>
          Dale play
        </p>
        <h2 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
          Nuestra canción
        </h2>
      </div>

      <div
        className={`rounded-3xl border p-4 sm:p-6 space-y-4 shadow-paper ${palette.cardBg} ${palette.cardBorder}`}
      >
        <div className="flex items-center gap-3.5">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm ${palette.sealBg}`}
          >
            <Disc3 className="h-5 w-5 animate-[spin_8s_linear_infinite]" />
          </span>
          <div className="min-w-0">
            <p className={`font-serif text-lg sm:text-xl font-semibold truncate ${palette.bodyText}`}>
              {music.title || 'Canción especial'}
            </p>
            <p className={`text-xs truncate ${palette.mutedText}`}>
              {music.artist ||
                (music.type === 'youtube' ? 'YouTube' : 'Audio personalizado')}
            </p>
          </div>
        </div>

        {music.type === 'youtube' && youtubeId ? (
          <div className="space-y-2.5">
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-cream-200 bg-ink-900 shadow-sm">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
                title={music.title || 'Canción de YouTube'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <div className="flex justify-end">
              <a
                href={`https://www.youtube.com/watch?v=${youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline ${palette.accentText}`}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Abrir directamente en YouTube
              </a>
            </div>
          </div>
        ) : music.type === 'audio' ? (
          <div className="rounded-2xl bg-cream-50/90 border border-cream-200 p-3">
            <audio
              controls
              preload="metadata"
              src={music.url}
              className="w-full"
            >
              Tu navegador no soporta la reproducción de audio.
            </audio>
          </div>
        ) : (
          <a
            href={music.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-burgundy-700 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Escuchar canción
          </a>
        )}
      </div>
    </section>
  );
}
