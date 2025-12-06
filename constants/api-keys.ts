// API Configuration
export const API_CONFIG = {
  // Translation APIs
  GOOGLE_TRANSLATE_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY || '',
  
  // AI APIs
  GEMINI_API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',
  
  // API Endpoints
  GOOGLE_TRANSLATE_ENDPOINT: 'https://translation.googleapis.com/language/translate/v2',
  GEMINI_ENDPOINT: 'https://generativelanguage.googleapis.com/v1beta/models',
  OPENAI_ENDPOINT: 'https://api.openai.com/v1/chat/completions',
};

// OCR Configuration
export const GOOGLE_CLOUD_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY || '';

export const OCR_CONFIG = {
  MAX_PAGES_PER_BATCH: 10,
  PROCESSING_TIMEOUT: 30000, // 30 seconds
};
