import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2, Calendar } from 'lucide-react';
import { MAX_LETTER_PHOTOS, type DraftPhoto } from '@/lib/types';

interface PhotoUploaderProps {
  photos: DraftPhoto[];
  onChange: (photos: DraftPhoto[]) => void;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function PhotoUploader({ photos, onChange }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const remainingSlots = MAX_LETTER_PHOTOS - photos.length;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selectedFiles = Array.from(e.target.files ?? []);
    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > remainingSlots) {
      setError(`Solo puedes agregar ${remainingSlots} foto(s) más (máximo ${MAX_LETTER_PHOTOS}).`);
    }

    const filesToAdd = selectedFiles.slice(0, remainingSlots);
    const validPhotos: DraftPhoto[] = [];

    for (const file of filesToAdd) {
      if (!file.type.startsWith('image/')) {
        setError('Solo se permiten archivos de imagen (JPG, PNG, WebP, GIF).');
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(`"${file.name}" supera el límite de 5 MB.`);
        continue;
      }

      validPhotos.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        caption: '',
        date: '',
        order: photos.length + validPhotos.length,
      });
    }

    if (validPhotos.length > 0) {
      onChange([...photos, ...validPhotos]);
    }

    // Reset input so the same file can be selected again if removed
    e.target.value = '';
  };

  const handleUpdate = (id: string, field: 'caption' | 'date', value: string) => {
    onChange(
      photos.map((photo) => (photo.id === id ? { ...photo, [field]: value } : photo))
    );
  };

  const handleRemove = (id: string) => {
    const target = photos.find((p) => p.id === id);
    if (target?.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }

    const updated = photos
      .filter((p) => p.id !== id)
      .map((p, index) => ({ ...p, order: index }));
    onChange(updated);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-400">
          {photos.length} de {MAX_LETTER_PHOTOS} fotos seleccionadas (máx. 5 MB c/u)
        </p>
        <button
          type="button"
          disabled={remainingSlots <= 0}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full border border-burgundy-200 bg-burgundy-50 px-4 py-2 text-xs font-medium text-burgundy-700 hover:bg-burgundy-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ImagePlus className="h-4 w-4" />
          Agregar fotos
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-burgundy-50 border border-burgundy-200 px-3 py-2 text-xs text-burgundy-700">
          {error}
        </p>
      )}

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50/50 py-8 px-4 text-center hover:border-burgundy-300 hover:bg-cream-100/50 transition-colors"
        >
          <ImagePlus className="mx-auto h-7 w-7 text-gold-500 mb-2" />
          <p className="text-sm font-medium text-ink-700">
            Sube tus recuerdos favoritos
          </p>
          <p className="text-xs text-ink-400 mt-1">
            JPG, PNG o WebP · Hasta {MAX_LETTER_PHOTOS} fotos
          </p>
        </button>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="group rounded-xl border border-cream-300/80 bg-cream-50/60 p-2.5 space-y-2"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-cream-200">
                <img
                  src={photo.previewUrl}
                  alt={photo.caption || `Foto ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-ink-900/65 px-2 py-0.5 text-[10px] font-medium text-cream-50">
                  #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(photo.id)}
                  aria-label="Eliminar foto"
                  className="absolute top-2 right-2 rounded-full bg-white/90 p-1.5 text-burgundy-600 shadow-sm hover:bg-burgundy-600 hover:text-white transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <input
                type="text"
                value={photo.caption}
                onChange={(e) => handleUpdate(photo.id, 'caption', e.target.value)}
                placeholder="Descripción o recuerdo (opcional)"
                maxLength={140}
                className="w-full rounded-lg border border-cream-300 bg-white px-2.5 py-1.5 text-xs text-ink-800 placeholder:text-ink-400 focus:border-burgundy-400 focus:outline-none"
              />

              <div className="relative flex items-center">
                <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-400" />
                <input
                  type="date"
                  value={photo.date}
                  onChange={(e) => handleUpdate(photo.id, 'date', e.target.value)}
                  className="w-full rounded-lg border border-cream-300 bg-white pl-8 pr-2.5 py-1.5 text-xs text-ink-600 focus:border-burgundy-400 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
