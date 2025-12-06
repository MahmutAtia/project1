import { DEFAULT_READING_SETTINGS } from '@/constants/reading-settings';
import { ReadingSettings } from '@/types/reader';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = '@reading_settings';

export const loadSettings = async (): Promise<ReadingSettings> => {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_READING_SETTINGS, ...parsed };
    }
    return DEFAULT_READING_SETTINGS;
  } catch (error) {
    console.error('Failed to load settings:', error);
    return DEFAULT_READING_SETTINGS;
  }
};

export const saveSettings = async (settings: Partial<ReadingSettings>): Promise<void> => {
  try {
    const current = await loadSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save settings:', error);
    throw error;
  }
};

export const resetSettings = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_READING_SETTINGS));
  } catch (error) {
    console.error('Failed to reset settings:', error);
    throw error;
  }
};
