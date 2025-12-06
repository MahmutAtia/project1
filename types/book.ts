export interface Book {
  id: string;
  title: string;
  author?: string;
  coverImage?: string;
  totalPages: number;
  addedDate: number;
  lastOpenedDate?: number;
  fileSize: number;
  language: string;
}

export interface BookContent {
  id: string;
  bookId: string;
  pageNumber: number;
  content: string;
  wordCount: number;
}

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  startPage: number;
  endPage: number;
}
