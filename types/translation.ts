export interface TranslationEntry {
  word: string;
  translation: string;
  fromLang: string;
  toLang: string;
  timestamp: number;
  pronunciation?: string;
  definitions?: string[];
  examples?: string[];
}

export interface TranslationRequest {
  text: string;
  fromLang: string;
  toLang: string;
}

export interface TranslationResponse {
  translatedText: string;
  detectedLanguage?: string;
  pronunciation?: string;
  definitions?: string[];
  examples?: string[];
}
