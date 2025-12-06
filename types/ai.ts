export type AIAction = 'explain' | 'summarize' | 'question' | 'define';

export interface AIRequest {
  action: AIAction;
  text: string;
  question?: string; // For 'question' action
  context?: string; // Additional context from the book
}

export interface AIResponse {
  action: AIAction;
  result: string;
  timestamp: number;
}

export interface AIConversation {
  id: string;
  bookId: string;
  messages: AIMessage[];
  createdAt: number;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
