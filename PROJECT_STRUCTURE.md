# Reading App - Kindle-like Mobile Reader

A high-fidelity, interactive mobile reading application built with **React Native** and **Expo**, designed to provide a visually appealing and intelligent reading experience.

## 🌟 Features

### ✅ Implemented
- **📚 Library Management** - Add, organize, and manage your book collection
- **📖 Beautiful Reader** - Kindle-like reading experience with customizable typography
- **🎨 Multiple Themes** - Light, Dark, Sepia, and Night reading themes
- **⚙️ Customizable Settings** - Adjust font size, line height, margins, and more
- **💾 Data Persistence** - SQLite for books, AsyncStorage for settings
- **🔄 Reading Progress** - Auto-save and restore reading position
- **📱 Tab Navigation** - Easy access to Library, Reader, and Settings

### 🚧 Coming Soon
- **🔍 OCR Integration** - Extract text from PDF files
- **🌐 Word Translation** - Tap any word for instant translation
- **🤖 AI Assistant** - Explain, summarize, or ask questions about text
- **✋ Gesture Controls** - Swipe to turn pages, pinch to zoom
- **🔖 Bookmarks & Highlights** - Mark important passages
- **📊 Reading Statistics** - Track reading time and progress

## 📁 Project Structure

```
reading-app/
├── app/                          # Expo Router pages
│   ├── (tabs)/                   # Tab navigation
│   │   ├── index.tsx            # Library screen
│   │   ├── explore.tsx          # Reader screen
│   │   ├── settings.tsx         # Settings screen
│   │   └── _layout.tsx          # Tab layout
│   └── _layout.tsx              # Root layout
│
├── types/                        # TypeScript types
│   ├── book.ts                  # Book & content types
│   ├── reader.ts                # Reading settings & progress
│   ├── translation.ts           # Translation types
│   └── ai.ts                    # AI assistant types
│
├── constants/                    # App constants
│   ├── typography.ts            # Font & theme definitions
│   ├── reading-settings.ts      # Default reading settings
│   └── api-keys.ts              # API configuration
│
├── services/                     # Business logic
│   ├── storage/
│   │   ├── database.ts          # SQLite operations
│   │   ├── settings-storage.ts  # AsyncStorage for settings
│   │   └── translation-cache.ts # Translation caching
│   ├── translation/
│   │   └── translation-api.ts   # Translation service
│   └── ai/
│       ├── gemini-client.ts     # Gemini AI integration
│       └── prompt-templates.ts  # AI prompts
│
├── store/                        # Zustand state management
│   ├── books.ts                 # Books state
│   ├── reader.ts                # Reading session state
│   └── settings.ts              # App settings state
│
├── hooks/                        # Custom React hooks
│   ├── useBookReader.ts         # Reading logic
│   ├── useTranslation.ts        # Translation hook
│   ├── useAIAssistant.ts        # AI assistant hook
│   └── useTextSelection.ts      # Text selection hook
│
└── utils/                        # Utility functions
    ├── text-processing.ts       # Text manipulation
    └── pagination.ts            # Page calculation
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd reading-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

4. **Run on your device**
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app

## 📦 Dependencies

### Core
- `expo` - Expo framework
- `expo-router` - File-based routing
- `react-native` - React Native framework
- `react-native-reanimated` - Animations
- `react-native-gesture-handler` - Gesture handling

### State & Storage
- `zustand` - State management
- `@react-native-async-storage/async-storage` - Key-value storage
- `expo-sqlite` - SQLite database

### Features
- `@expo-google-fonts/merriweather` - Beautiful reading fonts
- `expo-document-picker` - File selection
- `expo-file-system` - File operations
- `@react-native-community/slider` - Settings sliders

## 🎨 Customization

### Adding a New Theme

Edit `constants/typography.ts`:

```typescript
export const READING_THEMES = {
  // ...existing themes
  custom: {
    name: 'Custom',
    backgroundColor: '#YourColor',
    textColor: '#YourTextColor',
    highlightColor: '#YourHighlightColor',
  },
};
```

### Changing Default Settings

Edit `constants/reading-settings.ts`:

```typescript
export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  fontFamily: 'Merriweather',
  fontSize: 18,  // Change default size
  lineHeight: 1.8,  // Change default line height
  // ...other settings
};
```

## 🔧 Configuration

### API Keys

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_GOOGLE_TRANSLATE_API_KEY=your_key_here
EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
EXPO_PUBLIC_OPENAI_API_KEY=your_key_here
```

### OCR Setup (Coming Soon)

For PDF OCR, you'll need to integrate a service like:
- Tesseract.js (client-side)
- Google Cloud Vision API
- AWS Textract

## 📱 Usage

### Adding Books
1. Tap the **+** button in the Library
2. Select a PDF or text file
3. Book will appear in your library

### Reading
1. Tap any book to open the reader
2. Use navigation buttons or swipe to change pages
3. Reading progress auto-saves

### Customizing Appearance
1. Go to **Settings** tab
2. Choose a reading theme
3. Adjust font size and line height
4. Changes apply immediately

## 🗄️ Database Schema

### Books Table
```sql
CREATE TABLE books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  coverImage TEXT,
  totalPages INTEGER,
  addedDate INTEGER,
  lastOpenedDate INTEGER,
  fileSize INTEGER,
  language TEXT
);
```

### Book Content Table
```sql
CREATE TABLE book_content (
  id TEXT PRIMARY KEY,
  bookId TEXT,
  pageNumber INTEGER,
  content TEXT,
  wordCount INTEGER,
  FOREIGN KEY (bookId) REFERENCES books(id)
);
```

### Reading Progress Table
```sql
CREATE TABLE reading_progress (
  bookId TEXT PRIMARY KEY,
  currentPage INTEGER,
  scrollPosition REAL,
  lastReadDate INTEGER,
  totalTimeSpent INTEGER,
  completionPercentage REAL,
  FOREIGN KEY (bookId) REFERENCES books(id)
);
```

## 🛠️ Development Roadmap

### Phase 1: Foundation ✅
- [x] Project structure
- [x] Database setup
- [x] State management
- [x] Basic UI components
- [x] Library screen
- [x] Reader screen
- [x] Settings screen

### Phase 2: Core Features 🚧
- [ ] OCR integration
- [ ] PDF parsing
- [ ] Advanced text rendering
- [ ] Gesture controls
- [ ] Page transitions

### Phase 3: Intelligence 📅
- [ ] Word translation
- [ ] AI explanations
- [ ] Text summarization
- [ ] Q&A with text

### Phase 4: Enhancement 📅
- [ ] Bookmarks
- [ ] Highlights
- [ ] Notes
- [ ] Reading statistics
- [ ] Export/import

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Expo team for the amazing framework
- React Native community
- Merriweather font by Sorkin Type
- All open-source contributors

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Happy Reading!** 📚✨
