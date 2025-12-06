import { ReadingSettings } from '@/types/reader';
import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export interface PageInfo {
  pageNumber: number;
  startIndex: number;
  endIndex: number;
  text: string;
}

/**
 * Calculate how many characters fit in one page based on settings
 */
export const calculateCharsPerPage = (settings: ReadingSettings): number => {
  const {
    fontSize,
    lineHeight,
    marginsHorizontal,
    marginsVertical,
  } = settings;

  // Available width and height
  const availableWidth = screenWidth - (marginsHorizontal * 2);
  const availableHeight = screenHeight - (marginsVertical * 2);

  // Approximate chars per line (rough estimate)
  const charsPerLine = Math.floor(availableWidth / (fontSize * 0.5));

  // Lines per page
  const lineHeightPx = fontSize * lineHeight;
  const linesPerPage = Math.floor(availableHeight / lineHeightPx);

  return charsPerLine * linesPerPage;
};

/**
 * Paginate text content
 */
export const paginateText = (
  text: string,
  settings: ReadingSettings
): PageInfo[] => {
  const charsPerPage = calculateCharsPerPage(settings);
  const pages: PageInfo[] = [];
  
  let currentIndex = 0;
  let pageNumber = 0;

  while (currentIndex < text.length) {
    const endIndex = Math.min(currentIndex + charsPerPage, text.length);
    
    // Try to break at word boundary
    let adjustedEndIndex = endIndex;
    if (endIndex < text.length) {
      // Look back for the last space
      while (adjustedEndIndex > currentIndex && text[adjustedEndIndex] !== ' ') {
        adjustedEndIndex--;
      }
      
      // If we couldn't find a space, use the original end
      if (adjustedEndIndex === currentIndex) {
        adjustedEndIndex = endIndex;
      }
    }

    pages.push({
      pageNumber,
      startIndex: currentIndex,
      endIndex: adjustedEndIndex,
      text: text.substring(currentIndex, adjustedEndIndex).trim(),
    });

    currentIndex = adjustedEndIndex;
    pageNumber++;
  }

  return pages;
};

/**
 * Get specific page from paginated content
 */
export const getPage = (
  text: string,
  pageNumber: number,
  settings: ReadingSettings
): PageInfo | null => {
  const pages = paginateText(text, settings);
  return pages[pageNumber] || null;
};

/**
 * Calculate total pages for given text
 */
export const calculateTotalPages = (
  text: string,
  settings: ReadingSettings
): number => {
  return paginateText(text, settings).length;
};

/**
 * Find which page contains a specific character index
 */
export const findPageForIndex = (
  text: string,
  charIndex: number,
  settings: ReadingSettings
): number => {
  const pages = paginateText(text, settings);
  
  for (let i = 0; i < pages.length; i++) {
    if (charIndex >= pages[i].startIndex && charIndex < pages[i].endIndex) {
      return i;
    }
  }
  
  return 0;
};
