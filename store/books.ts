import { deleteBook as deleteBookFromDB, getAllBooks, updateBookLastOpened } from '@/services/storage/database';
import { Book } from '@/types';
import { create } from 'zustand';

interface BooksState {
  books: Book[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadBooks: () => Promise<void>;
  addBook: (book: Book) => void;
  removeBook: (bookId: string) => Promise<void>;
  updateLastOpened: (bookId: string) => Promise<void>;
  setBooks: (books: Book[]) => void;
}

export const useBooksStore = create<BooksState>((set, get) => ({
  books: [],
  isLoading: false,
  error: null,

  loadBooks: async () => {
    set({ isLoading: true, error: null });
    try {
      const books = await getAllBooks();
      set({ books, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load books', isLoading: false });
      console.error('Error loading books:', error);
    }
  },

  addBook: (book: Book) => {
    set((state) => ({
      books: [book, ...state.books],
    }));
  },

  removeBook: async (bookId: string) => {
    try {
      await deleteBookFromDB(bookId);
      set((state) => ({
        books: state.books.filter((book) => book.id !== bookId),
      }));
    } catch (error) {
      console.error('Error removing book:', error);
      throw error;
    }
  },

  updateLastOpened: async (bookId: string) => {
    try {
      await updateBookLastOpened(bookId);
      set((state) => ({
        books: state.books.map((book) =>
          book.id === bookId
            ? { ...book, lastOpenedDate: Date.now() }
            : book
        ),
      }));
    } catch (error) {
      console.error('Error updating book:', error);
    }
  },

  setBooks: (books: Book[]) => set({ books }),
}));
