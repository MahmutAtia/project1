import { Book, BookContent, ReadingProgress } from '@/types';
import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('reading_app.db');
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT,
      coverImage TEXT,
      totalPages INTEGER NOT NULL,
      addedDate INTEGER NOT NULL,
      lastOpenedDate INTEGER,
      fileSize INTEGER,
      language TEXT DEFAULT 'en'
    );

    CREATE TABLE IF NOT EXISTS book_content (
      id TEXT PRIMARY KEY,
      bookId TEXT NOT NULL,
      pageNumber INTEGER NOT NULL,
      content TEXT NOT NULL,
      wordCount INTEGER,
      FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reading_progress (
      bookId TEXT PRIMARY KEY,
      currentPage INTEGER DEFAULT 0,
      scrollPosition REAL DEFAULT 0,
      lastReadDate INTEGER,
      totalTimeSpent INTEGER DEFAULT 0,
      completionPercentage REAL DEFAULT 0,
      FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_book_content_bookId ON book_content(bookId);
    CREATE INDEX IF NOT EXISTS idx_book_content_page ON book_content(bookId, pageNumber);
  `);

  return db;
};

const getDb = async () => {
  if (!db) {
    await initDatabase();
  }
  return db!;
};

// Book operations
export const addBook = async (book: Book): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO books (id, title, author, coverImage, totalPages, addedDate, fileSize, language)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [book.id, book.title, book.author || null, book.coverImage || null, 
     book.totalPages, book.addedDate, book.fileSize, book.language]
  );
};

export const getAllBooks = async (): Promise<Book[]> => {
  const database = await getDb();
  const result = await database.getAllAsync<Book>(
    'SELECT * FROM books ORDER BY lastOpenedDate DESC, addedDate DESC'
  );
  return result;
};

export const getBook = async (bookId: string): Promise<Book | null> => {
  const database = await getDb();
  const result = await database.getFirstAsync<Book>(
    'SELECT * FROM books WHERE id = ?',
    [bookId]
  );
  return result;
};

export const updateBookLastOpened = async (bookId: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    'UPDATE books SET lastOpenedDate = ? WHERE id = ?',
    [Date.now(), bookId]
  );
};

export const deleteBook = async (bookId: string): Promise<void> => {
  const database = await getDb();
  await database.runAsync('DELETE FROM books WHERE id = ?', [bookId]);
};

// Book content operations
export const addBookContent = async (content: BookContent): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO book_content (id, bookId, pageNumber, content, wordCount)
     VALUES (?, ?, ?, ?, ?)`,
    [content.id, content.bookId, content.pageNumber, content.content, content.wordCount]
  );
};

export const getBookPage = async (bookId: string, pageNumber: number): Promise<BookContent | null> => {
  const database = await getDb();
  const result = await database.getFirstAsync<BookContent>(
    'SELECT * FROM book_content WHERE bookId = ? AND pageNumber = ?',
    [bookId, pageNumber]
  );
  return result;
};

export const getAllBookContent = async (bookId: string): Promise<BookContent[]> => {
  const database = await getDb();
  const result = await database.getAllAsync<BookContent>(
    'SELECT * FROM book_content WHERE bookId = ? ORDER BY pageNumber ASC',
    [bookId]
  );
  return result;
};

// Reading progress operations
export const saveReadingProgress = async (progress: ReadingProgress): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    `INSERT OR REPLACE INTO reading_progress 
     (bookId, currentPage, scrollPosition, lastReadDate, totalTimeSpent, completionPercentage)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [progress.bookId, progress.currentPage, progress.scrollPosition, 
     progress.lastReadDate, progress.totalTimeSpent, progress.completionPercentage]
  );
};

export const getReadingProgress = async (bookId: string): Promise<ReadingProgress | null> => {
  const database = await getDb();
  const result = await database.getFirstAsync<ReadingProgress>(
    'SELECT * FROM reading_progress WHERE bookId = ?',
    [bookId]
  );
  return result;
};

export const updateReadingTime = async (bookId: string, additionalSeconds: number): Promise<void> => {
  const database = await getDb();
  await database.runAsync(
    'UPDATE reading_progress SET totalTimeSpent = totalTimeSpent + ? WHERE bookId = ?',
    [additionalSeconds, bookId]
  );
};
