# 🔧 Developer Cheat Sheet

## Common Tasks

### Adding a New Book Programmatically

```typescript
import { addBook } from '@/services/storage/database';
import { useBooksStore } from '@/store/books';

// Create book
const newBook: Book = {
  id: Date.now().toString(),
  title: 'My Book',
  author: 'Author Name',
  totalPages: 100,
  addedDate: Date.now(),
  fileSize: 1024,
  language: 'en',
};

// Add to database
await addBook(newBook);

// Update store
useBooksStore.getState().addBook(newBook);
```

### Adding Book Content

```typescript
import { addBookContent } from '@/services/storage/database';

// Add page content
const content: BookContent = {
  id: `${bookId}-page-${pageNumber}`,
  bookId: 'book-123',
  pageNumber: 0,
  content: 'This is the page text...',
  wordCount: 150,
};

await addBookContent(content);
```

### Changing Reading Settings

```typescript
import { useSettingsStore } from '@/store/settings';

// In a component
const { updateSettings } = useSettingsStore();

// Update font size
updateSettings({ fontSize: 20 });

// Update theme
updateSettings({
  theme: 'dark',
  backgroundColor: '#1A1A1A',
  textColor: '#E5E5E5',
});
```

### Translating Text

```typescript
import { useTranslation } from '@/hooks/useTranslation';

// In a component
const { translate, translation, isTranslating } = useTranslation();

// Translate a word
await translate('hello', 'en');

// translation now contains:
// {
//   translatedText: '...',
//   pronunciation: '...',
//   definitions: [...],
// }
```

### Using AI Assistant

```typescript
import { useAIAssistant } from '@/hooks/useAIAssistant';

// In a component
const { explain, summarize, response } = useAIAssistant();

// Explain text
await explain('Complex paragraph...', 'Book context...');

// Summarize text
await summarize('Long text to summarize...');

// response now contains AI result
```

### Reading Progress

```typescript
import { useReaderStore } from '@/store/reader';

// In a component
const { currentPage, setCurrentPage, saveProgress } = useReaderStore();

// Change page
setCurrentPage(5);

// Manual save
await saveProgress();
```

## File Locations Quick Reference

### Need to modify...

**A screen UI:**
- `app/(tabs)/index.tsx` - Library
- `app/(tabs)/explore.tsx` - Reader
- `app/(tabs)/settings.tsx` - Settings

**A type definition:**
- `types/book.ts`
- `types/reader.ts`
- `types/translation.ts`
- `types/ai.ts`

**App settings:**
- `constants/reading-settings.ts` - Defaults
- `constants/typography.ts` - Themes & fonts
- `constants/api-keys.ts` - API config

**Database operations:**
- `services/storage/database.ts` - SQLite
- `services/storage/settings-storage.ts` - AsyncStorage
- `services/storage/translation-cache.ts` - Cache

**Business logic:**
- `services/translation/translation-api.ts`
- `services/ai/gemini-client.ts`
- `services/ai/prompt-templates.ts`

**State management:**
- `store/books.ts` - Library state
- `store/reader.ts` - Reading state
- `store/settings.ts` - Settings state

**Custom hooks:**
- `hooks/useBookReader.ts`
- `hooks/useTranslation.ts`
- `hooks/useAIAssistant.ts`
- `hooks/useTextSelection.ts`

## Database Queries

### Get all books
```typescript
import { getAllBooks } from '@/services/storage/database';
const books = await getAllBooks();
```

### Get single book
```typescript
import { getBook } from '@/services/storage/database';
const book = await getBook('book-id');
```

### Get book page
```typescript
import { getBookPage } from '@/services/storage/database';
const page = await getBookPage('book-id', 5);
```

### Save reading progress
```typescript
import { saveReadingProgress } from '@/services/storage/database';

await saveReadingProgress({
  bookId: 'book-123',
  currentPage: 10,
  scrollPosition: 0.5,
  lastReadDate: Date.now(),
  totalTimeSpent: 3600,
  completionPercentage: 25,
});
```

## Adding a New Theme

```typescript
// In constants/typography.ts

export const READING_THEMES = {
  // ...existing themes
  
  ocean: {
    name: 'Ocean',
    backgroundColor: '#0A1929',
    textColor: '#B2BAC2',
    highlightColor: '#0288D1',
  },
};
```

Then use it:
```typescript
updateTheme('ocean');
```

## Text Processing Utilities

### Extract word at position
```typescript
import { getWordAtPosition } from '@/utils/text-processing';

const word = getWordAtPosition('Hello world', 3);
// Returns: 'Hello'
```

### Count words
```typescript
import { countWords } from '@/utils/text-processing';

const count = countWords('This is a sentence');
// Returns: 4
```

### Split into paragraphs
```typescript
import { splitIntoParagraphs } from '@/utils/text-processing';

const paragraphs = splitIntoParagraphs(longText);
// Returns: ['Para 1', 'Para 2', ...]
```

## Pagination Utilities

### Calculate total pages
```typescript
import { calculateTotalPages } from '@/utils/pagination';
import { useSettingsStore } from '@/store/settings';

const { settings } = useSettingsStore();
const totalPages = calculateTotalPages(bookText, settings);
```

### Get specific page
```typescript
import { getPage } from '@/utils/pagination';

const pageInfo = getPage(bookText, 5, settings);
// Returns: { pageNumber, startIndex, endIndex, text }
```

## Environment Variables

```bash
# .env file

# Translation
EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY=your_key_here

# AI
EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
EXPO_PUBLIC_OPENAI_API_KEY=your_key_here
```

Access in code:
```typescript
import { API_CONFIG } from '@/constants/api-keys';

const apiKey = API_CONFIG.GEMINI_API_KEY;
```

## Debugging

### View database contents
```typescript
// In a component or screen
useEffect(() => {
  const debug = async () => {
    const books = await getAllBooks();
    console.log('Books:', books);
    
    const progress = await getReadingProgress('book-id');
    console.log('Progress:', progress);
  };
  debug();
}, []);
```

### View store state
```typescript
// In a component
const booksState = useBooksStore();
console.log('Books Store:', booksState);

const readerState = useReaderStore();
console.log('Reader Store:', readerState);

const settingsState = useSettingsStore();
console.log('Settings Store:', settingsState);
```

### Clear all data
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initDatabase } from '@/services/storage/database';

// Clear AsyncStorage
await AsyncStorage.clear();

// Drop and recreate database
// (You'll need to add a drop function)
await initDatabase();
```

## Performance Tips

### Optimize re-renders
```typescript
// Use selectors in Zustand
const currentPage = useReaderStore(state => state.currentPage);
// Instead of
const { currentPage } = useReaderStore();
```

### Memoize expensive calculations
```typescript
import { useMemo } from 'react';

const totalPages = useMemo(
  () => calculateTotalPages(bookText, settings),
  [bookText, settings]
);
```

### Debounce rapid changes
```typescript
import { useCallback } from 'react';
import debounce from 'lodash/debounce';

const debouncedSave = useCallback(
  debounce(() => saveProgress(), 1000),
  []
);
```

## Testing Snippets

### Mock book data
```typescript
const mockBook: Book = {
  id: 'test-1',
  title: 'Test Book',
  author: 'Test Author',
  totalPages: 100,
  addedDate: Date.now(),
  fileSize: 1024 * 500, // 500KB
  language: 'en',
};
```

### Mock book content
```typescript
const mockContent = `
  Chapter 1
  
  This is the first paragraph of the book.
  It contains some interesting content.
  
  This is the second paragraph.
  It continues the story.
`.trim();
```

## Useful Commands

```bash
# Development
npm start              # Start Expo
npm run android        # Android emulator
npm run ios           # iOS simulator

# Cleanup
npm start -- --clear  # Clear cache
rm -rf node_modules   # Remove dependencies
npm install           # Reinstall

# Production
eas build             # Build with EAS
eas submit            # Submit to stores

# Debugging
npx react-devtools    # React DevTools
npx react-native log-android  # Android logs
npx react-native log-ios      # iOS logs
```

## Quick Wins

### Add haptic feedback
```typescript
import * as Haptics from 'expo-haptics';

// On button press
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
```

### Add loading indicator
```typescript
import { ActivityIndicator } from 'react-native';

{isLoading && <ActivityIndicator size="large" />}
```

### Add toast notification
```bash
npm install react-native-toast-message
```

```typescript
import Toast from 'react-native-toast-message';

Toast.show({
  type: 'success',
  text1: 'Book added!',
});
```

## Need Help?

- Check `BUILD_SUMMARY.md` for overview
- Check `ROADMAP.md` for next steps
- Check `QUICKSTART.md` for testing
- Check `PROJECT_STRUCTURE.md` for architecture

Happy coding! 🚀
