import { getReadingProgress, saveReadingProgress } from '@/services/storage/database';
import { Book, ReadingProgress, TextSelection } from '@/types';
import { create } from 'zustand';

interface ReaderState {
  // Current reading session
  currentBook: Book | null;
  currentPage: number;
  scrollPosition: number;
  totalPages: number;
  
  // Text selection
  selectedText: TextSelection | null;
  
  // Reading progress
  progress: ReadingProgress | null;
  
  // UI state
  isMenuVisible: boolean;
  
  // Actions
  setCurrentBook: (book: Book | null) => void;
  setCurrentPage: (page: number) => void;
  setScrollPosition: (position: number) => void;
  setTotalPages: (pages: number) => void;
  setSelectedText: (selection: TextSelection | null) => void;
  setMenuVisible: (visible: boolean) => void;
  
  // Progress actions
  loadProgress: (bookId: string) => Promise<void>;
  saveProgress: () => Promise<void>;
  updateProgress: (updates: Partial<ReadingProgress>) => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  currentBook: null,
  currentPage: 0,
  scrollPosition: 0,
  totalPages: 0,
  selectedText: null,
  progress: null,
  isMenuVisible: false,
};

export const useReaderStore = create<ReaderState>((set, get) => ({
  ...initialState,

  setCurrentBook: (book) => set({ currentBook: book }),
  
  setCurrentPage: (page) => {
    set({ currentPage: page });
    // Auto-save progress when page changes
    const state = get();
    if (state.currentBook) {
      state.updateProgress({ currentPage: page });
    }
  },
  
  setScrollPosition: (position) => set({ scrollPosition: position }),
  
  setTotalPages: (pages) => set({ totalPages: pages }),
  
  setSelectedText: (selection) => set({ selectedText: selection }),
  
  setMenuVisible: (visible) => set({ isMenuVisible: visible }),

  loadProgress: async (bookId: string) => {
    try {
      const progress = await getReadingProgress(bookId);
      if (progress) {
        set({
          progress,
          currentPage: progress.currentPage,
          scrollPosition: progress.scrollPosition,
        });
      } else {
        // Create new progress
        const newProgress: ReadingProgress = {
          bookId,
          currentPage: 0,
          scrollPosition: 0,
          lastReadDate: Date.now(),
          totalTimeSpent: 0,
          completionPercentage: 0,
        };
        set({ progress: newProgress });
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  },

  saveProgress: async () => {
    const { progress, currentBook } = get();
    if (progress && currentBook) {
      try {
        await saveReadingProgress(progress);
      } catch (error) {
        console.error('Error saving progress:', error);
      }
    }
  },

  updateProgress: (updates) => {
    set((state) => ({
      progress: state.progress
        ? { ...state.progress, ...updates, lastReadDate: Date.now() }
        : null,
    }));
  },

  reset: () => set(initialState),
}));
