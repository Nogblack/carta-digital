import type { LetterTheme } from '@/lib/types';

export interface ThemePalette {
  id: LetterTheme;
  name: string;
  description: string;
  swatches: [string, string, string];
  pageBg: string;
  textureClass: string;
  cardBg: string;
  cardBorder: string;
  surfaceBg: string;
  innerFrame: string;
  accentText: string;
  bodyText: string;
  mutedText: string;
  kickerText: string;
  badgeBg: string;
  dividerLine: string;
  dividerIcon: string;
  sealBg: string;
  sealRing: string;
  envelopeBody: string;
  envelopeFlap: string;
  envelopePocket: string;
  innerSheetBg: string;
  buttonBg: string;
  outlineButtonBg: string;
  inputBg: string;
}

export const LETTER_THEMES: Record<LetterTheme, ThemePalette> = {
  classic: {
    id: 'classic',
    name: 'Clásico',
    description: 'Crema, burdeos y dorado',
    swatches: ['#FDFBF7', '#652236', '#C9A96E'],
    pageBg: 'bg-cream-50 text-ink-800',
    textureClass: 'paper-texture',
    cardBg: 'bg-white/95',
    cardBorder: 'border-cream-300/90',
    surfaceBg: 'bg-cream-50/90 border-cream-200',
    innerFrame: 'border-gold-300/30',
    accentText: 'text-burgundy-700',
    bodyText: 'text-ink-800',
    mutedText: 'text-ink-400',
    kickerText: 'text-gold-600',
    badgeBg: 'bg-burgundy-50 text-burgundy-700 border-burgundy-200/80',
    dividerLine: 'via-gold-400/60',
    dividerIcon: 'text-gold-500',
    sealBg: 'bg-burgundy-600 text-cream-50',
    sealRing: 'ring-gold-400/50',
    envelopeBody: 'bg-cream-100 border-cream-300',
    envelopeFlap: 'bg-cream-200',
    envelopePocket: 'bg-cream-50',
    innerSheetBg: 'bg-white border-cream-200',
    buttonBg: 'bg-burgundy-600 hover:bg-burgundy-700 text-cream-50',
    outlineButtonBg:
      'border-cream-300 bg-white/85 text-ink-600 hover:text-burgundy-700 hover:border-burgundy-300',
    inputBg: 'border-cream-300 bg-white text-ink-800 placeholder:text-ink-400',
  },
  bloom: {
    id: 'bloom',
    name: 'Bloom',
    description: 'Rosa suave y papel marfil',
    swatches: ['#FAF2F4', '#A6546A', '#E4C1CB'],
    pageBg: 'bg-burgundy-50/60 text-ink-800',
    textureClass: 'paper-texture',
    cardBg: 'bg-white/95',
    cardBorder: 'border-burgundy-200/80',
    surfaceBg: 'bg-burgundy-50/50 border-burgundy-200/60',
    innerFrame: 'border-burgundy-200/40',
    accentText: 'text-burgundy-600',
    bodyText: 'text-ink-800',
    mutedText: 'text-ink-400',
    kickerText: 'text-burgundy-400',
    badgeBg: 'bg-cream-100 text-burgundy-600 border-burgundy-200/70',
    dividerLine: 'via-burgundy-200/80',
    dividerIcon: 'text-burgundy-400',
    sealBg: 'bg-burgundy-400 text-white',
    sealRing: 'ring-burgundy-200',
    envelopeBody: 'bg-burgundy-50 border-burgundy-200',
    envelopeFlap: 'bg-burgundy-100',
    envelopePocket: 'bg-white',
    innerSheetBg: 'bg-white border-burgundy-100',
    buttonBg: 'bg-burgundy-500 hover:bg-burgundy-600 text-white',
    outlineButtonBg:
      'border-burgundy-200 bg-white/85 text-burgundy-700 hover:border-burgundy-400',
    inputBg: 'border-burgundy-200 bg-white text-ink-800 placeholder:text-ink-400',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    description: 'Nocturno, dorado y plateado',
    swatches: ['#0B0E17', '#161C2E', '#DFC99B'],
    pageBg: 'bg-[#0B0E17] text-[#EDE9E0]',
    textureClass: 'midnight-stars',
    cardBg: 'bg-[#131826]/95',
    cardBorder: 'border-[#2B344E]',
    surfaceBg: 'bg-[#1A2133] border-[#2D3752]',
    innerFrame: 'border-[#DFC99B]/20',
    accentText: 'text-[#DFC99B]',
    bodyText: 'text-[#E7E2D8]',
    mutedText: 'text-[#9CA3B8]',
    kickerText: 'text-[#C9A96E]',
    badgeBg: 'bg-[#182034] text-[#DFC99B] border-[#364160]',
    dividerLine: 'via-[#DFC99B]/45',
    dividerIcon: 'text-[#DFC99B]',
    sealBg: 'bg-gradient-to-br from-[#C9A96E] to-[#8E6F3A] text-[#0B0E17]',
    sealRing: 'ring-[#DFC99B]/35',
    envelopeBody: 'bg-[#151B2B] border-[#2E3854]',
    envelopeFlap: 'bg-[#1D253B]',
    envelopePocket: 'bg-[#111624]',
    innerSheetBg: 'bg-[#1A2133] border-[#2E3854]',
    buttonBg: 'bg-[#C9A96E] hover:bg-[#DFC99B] text-[#0B0E17]',
    outlineButtonBg:
      'border-[#2E3854] bg-[#151B2B]/90 text-[#DFC99B] hover:border-[#C9A96E]',
    inputBg:
      'border-[#2E3854] bg-[#0F1422] text-[#EDE9E0] placeholder:text-[#7D859E]',
  },
  romantic: {
    id: 'romantic',
    name: 'Romantic',
    description: 'Carmesí suave, rosa y crema',
    swatches: ['#FDF0F3', '#9E1B42', '#D4A373'],
    pageBg: 'bg-[#FDF0F3] text-ink-800',
    textureClass: 'romantic-petals',
    cardBg: 'bg-[#FFF9FA]/95',
    cardBorder: 'border-[#E9BAC6]',
    surfaceBg: 'bg-[#FDF2F5] border-[#F0CCD5]',
    innerFrame: 'border-[#D98299]/30',
    accentText: 'text-[#9E1B42]',
    bodyText: 'text-ink-800',
    mutedText: 'text-[#7A5660]',
    kickerText: 'text-[#B84060]',
    badgeBg: 'bg-[#FCE4EA] text-[#9E1B42] border-[#E9BAC6]',
    dividerLine: 'via-[#D98299]/65',
    dividerIcon: 'text-[#B84060]',
    sealBg: 'bg-[#9E1B42] text-cream-50',
    sealRing: 'ring-[#E9BAC6]',
    envelopeBody: 'bg-[#FADEE5] border-[#E5AEBC]',
    envelopeFlap: 'bg-[#F5CBD6]',
    envelopePocket: 'bg-[#FFF7F9]',
    innerSheetBg: 'bg-[#FFF9FA] border-[#F0CCD5]',
    buttonBg: 'bg-[#9E1B42] hover:bg-[#7E1433] text-cream-50',
    outlineButtonBg:
      'border-[#E5AEBC] bg-white/90 text-[#9E1B42] hover:border-[#9E1B42]',
    inputBg: 'border-[#E5AEBC] bg-white text-ink-800 placeholder:text-ink-400',
  },
};

export const THEME_LIST: ThemePalette[] = Object.values(LETTER_THEMES);
