import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Envelope } from '@/components/letter/Envelope';
import { LetterContentView } from '@/components/letter/LetterContentView';
import { PasswordGate } from '@/components/letter/PasswordGate';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { supabase } from '@/lib/supabase';
import type { LetterMeta, LetterRecord } from '@/lib/types';

type PageStage = 'loading' | 'not-found' | 'locked' | 'envelope' | 'opened' | 'error';

export default function LetterPage() {
  const { slug } = useParams<{ slug: string }>();

  const [stage, setStage] = useState<PageStage>('loading');
  const [meta, setMeta] = useState<LetterMeta | null>(null);
  const [letter, setLetter] = useState<LetterRecord | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const bgAudioRef = useRef<HTMLAudioElement>(null);

  const toggleBackgroundAudio = useCallback(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {
        setIsAudioPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, []);

  const recipientName = letter?.recipient ?? meta?.recipient;
  useDocumentMeta(
    recipientName ? `Para ${recipientName}` : undefined,
    recipientName
      ? `Tienes una carta digital especial para ${recipientName}. Abre el sobre para descubrirla.`
      : undefined
  );

  const fetchContent = useCallback(
    async (letterSlug: string, password: string | null) => {
      const { data, error } = await supabase.rpc('get_letter_content', {
        p_slug: letterSlug,
        p_password: password,
      });

      if (error) {
        if (error.message.includes('INVALID_PASSWORD')) {
          setPasswordError('Contraseña incorrecta. Intenta de nuevo.');
          return null;
        }
        throw new Error(error.message);
      }

      const record = data?.[0] ?? null;
      return record;
    },
    []
  );

  useEffect(() => {
    if (!slug) {
      setStage('not-found');
      return;
    }

    let cancelled = false;

    async function loadLetter() {
      setStage('loading');
      setLoadError(null);
      setPasswordError(null);

      try {
        const { data: metaRows, error: metaError } = await supabase.rpc(
          'get_letter_meta',
          { p_slug: slug! }
        );

        if (metaError) {
          throw new Error(metaError.message);
        }

        const foundMeta = metaRows?.[0] ?? null;
        if (!foundMeta) {
          if (!cancelled) setStage('not-found');
          return;
        }

        if (cancelled) return;
        setMeta(foundMeta);

        if (foundMeta.is_protected) {
          setStage('locked');
          return;
        }

        const record = await fetchContent(slug!, null);
        if (cancelled) return;

        if (!record) {
          setStage('not-found');
          return;
        }

        setLetter(record);
        setStage('envelope');
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'No pudimos cargar esta carta en este momento.'
        );
        setStage('error');
      }
    }

    loadLetter();

    return () => {
      cancelled = true;
    };
  }, [slug, fetchContent]);

  const handleUnlock = async (password: string) => {
    if (!slug) return;
    setIsVerifying(true);
    setPasswordError(null);

    try {
      const record = await fetchContent(slug, password);
      if (record) {
        setLetter(record);
        setStage('envelope');
      }
    } catch {
      setPasswordError('No pudimos verificar la contraseña. Intenta de nuevo.');
    } finally {
      setIsVerifying(false);
    }
  };

  if (stage === 'loading') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-burgundy-600 mb-3" />
        <p className="font-serif text-lg text-ink-600">Preparando tu carta...</p>
      </main>
    );
  }

  if (stage === 'not-found') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-burgundy-50 text-burgundy-600 flex items-center justify-center">
          <Heart className="h-5 w-5" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-burgundy-700">
          Carta no encontrada
        </h1>
        <p className="max-w-sm text-sm text-ink-600">
          El enlace puede estar incompleto o esta carta ya no está disponible.
        </p>
        <Link
          to="/"
          className="rounded-full bg-burgundy-600 px-6 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
        >
          Ir al inicio
        </Link>
      </main>
    );
  }

  if (stage === 'error') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-burgundy-700">
          Algo salió mal
        </h1>
        <p className="max-w-sm text-sm text-ink-600">
          {loadError || 'No pudimos cargar la carta.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-burgundy-600 px-6 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
        >
          Reintentar
        </button>
      </main>
    );
  }

  if (stage === 'locked' && meta) {
    return (
      <PasswordGate
        recipient={meta.recipient}
        theme={meta.theme}
        isVerifying={isVerifying}
        error={passwordError}
        onUnlock={handleUnlock}
      />
    );
  }

  if (!letter) return null;

  const hasAudioFile = letter.content.music?.type === 'audio' && Boolean(letter.content.music.url);

  return (
    <>
      {hasAudioFile && letter.content.music && (
        <audio
          ref={bgAudioRef}
          src={letter.content.music.url}
          loop
          preload="auto"
          onPlay={() => setIsAudioPlaying(true)}
          onPause={() => setIsAudioPlaying(false)}
          className="hidden"
        />
      )}

      <AnimatePresence mode="wait">
        {stage === 'envelope' ? (
          <motion.div
            key="envelope"
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
          >
            <Envelope
              recipient={letter.recipient}
              senderName={letter.content.senderName}
              theme={letter.theme}
              onStartOpen={() => {
                if (hasAudioFile && bgAudioRef.current?.paused) {
                  bgAudioRef.current.play().catch(() => {
                    setIsAudioPlaying(false);
                  });
                }
              }}
              onOpened={() => {
                window.scrollTo({ top: 0 });
                setStage('opened');
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="opened"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
          >
            <LetterContentView
              letter={letter}
              isAudioPlaying={isAudioPlaying}
              onToggleAudio={hasAudioFile ? toggleBackgroundAudio : undefined}
              onReplayEnvelope={() => {
                window.scrollTo({ top: 0 });
                setStage('envelope');
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
