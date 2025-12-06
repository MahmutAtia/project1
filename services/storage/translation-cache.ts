import { TranslationEntry } from '@/types/translation';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = '@translation_cache';
const MAX_CACHE_SIZE = 1000;
const CACHE_EXPIRY = 30 * 24 * 60 * 60 * 1000; // 30 days

export const getCachedTranslation = async (
  word: string,
  fromLang: string,
  toLang: string
): Promise<TranslationEntry | null> => {
  try {
    const cache = await AsyncStorage.getItem(CACHE_KEY);
    if (!cache) return null;

    const entries: TranslationEntry[] = JSON.parse(cache);
    const entry = entries.find(
      (e) => 
        e.word.toLowerCase() === word.toLowerCase() && 
        e.fromLang === fromLang && 
        e.toLang === toLang
    );

    if (entry && Date.now() - entry.timestamp < CACHE_EXPIRY) {
      return entry;
    }
    return null;
  } catch (error) {
    console.error('Failed to get cached translation:', error);
    return null;
  }
};

export const cacheTranslation = async (entry: TranslationEntry): Promise<void> => {
  try {
    const cache = await AsyncStorage.getItem(CACHE_KEY);
    let entries: TranslationEntry[] = cache ? JSON.parse(cache) : [];

    // Remove old entry if exists
    entries = entries.filter((e) => e.word.toLowerCase() !== entry.word.toLowerCase());

    // Add new entry at the beginning
    entries.unshift(entry);

    // Limit cache size
    if (entries.length > MAX_CACHE_SIZE) {
      entries = entries.slice(0, MAX_CACHE_SIZE);
    }

    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error('Failed to cache translation:', error);
  }
};

export const clearTranslationCache = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Failed to clear translation cache:', error);
  }
};
