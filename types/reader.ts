export interface ReadingProgress {
  bookId: string;
  currentPage: number;
  scrollPosition: number;
  lastReadDate: number;
  totalTimeSpent: number; // in seconds
  completionPercentage: number;
}

export interface ReadingSettings {
  // Typography
  fontFamily: 'Merriweather' | 'System';
  fontSize: number; // 12-24
  lineHeight: number; // 1.4-2.0
  letterSpacing: number; // 0-2
  
  // Theme
  theme: 'light' | 'dark' | 'sepia' | 'night';
  backgroundColor: string;
  textColor: string;
  
  // Reading preferences
  pageTransition: 'slide' | 'fade' | 'curl';
  tapToTurnPage: boolean;
  brightness: number; // 0-1
  marginsHorizontal: number;
  marginsVertical: number;
  
  // Language
  translationLanguage: string; // 'en', 'es', 'fr', etc.
  
  // AI
  aiProvider: 'gemini' | 'openai';
  aiModel: string;
}

export interface TextSelection {
  text: string;
  startIndex: number;
  endIndex: number;
  pageNumber: number;
}

export interface ReadingTheme {
  name: string;
  backgroundColor: string;
  textColor: string;
  highlightColor: string;
}
