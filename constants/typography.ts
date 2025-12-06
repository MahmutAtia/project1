import { ReadingTheme } from '@/types/reader';

export const READING_THEMES: Record<string, ReadingTheme> = {
  light: {
    name: 'Light',
    backgroundColor: '#FFFFFF',
    textColor: '#1A1A1A',
    highlightColor: '#FFD700',
  },
  dark: {
    name: 'Dark',
    backgroundColor: '#1A1A1A',
    textColor: '#E5E5E5',
    highlightColor: '#4A90E2',
  },
  sepia: {
    name: 'Sepia',
    backgroundColor: '#F4ECD8',
    textColor: '#5B4636',
    highlightColor: '#D4AF37',
  },
  night: {
    name: 'Night',
    backgroundColor: '#0D1117',
    textColor: '#C9D1D9',
    highlightColor: '#58A6FF',
  },
};

export const FONT_FAMILIES = {
  merriweather: 'Merriweather_400Regular',
  merriweatherBold: 'Merriweather_700Bold',
  system: 'System',
};
