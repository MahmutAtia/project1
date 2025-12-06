import { useReaderStore } from '@/store/reader';
import { useEffect, useRef } from 'react';

export const useBookReader = (bookId: string) => {
  const {
    currentBook,
    currentPage,
    scrollPosition,
    totalPages,
    progress,
    loadProgress,
    saveProgress,
    updateProgress,
  } = useReaderStore();

  const readingStartTime = useRef<number>(Date.now());

  useEffect(() => {
    // Load progress when book changes
    if (bookId) {
      loadProgress(bookId);
    }

    // Start reading timer
    readingStartTime.current = Date.now();

    // Save progress on unmount
    return () => {
      const readingTime = Math.floor((Date.now() - readingStartTime.current) / 1000);
      if (readingTime > 0) {
        updateProgress({ totalTimeSpent: (progress?.totalTimeSpent || 0) + readingTime });
      }
      saveProgress();
    };
  }, [bookId]);

  useEffect(() => {
    // Update completion percentage when page changes
    if (totalPages > 0) {
      const percentage = ((currentPage + 1) / totalPages) * 100;
      updateProgress({ completionPercentage: Math.min(percentage, 100) });
    }
  }, [currentPage, totalPages]);

  // Auto-save progress periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const readingTime = Math.floor((Date.now() - readingStartTime.current) / 1000);
      if (readingTime > 0) {
        updateProgress({ totalTimeSpent: (progress?.totalTimeSpent || 0) + readingTime });
        readingStartTime.current = Date.now();
      }
      saveProgress();
    }, 30000); // Save every 30 seconds

    return () => clearInterval(interval);
  }, [progress]);

  return {
    currentBook,
    currentPage,
    scrollPosition,
    totalPages,
    progress,
  };
};
