export type LetterTheme = 'classic' | 'bloom' | 'midnight' | 'romantic';

export type MusicSourceType = 'youtube' | 'audio';

export interface LetterPhoto {
  id: string;
  url: string;
  caption: string;
  date?: string;
  order: number;
}

export interface DraftPhoto {
  id: string;
  file?: File;
  previewUrl: string;
  caption: string;
  date: string;
  order: number;
}

export interface DraftMusic {
  type: MusicSourceType;
  url: string;
  file?: File;
  fileName?: string;
  title: string;
  artist: string;
}

export interface LetterPlace {
  id: string;
  name: string;
  description: string;
  date?: string;
  mapUrl?: string;
}

export interface LetterImportantDate {
  id: string;
  title: string;
  date: string;
  description?: string;
}

export interface LetterDream {
  id: string;
  title: string;
  description?: string;
}

export interface LetterMusic {
  type: MusicSourceType;
  url: string;
  title?: string;
  artist?: string;
}

export interface LetterContent {
  senderName: string;
  title: string;
  message: string;
  signature?: string;
  photos: LetterPhoto[];
  places: LetterPlace[];
  importantDates: LetterImportantDate[];
  dreams: LetterDream[];
  music?: LetterMusic | null;
}

export interface LetterMeta {
  id: string;
  slug: string;
  recipient: string;
  theme: LetterTheme;
  is_protected: boolean;
  created_at: string;
}

export interface LetterRecord {
  id: string;
  slug: string;
  recipient: string;
  content: LetterContent;
  theme: LetterTheme;
  created_at: string;
}

export interface CreateLetterPayload {
  slug: string;
  recipient: string;
  content: LetterContent;
  theme: LetterTheme;
  password?: string | null;
}

/**
 * Supabase Database schema definition for typed queries & RPCs.
 */
export interface Database {
  public: {
    Tables: {
      letters: {
        Row: {
          id: string;
          slug: string;
          recipient: string;
          content: LetterContent;
          theme: LetterTheme;
          password: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          recipient: string;
          content: LetterContent;
          theme?: LetterTheme;
          password?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          recipient?: string;
          content?: LetterContent;
          theme?: LetterTheme;
          password?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_letter_meta: {
        Args: {
          p_slug: string;
        };
        Returns: LetterMeta[];
      };
      get_letter_content: {
        Args: {
          p_slug: string;
          p_password?: string | null;
        };
        Returns: LetterRecord[];
      };
      update_letter: {
        Args: {
          p_slug: string;
          p_current_password?: string | null;
          p_recipient?: string | null;
          p_content?: LetterContent | null;
          p_theme?: LetterTheme | null;
          p_new_password?: string | null;
          p_clear_password?: boolean;
        };
        Returns: LetterRecord[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export const MAX_LETTER_PHOTOS = 10;
