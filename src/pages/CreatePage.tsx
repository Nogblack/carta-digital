import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Loader2,
  Lock,
  MapPin,
  Music,
  Palette,
  PenLine,
  Send,
  Sparkles,
} from 'lucide-react';
import { DynamicList } from '@/components/editor/DynamicList';
import { LivePreview } from '@/components/editor/LivePreview';
import { MusicSelector } from '@/components/editor/MusicSelector';
import { PhotoUploader } from '@/components/editor/PhotoUploader';
import { ShareSuccessModal } from '@/components/editor/ShareSuccessModal';
import { ThemeSelector } from '@/components/editor/ThemeSelector';
import { PasswordGate } from '@/components/letter/PasswordGate';
import { SectionCard } from '@/components/ui/SectionCard';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { LETTER_THEMES } from '@/utils/theme';
import {
  supabase,
  uploadLetterAudio,
  uploadLetterPhoto,
} from '@/lib/supabase';
import type {
  DraftMusic,
  DraftPhoto,
  LetterContent,
  LetterDream,
  LetterImportantDate,
  LetterMeta,
  LetterMusic,
  LetterPhoto,
  LetterPlace,
  LetterRecord,
  LetterTheme,
} from '@/lib/types';
import { generateLetterSlug } from '@/utils/slug';
import { isValidYouTubeUrl } from '@/utils/youtube';

type MobileTab = 'editor' | 'preview';
type EditLoadState = 'idle' | 'loading' | 'locked' | 'ready' | 'not-found' | 'error';

interface EditLocationState {
  unlockedPassword?: string | null;
}

export default function CreatePage() {
  const { slug: editSlug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as EditLocationState | null) ?? null;

  const isEditMode = Boolean(editSlug);
  useDocumentMeta(
    isEditMode ? 'Editar carta' : 'Crear carta',
    'Personaliza tu carta digital con texto, fotos, música, lugares especiales y código QR.'
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');

  // Edit mode loading & auth state
  const [editState, setEditState] = useState<EditLoadState>(
    editSlug ? 'loading' : 'ready'
  );
  const [editMeta, setEditMeta] = useState<LetterMeta | null>(null);
  const [verifiedPassword, setVerifiedPassword] = useState<string | null>(
    locationState?.unlockedPassword ?? null
  );
  const [isVerifyingPassword, setIsVerifyingPassword] = useState(false);
  const [passwordGateError, setPasswordGateError] = useState<string | null>(null);
  const [clearPassword, setClearPassword] = useState(false);

  // Form state
  const [recipient, setRecipient] = useState('');
  const [senderName, setSenderName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [signature, setSignature] = useState('');
  const [theme, setTheme] = useState<LetterTheme>('classic');
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [music, setMusic] = useState<DraftMusic | null>(null);
  const [places, setPlaces] = useState<LetterPlace[]>([]);
  const [importantDates, setImportantDates] = useState<LetterImportantDate[]>([]);
  const [dreams, setDreams] = useState<LetterDream[]>([]);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Submission state
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedLetter, setSavedLetter] = useState<{
    slug: string;
    recipient: string;
    usedPassword: string | null;
  } | null>(null);

  const photosRef = useRef<DraftPhoto[]>(photos);
  photosRef.current = photos;
  const musicRef = useRef<DraftMusic | null>(music);
  musicRef.current = music;

  useEffect(() => {
    return () => {
      for (const p of photosRef.current) {
        if (p.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(p.previewUrl);
        }
      }
      if (musicRef.current?.url.startsWith('blob:')) {
        URL.revokeObjectURL(musicRef.current.url);
      }
    };
  }, []);

  const hydrateForm = useCallback((record: LetterRecord) => {
    setRecipient(record.recipient);
    setSenderName(record.content.senderName ?? '');
    setTitle(record.content.title ?? '');
    setMessage(record.content.message ?? '');
    setSignature(record.content.signature ?? '');
    setTheme(record.theme);
    setPhotos(
      (record.content.photos ?? []).map((p, index) => ({
        id: p.id,
        previewUrl: p.url,
        caption: p.caption ?? '',
        date: p.date ?? '',
        order: p.order ?? index,
      }))
    );
    setMusic(
      record.content.music
        ? {
            type: record.content.music.type,
            url: record.content.music.url,
            title: record.content.music.title ?? '',
            artist: record.content.music.artist ?? '',
            fileName:
              record.content.music.type === 'audio'
                ? 'Audio guardado'
                : undefined,
          }
        : null
    );
    setPlaces(record.content.places ?? []);
    setImportantDates(record.content.importantDates ?? []);
    setDreams(record.content.dreams ?? []);
    setPassword('');
    setClearPassword(false);
  }, []);

  // Load existing letter when entering /edit/:slug
  useEffect(() => {
    if (!editSlug) {
      setEditState('ready');
      return;
    }

    let cancelled = false;

    async function loadForEdit() {
      setEditState('loading');
      setErrorMessage(null);
      setPasswordGateError(null);

      try {
        const { data: metaRows, error: metaError } = await supabase.rpc(
          'get_letter_meta',
          { p_slug: editSlug! }
        );

        if (metaError) throw new Error(metaError.message);

        const foundMeta = metaRows?.[0] ?? null;
        if (!foundMeta) {
          if (!cancelled) setEditState('not-found');
          return;
        }

        if (cancelled) return;
        setEditMeta(foundMeta);

        const initialPwd = locationState?.unlockedPassword ?? null;
        if (foundMeta.is_protected && !initialPwd) {
          setEditState('locked');
          return;
        }

        const { data: rows, error: contentError } = await supabase.rpc(
          'get_letter_content',
          { p_slug: editSlug!, p_password: initialPwd }
        );

        if (contentError) {
          if (contentError.message.includes('INVALID_PASSWORD')) {
            if (!cancelled) setEditState('locked');
            return;
          }
          throw new Error(contentError.message);
        }

        const record = rows?.[0] ?? null;
        if (!record) {
          if (!cancelled) setEditState('not-found');
          return;
        }

        if (!cancelled) {
          setVerifiedPassword(initialPwd);
          hydrateForm(record);
          setEditState('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : 'No pudimos cargar la carta.'
          );
          setEditState('error');
        }
      }
    }

    loadForEdit();

    return () => {
      cancelled = true;
    };
  }, [editSlug, hydrateForm, locationState?.unlockedPassword]);

  const handleUnlockEdit = async (inputPassword: string) => {
    if (!editSlug) return;
    setIsVerifyingPassword(true);
    setPasswordGateError(null);

    try {
      const { data: rows, error } = await supabase.rpc('get_letter_content', {
        p_slug: editSlug,
        p_password: inputPassword,
      });

      if (error) {
        if (error.message.includes('INVALID_PASSWORD')) {
          setPasswordGateError('Contraseña incorrecta. Intenta de nuevo.');
          return;
        }
        throw new Error(error.message);
      }

      const record = rows?.[0] ?? null;
      if (!record) {
        setEditState('not-found');
        return;
      }

      setVerifiedPassword(inputPassword);
      hydrateForm(record);
      setEditState('ready');
    } catch {
      setPasswordGateError('No pudimos verificar la contraseña.');
    } finally {
      setIsVerifyingPassword(false);
    }
  };

  const resetForm = () => {
    for (const p of photos) {
      if (p.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(p.previewUrl);
      }
    }
    if (music?.url.startsWith('blob:')) {
      URL.revokeObjectURL(music.url);
    }

    setRecipient('');
    setSenderName('');
    setTitle('');
    setMessage('');
    setSignature('');
    setTheme('classic');
    setPhotos([]);
    setMusic(null);
    setPlaces([]);
    setImportantDates([]);
    setDreams([]);
    setPassword('');
    setClearPassword(false);
    setErrorMessage(null);
    setSavedLetter(null);
    setMobileTab('editor');

    if (isEditMode) {
      navigate('/create');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedRecipient = recipient.trim();
    const trimmedMessage = message.trim();

    if (!trimmedRecipient) {
      setErrorMessage('Escribe el nombre del destinatario.');
      setMobileTab('editor');
      return;
    }

    if (!trimmedMessage) {
      setErrorMessage('Escribe el mensaje principal de tu carta.');
      setMobileTab('editor');
      return;
    }

    if (
      music?.type === 'youtube' &&
      music.url.trim().length > 0 &&
      !isValidYouTubeUrl(music.url)
    ) {
      setErrorMessage('La URL de YouTube no parece válida. Corrígela o quítala.');
      setMobileTab('editor');
      return;
    }

    setIsSaving(true);

    try {
      const slug = editSlug ?? generateLetterSlug(trimmedRecipient);

      // 1. Upload only new photos (existing ones already have a public URL)
      const uploadedPhotos: LetterPhoto[] = await Promise.all(
        photos.map(async (photo, index) => {
          const uploadedUrl = photo.file
            ? await uploadLetterPhoto(photo.file, slug)
            : photo.previewUrl;

          return {
            id: photo.id,
            url: uploadedUrl,
            caption: photo.caption.trim(),
            ...(photo.date ? { date: photo.date } : {}),
            order: index,
          };
        })
      );

      // 2. Upload new audio file if selected
      let finalMusic: LetterMusic | null = null;
      if (music && (music.url.trim() || music.file)) {
        const musicUrl =
          music.type === 'audio' && music.file
            ? await uploadLetterAudio(music.file, slug)
            : music.url.trim();

        if (musicUrl) {
          finalMusic = {
            type: music.type,
            url: musicUrl,
            ...(music.title.trim() ? { title: music.title.trim() } : {}),
            ...(music.artist.trim() ? { artist: music.artist.trim() } : {}),
          };
        }
      }

      // 3. Clean dynamic lists
      const cleanPlaces = places
        .filter((p) => p.name.trim() || p.description.trim())
        .map((p) => ({
          id: p.id,
          name: p.name.trim(),
          description: p.description.trim(),
        }));

      const cleanDates = importantDates
        .filter((d) => d.title.trim() || d.date)
        .map((d) => ({
          id: d.id,
          title: d.title.trim(),
          date: d.date,
        }));

      const cleanDreams = dreams
        .filter((d) => d.title.trim())
        .map((d) => ({
          id: d.id,
          title: d.title.trim(),
        }));

      const content: LetterContent = {
        senderName: senderName.trim(),
        title: title.trim() || 'Una carta para ti',
        message: trimmedMessage,
        ...(signature.trim() ? { signature: signature.trim() } : {}),
        photos: uploadedPhotos,
        places: cleanPlaces,
        importantDates: cleanDates,
        dreams: cleanDreams,
        music: finalMusic,
      };

      const trimmedNewPassword = password.trim();

      if (isEditMode && editSlug) {
        const { error: updateError } = await supabase.rpc('update_letter', {
          p_slug: editSlug,
          p_current_password: verifiedPassword,
          p_recipient: trimmedRecipient,
          p_content: content,
          p_theme: theme,
          p_new_password:
            !clearPassword && trimmedNewPassword ? trimmedNewPassword : null,
          p_clear_password: clearPassword,
        });

        if (updateError) {
          throw new Error(updateError.message);
        }

        const nextPwd = clearPassword
          ? null
          : trimmedNewPassword || verifiedPassword;

        setVerifiedPassword(nextPwd);
        if (editMeta) {
          setEditMeta({ ...editMeta, is_protected: Boolean(nextPwd) });
        }
        setPassword('');
        setClearPassword(false);

        setSavedLetter({
          slug: editSlug,
          recipient: trimmedRecipient,
          usedPassword: nextPwd,
        });
      } else {
        const initialPassword = trimmedNewPassword || null;
        const { error: insertError } = await supabase.from('letters').insert({
          slug,
          recipient: trimmedRecipient,
          content,
          theme,
          password: initialPassword,
        });

        if (insertError) {
          throw new Error(insertError.message);
        }

        setSavedLetter({
          slug,
          recipient: trimmedRecipient,
          usedPassword: initialPassword,
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al guardar tu carta. Intenta de nuevo.';
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (editState === 'loading') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-burgundy-600 mb-3" />
        <p className="font-serif text-lg text-ink-600">Cargando carta para editar...</p>
      </main>
    );
  }

  if (editState === 'not-found') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-burgundy-700">
          Carta no encontrada
        </h1>
        <p className="max-w-sm text-sm text-ink-600">
          No encontramos ninguna carta con ese enlace para editar.
        </p>
        <Link
          to="/create"
          className="rounded-full bg-burgundy-600 px-6 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
        >
          Crear una carta nueva
        </Link>
      </main>
    );
  }

  if (editState === 'error') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-burgundy-700">
          Error al cargar
        </h1>
        <p className="max-w-sm text-sm text-ink-600">
          {errorMessage || 'No pudimos abrir el editor para esta carta.'}
        </p>
        <Link
          to="/"
          className="rounded-full bg-burgundy-600 px-6 py-2.5 text-xs font-medium text-cream-50 hover:bg-burgundy-700 transition-colors"
        >
          Volver al inicio
        </Link>
      </main>
    );
  }

  if (editState === 'locked' && editMeta) {
    return (
      <PasswordGate
        recipient={editMeta.recipient}
        theme={editMeta.theme}
        isVerifying={isVerifyingPassword}
        error={passwordGateError}
        onUnlock={handleUnlockEdit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-cream-300/80 bg-cream-50/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream-300 bg-white text-ink-600 hover:text-burgundy-700 hover:border-burgundy-300 transition-colors"
              aria-label="Volver al inicio"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold-600">
                  {isEditMode ? 'Modo edición' : 'Carta Digital'}
                </p>
                {isEditMode && editSlug && (
                  <span className="hidden sm:inline-block rounded-full bg-cream-200/80 px-2 py-0.5 text-[10px] font-medium text-ink-600">
                    /g/{editSlug}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-lg sm:text-xl font-semibold text-burgundy-700 truncate">
                {isEditMode ? 'Editando carta' : 'Crear nueva carta'}
              </h1>
            </div>
          </div>

          <button
            type="submit"
            form="create-letter-form"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-full bg-burgundy-600 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-cream-50 shadow-sm hover:bg-burgundy-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>{isEditMode ? 'Guardar cambios' : 'Guardar carta'}</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="lg:hidden border-t border-cream-200 px-4 py-2 bg-cream-50">
          <div className="grid grid-cols-2 rounded-full bg-cream-200/70 p-1">
            <button
              type="button"
              onClick={() => setMobileTab('editor')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
                mobileTab === 'editor'
                  ? 'bg-white text-burgundy-700 shadow-sm'
                  : 'text-ink-600'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Formulario
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
                mobileTab === 'preview'
                  ? 'bg-white text-burgundy-700 shadow-sm'
                  : 'text-ink-600'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Vista previa
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {errorMessage && (
          <div className="mb-6 rounded-2xl border border-burgundy-200 bg-burgundy-50 px-4 py-3 text-xs sm:text-sm text-burgundy-700">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form */}
          <form
            id="create-letter-form"
            onSubmit={handleSubmit}
            className={`lg:col-span-7 space-y-5 ${
              mobileTab === 'editor' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* 1. Recipient & Theme */}
            <SectionCard
              title="Destinatario y estilo"
              subtitle="¿Para quién es esta carta y qué estética prefieres?"
              icon={Palette}
              defaultOpen
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-ink-700">
                    Nombre del destinatario *
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Ej. Sofía"
                    className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-ink-700">
                    De parte de (opcional)
                  </span>
                  <input
                    type="text"
                    maxLength={80}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Ej. Andrés"
                    className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                  />
                </label>
              </div>

              <ThemeSelector value={theme} onChange={setTheme} />
            </SectionCard>

            {/* 2. Main Message */}
            <SectionCard
              title="Tu carta"
              subtitle="El corazón del regalo"
              icon={Heart}
              defaultOpen
            >
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-700">
                  Título (opcional)
                </span>
                <input
                  type="text"
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Para el amor de mi vida"
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-700">
                  Mensaje principal *
                </span>
                <textarea
                  required
                  rows={7}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escribe todo lo que sientes..."
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none resize-y"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-700">
                  Firma o despedida (opcional)
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Ej. Con todo mi amor, siempre tuyo"
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                />
              </label>
            </SectionCard>

            {/* 3. Photos */}
            <SectionCard
              title="Fotos"
              subtitle="Hasta 10 recuerdos con descripción y fecha"
              icon={ImageIcon}
              badge={`${photos.length}/10`}
              defaultOpen={false}
            >
              <PhotoUploader photos={photos} onChange={setPhotos} />
            </SectionCard>

            {/* 4. Music */}
            <SectionCard
              title="Canción especial"
              subtitle="Enlace de YouTube o archivo de audio"
              icon={Music}
              defaultOpen={false}
            >
              <MusicSelector music={music} onChange={setMusic} />
            </SectionCard>

            {/* 5. Special Places */}
            <SectionCard
              title="Lugares especiales"
              subtitle="Sitios que guardan su historia"
              icon={MapPin}
              badge={places.length > 0 ? String(places.length) : undefined}
              defaultOpen={false}
            >
              <DynamicList
                items={places}
                addLabel="Agregar lugar"
                emptyMessage="Aún no agregas lugares especiales."
                onAdd={() =>
                  setPlaces((prev) => [
                    ...prev,
                    { id: crypto.randomUUID(), name: '', description: '' },
                  ])
                }
                onRemove={(id) =>
                  setPlaces((prev) => prev.filter((item) => item.id !== id))
                }
                renderItem={(place) => (
                  <>
                    <input
                      type="text"
                      value={place.name}
                      onChange={(e) =>
                        setPlaces((prev) =>
                          prev.map((item) =>
                            item.id === place.id
                              ? { ...item, name: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Nombre del lugar (ej. Café de la esquina)"
                      maxLength={80}
                      className="w-full rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={place.description}
                      onChange={(e) =>
                        setPlaces((prev) =>
                          prev.map((item) =>
                            item.id === place.id
                              ? { ...item, description: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Descripción corta (ej. Donde nos vimos por primera vez)"
                      maxLength={160}
                      className="w-full rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                    />
                  </>
                )}
              />
            </SectionCard>

            {/* 6. Important Dates */}
            <SectionCard
              title="Fechas importantes"
              subtitle="Días que nunca olvidarán"
              icon={Calendar}
              badge={
                importantDates.length > 0 ? String(importantDates.length) : undefined
              }
              defaultOpen={false}
            >
              <DynamicList
                items={importantDates}
                addLabel="Agregar fecha"
                emptyMessage="Aún no agregas fechas importantes."
                onAdd={() =>
                  setImportantDates((prev) => [
                    ...prev,
                    { id: crypto.randomUUID(), title: '', date: '' },
                  ])
                }
                onRemove={(id) =>
                  setImportantDates((prev) => prev.filter((item) => item.id !== id))
                }
                renderItem={(item) => (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setImportantDates((prev) =>
                          prev.map((d) =>
                            d.id === item.id ? { ...d, title: e.target.value } : d
                          )
                        )
                      }
                      placeholder="Ej. Primer aniversario"
                      maxLength={80}
                      className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                    />
                    <input
                      type="date"
                      value={item.date}
                      onChange={(e) =>
                        setImportantDates((prev) =>
                          prev.map((d) =>
                            d.id === item.id ? { ...d, date: e.target.value } : d
                          )
                        )
                      }
                      className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-ink-700 focus:border-burgundy-400 focus:outline-none"
                    />
                  </div>
                )}
              />
            </SectionCard>

            {/* 7. Dreams & Wishes */}
            <SectionCard
              title="Sueños y deseos"
              subtitle="Cosas que quieren vivir juntos"
              icon={Sparkles}
              badge={dreams.length > 0 ? String(dreams.length) : undefined}
              defaultOpen={false}
            >
              <DynamicList
                items={dreams}
                addLabel="Agregar sueño"
                emptyMessage="Aún no agregas sueños o deseos."
                onAdd={() =>
                  setDreams((prev) => [
                    ...prev,
                    { id: crypto.randomUUID(), title: '' },
                  ])
                }
                onRemove={(id) =>
                  setDreams((prev) => prev.filter((item) => item.id !== id))
                }
                renderItem={(dream) => (
                  <input
                    type="text"
                    value={dream.title}
                    onChange={(e) =>
                      setDreams((prev) =>
                        prev.map((item) =>
                          item.id === dream.id
                            ? { ...item, title: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="Ej. Viajar juntos a Japón en primavera"
                    maxLength={140}
                    className="w-full rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
                  />
                )}
              />
            </SectionCard>

            {/* 8. Optional Password */}
            <SectionCard
              title="Privacidad"
              subtitle={
                isEditMode
                  ? 'Cambia o quita la contraseña de acceso'
                  : 'Protege la carta con una contraseña opcional'
              }
              icon={Lock}
              defaultOpen={false}
            >
              {isEditMode && editMeta?.is_protected && (
                <label className="flex items-center gap-2 text-xs text-ink-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={clearPassword}
                    onChange={(e) => {
                      setClearPassword(e.target.checked);
                      if (e.target.checked) setPassword('');
                    }}
                    className="rounded border-cream-300 text-burgundy-600 focus:ring-burgundy-400"
                  />
                  Quitar la contraseña actual (dejar acceso libre)
                </label>
              )}

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  disabled={clearPassword}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isEditMode
                      ? 'Nueva contraseña (déjalo vacío para mantener la actual)'
                      : 'Contraseña opcional (déjalo vacío para acceso libre)'
                  }
                  maxLength={64}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-cream-300 bg-white pl-3.5 pr-10 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </SectionCard>

            {/* Mobile bottom submit button */}
            <div className="pt-2 lg:hidden">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-burgundy-600 px-6 py-3.5 text-sm font-medium text-cream-50 shadow-sm hover:bg-burgundy-700 disabled:opacity-60 transition-colors"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {isEditMode ? 'Guardar cambios' : 'Guardar y generar link + QR'}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right Column: Live Preview */}
          <aside
            className={`lg:col-span-5 lg:sticky lg:top-24 space-y-3 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-ink-400">
                Vista previa en vivo
              </span>
              <span className="text-xs text-gold-600 font-medium">
                Tema: {LETTER_THEMES[theme].name}
              </span>
            </div>

            <LivePreview
              recipient={recipient}
              senderName={senderName}
              title={title}
              message={message}
              signature={signature}
              theme={theme}
              photos={photos}
              music={music}
              places={places}
              importantDates={importantDates}
              dreams={dreams}
            />
          </aside>
        </div>
      </main>

      {savedLetter && (
        <ShareSuccessModal
          slug={savedLetter.slug}
          recipient={savedLetter.recipient}
          isEditMode={isEditMode}
          onEdit={() => {
            const targetSlug = savedLetter.slug;
            const pwd = savedLetter.usedPassword;
            setSavedLetter(null);
            if (!isEditMode) {
              navigate(`/edit/${targetSlug}`, {
                state: { unlockedPassword: pwd },
              });
            }
          }}
          onCreateAnother={resetForm}
        />
      )}
    </div>
  );
}
