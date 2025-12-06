/**
 * Extract a word at a specific position in text
 */
export const getWordAtPosition = (text: string, position: number): string | null => {
  if (position < 0 || position >= text.length) return null;

  // Find word boundaries
  let start = position;
  let end = position;

  // Move start backward to beginning of word
  while (start > 0 && /\w/.test(text[start - 1])) {
    start--;
  }

  // Move end forward to end of word
  while (end < text.length && /\w/.test(text[end])) {
    end++;
  }

  const word = text.substring(start, end);
  return word.length > 0 ? word : null;
};

/**
 * Get the position range of a word in text
 */
export const getWordRange = (text: string, position: number): { start: number; end: number } | null => {
  if (position < 0 || position >= text.length) return null;

  let start = position;
  let end = position;

  while (start > 0 && /\w/.test(text[start - 1])) {
    start--;
  }

  while (end < text.length && /\w/.test(text[end])) {
    end++;
  }

  return { start, end };
};

/**
 * Count words in text
 */
export const countWords = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

/**
 * Estimate reading time in minutes
 */
export const estimateReadingTime = (wordCount: number, wordsPerMinute: number = 200): number => {
  return Math.ceil(wordCount / wordsPerMinute);
};

/**
 * Split text into sentences
 */
export const splitIntoSentences = (text: string): string[] => {
  return text.match(/[^.!?]+[.!?]+/g) || [text];
};

/**
 * Split text into paragraphs
 */
export const splitIntoParagraphs = (text: string): string[] => {
  return text.split(/\n\n+/).filter(p => p.trim().length > 0);
};

/**
 * Clean text (remove extra whitespace, etc.)
 */
export const cleanText = (text: string): string => {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();
};

/**
 * Highlight a substring in text
 */
export const highlightText = (
  text: string,
  start: number,
  end: number,
  highlightColor: string = '#FFD700'
): string => {
  const before = text.substring(0, start);
  const highlight = text.substring(start, end);
  const after = text.substring(end);
  
  return `${before}<mark style="background-color: ${highlightColor}">${highlight}</mark>${after}`;
};
