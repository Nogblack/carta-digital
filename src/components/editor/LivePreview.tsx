import { Calendar, Heart, MapPin, Music, Sparkles } from 'lucide-react';
import type {
  DraftMusic,
  DraftPhoto,
  LetterDream,
  LetterImportantDate,
  LetterPlace,
  LetterTheme,
} from '@/lib/types';
import { LETTER_THEMES } from '@/utils/theme';
import { extractYouTubeId } from '@/utils/youtube';

interface LivePreviewProps {
  recipient: string;
  senderName: string;
  title: string;
  message: string;
  signature: string;
  theme: LetterTheme;
  photos: DraftPhoto[];
  music: DraftMusic | null;
  places: LetterPlace[];
  importantDates: LetterImportantDate[];
  dreams: LetterDream[];
}

export function LivePreview({
  recipient,
  senderName,
  title,
  message,
  signature,
  theme,
  photos,
  music,
  places,
  importantDates,
  dreams,
}: LivePreviewProps) {
  const palette = LETTER_THEMES[theme];
  const youtubeId =
    music?.type === 'youtube' ? extractYouTubeId(music.url) : null;
  const hasMusic = Boolean(music && (music.url.trim() || music.title.trim()));

  return (
    <div
      className={`rounded-3xl border p-4 sm:p-6 shadow-paper transition-colors duration-300 ${palette.pageBg} ${palette.textureClass} ${palette.cardBorder}`}
    >
      {/* Simulated Envelope Header */}
      <div className="flex flex-col items-center text-center mb-5">
        <div
          className={`h-10 w-10 rounded-full flex items-center justify-center shadow-sm mb-3 ring-2 ${palette.sealBg} ${palette.sealRing}`}
        >
          <Heart className="h-4 w-4 fill-current" />
        </div>
        <span
          className={`inline-block rounded-full border px-3 py-0.5 text-[11px] uppercase tracking-[0.18em] ${palette.badgeBg}`}
        >
          Para {recipient.trim() || 'Alguien especial'}
        </span>
      </div>

      {/* Main Letter Paper */}
      <article className={`rounded-2xl border p-5 sm:p-6 space-y-6 ${palette.cardBg} ${palette.cardBorder}`}>
        <header className="text-center space-y-1.5">
          <h3 className={`font-serif text-2xl sm:text-3xl font-semibold ${palette.accentText}`}>
            {title.trim() || 'Una carta para ti'}
          </h3>
          {senderName.trim() && (
            <p className={`text-xs ${palette.mutedText}`}>De {senderName.trim()}</p>
          )}
        </header>

        <div className={`h-px w-full bg-gradient-to-r from-transparent ${palette.dividerLine} to-transparent`} />

        <div className={`font-serif text-base leading-relaxed whitespace-pre-line min-h-[5rem] ${palette.bodyText}`}>
          {message.trim() || (
            <span className={`italic ${palette.mutedText}`}>
              Tu mensaje aparecerá aquí en tiempo real mientras escribes...
            </span>
          )}
        </div>

        {(signature.trim() || senderName.trim()) && (
          <p className={`font-serif italic text-lg text-right ${palette.accentText}`}>
            — {signature.trim() || senderName.trim()}
          </p>
        )}

        {/* Music Section */}
        {hasMusic && music && (
          <div className={`rounded-xl border p-3.5 flex items-center gap-3 ${palette.surfaceBg}`}>
            <div className={`h-10 w-10 shrink-0 rounded-lg flex items-center justify-center ${palette.sealBg}`}>
              <Music className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-semibold truncate ${palette.bodyText}`}>
                {music.title.trim() || 'Nuestra canción'}
              </p>
              <p className={`text-[11px] truncate ${palette.mutedText}`}>
                {music.artist.trim() ||
                  (youtubeId
                    ? 'YouTube listo para reproducir'
                    : music.type === 'audio'
                      ? music.fileName || 'Audio personalizado'
                      : 'Enlace de música')}
              </p>
            </div>
          </div>
        )}

        {/* Photos Section */}
        {photos.length > 0 && (
          <section className="space-y-3 pt-2">
            <h4 className={`font-serif text-lg font-semibold ${palette.accentText}`}>
              Nuestros momentos
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {photos.map((photo, index) => (
                <figure
                  key={photo.id}
                  className={`rounded-xl overflow-hidden border p-1.5 ${palette.surfaceBg}`}
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-cream-200">
                    <img
                      src={photo.previewUrl}
                      alt={photo.caption || `Recuerdo ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {(photo.caption.trim() || photo.date) && (
                    <figcaption className="pt-1.5 px-1 space-y-0.5">
                      {photo.caption.trim() && (
                        <p className={`text-[11px] line-clamp-2 ${palette.bodyText}`}>
                          {photo.caption}
                        </p>
                      )}
                      {photo.date && (
                        <p className={`text-[10px] ${palette.kickerText}`}>{photo.date}</p>
                      )}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Places Section */}
        {places.some((p) => p.name.trim() || p.description.trim()) && (
          <section className="space-y-2.5 pt-2">
            <h4 className={`font-serif text-lg font-semibold flex items-center gap-1.5 ${palette.accentText}`}>
              <MapPin className="h-4 w-4" />
              Lugares especiales
            </h4>
            <ul className="space-y-2">
              {places
                .filter((p) => p.name.trim() || p.description.trim())
                .map((place) => (
                  <li
                    key={place.id}
                    className={`rounded-xl border px-3.5 py-2.5 ${palette.surfaceBg}`}
                  >
                    <p className={`text-xs font-semibold ${palette.bodyText}`}>
                      {place.name.trim() || 'Lugar sin nombre'}
                    </p>
                    {place.description.trim() && (
                      <p className={`text-xs mt-0.5 ${palette.mutedText}`}>
                        {place.description}
                      </p>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        )}

        {/* Important Dates Section */}
        {importantDates.some((d) => d.title.trim() || d.date) && (
          <section className="space-y-2.5 pt-2">
            <h4 className={`font-serif text-lg font-semibold flex items-center gap-1.5 ${palette.accentText}`}>
              <Calendar className="h-4 w-4" />
              Fechas importantes
            </h4>
            <ul className="space-y-2">
              {importantDates
                .filter((d) => d.title.trim() || d.date)
                .map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2 ${palette.surfaceBg}`}
                  >
                    <span className={`text-xs font-medium ${palette.bodyText}`}>
                      {item.title.trim() || 'Fecha especial'}
                    </span>
                    {item.date && (
                      <span className={`text-[11px] font-medium shrink-0 ${palette.kickerText}`}>
                        {item.date}
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        )}

        {/* Dreams Section */}
        {dreams.some((d) => d.title.trim()) && (
          <section className="space-y-2.5 pt-2">
            <h4 className={`font-serif text-lg font-semibold flex items-center gap-1.5 ${palette.accentText}`}>
              <Sparkles className="h-4 w-4" />
              Nuestros sueños
            </h4>
            <ul className="space-y-1.5">
              {dreams
                .filter((d) => d.title.trim())
                .map((dream) => (
                  <li
                    key={dream.id}
                    className={`flex items-start gap-2 text-xs ${palette.bodyText}`}
                  >
                    <span className={`mt-1.5 h-1.5 w-1.5 rounded-full bg-current shrink-0 ${palette.kickerText}`} />
                    <span>{dream.title}</span>
                  </li>
                ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
