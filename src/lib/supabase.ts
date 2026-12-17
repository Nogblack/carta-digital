import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Carta Digital] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Check your .env file.'
  );
}

export const supabase = createClient<Database>(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-anon-key'
);

export const LETTER_PHOTOS_BUCKET = 'letter-photos';
export const LETTER_AUDIO_BUCKET = 'letter-audio';

/**
 * Uploads a photo file to the public letter-photos bucket and returns its public URL.
 */
export async function uploadLetterPhoto(file: File, letterSlug: string): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const safeName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${letterSlug}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(LETTER_PHOTOS_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Failed to upload photo: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(LETTER_PHOTOS_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/**
 * Uploads an audio file to the public letter-audio bucket and returns its public URL.
 */
export async function uploadLetterAudio(file: File, letterSlug: string): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() ?? 'mp3';
  const safeName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `${letterSlug}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(LETTER_AUDIO_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Failed to upload audio: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(LETTER_AUDIO_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}
