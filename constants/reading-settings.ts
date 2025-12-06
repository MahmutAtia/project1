import { ReadingSettings } from '@/types/reader';
import { READING_THEMES } from './typography';

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  // Typography
  fontFamily: 'Merriweather',
  fontSize: 16,
  lineHeight: 1.6,
  letterSpacing: 0,
  
  // Theme
  theme: 'light',
  backgroundColor: READING_THEMES.light.backgroundColor,
  textColor: READING_THEMES.light.textColor,
  
  // Reading preferences
  pageTransition: 'slide',
  tapToTurnPage: true,
  brightness: 1,
  marginsHorizontal: 24,
  marginsVertical: 40,
  
  // Language
  translationLanguage: 'en',
  
  // AI
  aiProvider: 'gemini',
  aiModel: 'gemini-pro',
};

export const FONT_SIZE_RANGE = {
  min: 12,
  max: 28,
  default: 16,
};

export const LINE_HEIGHT_RANGE = {
  min: 1.2,
  max: 2.2,
  default: 1.6,
};
