import { DEFAULT_READING_SETTINGS } from '@/constants/reading-settings';
import { READING_THEMES } from '@/constants/typography';
import { loadSettings, saveSettings as saveSettingsToStorage } from '@/services/storage/settings-storage';
import { ReadingSettings } from '@/types/reader';
import { create } from 'zustand';

interface SettingsState {
  settings: ReadingSettings;
  isLoaded: boolean;
  
  // Actions
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<ReadingSettings>) => Promise<void>;
  updateTheme: (themeName: 'light' | 'dark' | 'sepia' | 'night') => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_READING_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    try {
      const settings = await loadSettings();
      set({ settings, isLoaded: true });
    } catch (error) {
      console.error('Error loading settings:', error);
      set({ isLoaded: true });
    }
  },

  updateSettings: async (updates) => {
    const current = get().settings;
    const newSettings = { ...current, ...updates };
    
    set({ settings: newSettings });
    
    try {
      await saveSettingsToStorage(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      // Revert on error
      set({ settings: current });
    }
  },

  updateTheme: async (themeName) => {
    const theme = READING_THEMES[themeName];
    if (theme) {
      await get().updateSettings({
        theme: themeName,
        backgroundColor: theme.backgroundColor,
        textColor: theme.textColor,
      });
    }
  },

  resetSettings: async () => {
    set({ settings: DEFAULT_READING_SETTINGS });
    try {
      await saveSettingsToStorage(DEFAULT_READING_SETTINGS);
    } catch (error) {
      console.error('Error resetting settings:', error);
    }
  },
}));
