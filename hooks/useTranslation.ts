import { translateText } from '@/services/translation/translation-api';
import { useSettingsStore } from '@/store/settings';
import { TranslationResponse } from '@/types/translation';
import { useState } from 'react';

export const useTranslation = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [translation, setTranslation] = useState<TranslationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const { settings } = useSettingsStore();

  const translate = async (text: string, fromLang: string = 'auto') => {
    setIsTranslating(true);
    setError(null);
    
    try {
      const result = await translateText(text, fromLang, settings.translationLanguage);
      setTranslation(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed';
      setError(errorMessage);
      console.error('Translation error:', err);
      return null;
    } finally {
      setIsTranslating(false);
    }
  };

  const clear = () => {
    setTranslation(null);
    setError(null);
  };

  return {
    translate,
    clear,
    translation,
    isTranslating,
    error,
  };
};
