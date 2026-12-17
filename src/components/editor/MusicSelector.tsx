import { useRef, useState, type ChangeEvent } from 'react';
import { Music, Upload, Youtube, X } from 'lucide-react';
import type { DraftMusic, MusicSourceType } from '@/lib/types';
import { isValidYouTubeUrl } from '@/utils/youtube';

interface MusicSelectorProps {
  music: DraftMusic | null;
  onChange: (music: DraftMusic | null) => void;
}

const MAX_AUDIO_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const EMPTY_MUSIC: DraftMusic = {
  type: 'youtube',
  url: '',
  title: '',
  artist: '',
};

export function MusicSelector({ music, onChange }: MusicSelectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const current = music ?? EMPTY_MUSIC;

  const handleTypeSwitch = (type: MusicSourceType) => {
    setError(null);
    if (current.url.startsWith('blob:')) {
      URL.revokeObjectURL(current.url);
    }
    onChange({
      type,
      url: '',
      file: undefined,
      fileName: undefined,
      title: current.title,
      artist: current.artist,
    });
  };

  const handleAudioFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      setError('Selecciona un archivo de audio válido (MP3, WAV, OGG, M4A).');
      return;
    }

    if (file.size > MAX_AUDIO_SIZE_BYTES) {
      setError('El archivo de audio no debe superar los 10 MB.');
      return;
    }

    if (current.url.startsWith('blob:')) {
      URL.revokeObjectURL(current.url);
    }

    onChange({
      ...current,
      type: 'audio',
      file,
      fileName: file.name,
      url: URL.createObjectURL(file),
      title: current.title || file.name.replace(/\.[^/.]+$/, ''),
    });

    e.target.value = '';
  };

  const handleClear = () => {
    setError(null);
    if (current.url.startsWith('blob:')) {
      URL.revokeObjectURL(current.url);
    }
    onChange(null);
  };

  const youtubeInvalid =
    current.type === 'youtube' &&
    current.url.trim().length > 0 &&
    !isValidYouTubeUrl(current.url);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-cream-100 p-1 border border-cream-300/70">
          <button
            type="button"
            onClick={() => handleTypeSwitch('youtube')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              current.type === 'youtube'
                ? 'bg-white text-burgundy-700 shadow-sm'
                : 'text-ink-400 hover:text-ink-700'
            }`}
          >
            <Youtube className="h-3.5 w-3.5" />
            YouTube
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('audio')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              current.type === 'audio'
                ? 'bg-white text-burgundy-700 shadow-sm'
                : 'text-ink-400 hover:text-ink-700'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Archivo de audio
          </button>
        </div>

        {(current.url || current.title || current.artist) && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-xs text-ink-400 hover:text-burgundy-600 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Quitar canción
          </button>
        )}
      </div>

      {current.type === 'youtube' ? (
        <div className="space-y-1.5">
          <input
            type="url"
            value={current.url}
            onChange={(e) => onChange({ ...current, url: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
          />
          {youtubeInvalid && (
            <p className="text-xs text-burgundy-600">
              Ingresa una URL válida de YouTube (youtube.com o youtu.be).
            </p>
          )}
        </div>
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/webm,audio/x-m4a"
            onChange={handleAudioFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-cream-300 bg-cream-50/70 px-4 py-3 text-xs font-medium text-ink-600 hover:border-burgundy-300 hover:bg-cream-100/70 transition-colors"
          >
            <Music className="h-4 w-4 text-burgundy-500" />
            {current.fileName ? `Archivo: ${current.fileName}` : 'Subir MP3, WAV, OGG o M4A (máx. 10 MB)'}
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-burgundy-600">{error}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={current.title}
          onChange={(e) => onChange({ ...current, title: e.target.value })}
          placeholder="Nombre de la canción (opcional)"
          maxLength={80}
          className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
        />
        <input
          type="text"
          value={current.artist}
          onChange={(e) => onChange({ ...current, artist: e.target.value })}
          placeholder="Artista (opcional)"
          maxLength={80}
          className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
        />
      </div>
    </div>
  );
}
