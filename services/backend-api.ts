/**
 * Backend API Client for React Native App
 * Handles all backend communication
 */

import axios from 'axios';
import * as FileSystem from 'expo-file-system/legacy';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export interface PageContent {
  page_number: number;
  content: string;
  word_count: number;
  confidence?: number;
}

export interface ExtractionResponse {
  success: boolean;
  filename: string;
  total_pages: number;
  pages: PageContent[];
  method: string;
  total_words: number;
  detected_language?: string;
  error?: string;
}

export interface TranslationResponse {
  success: boolean;
  original_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  confidence?: number;
  error?: string;
}

export interface AIResponse {
  success: boolean;
  response: string;
  model: string;
  tokens_used?: number;
  error?: string;
}

/**
 * Backend API Client
 */
export class BackendAPI {
  private baseURL: string;

  constructor(baseURL: string = BACKEND_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Check if backend is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseURL}/health`);
      return response.data.status === 'healthy';
    } catch (error) {
      console.error('❌ Backend health check failed:', error);
      return false;
    }
  }

  /**
   * Extract text from PDF using Python backend
   */
  async extractPDF(fileUri: string, fileName: string, useOCR: boolean = false): Promise<ExtractionResponse> {
    try {
      console.log('📤 Uploading PDF to backend:', fileName);

      // Create form data
      const formData = new FormData();
      
      // Read file and create blob
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists) {
        throw new Error('File not found');
      }

      // For React Native, we need to create a proper file object
      const file = {
        uri: fileUri,
        type: 'application/pdf',
        name: fileName,
      } as any;

      formData.append('file', file);
      formData.append('use_ocr', useOCR.toString());

      // Upload to backend
      const response = await axios.post<ExtractionResponse>(
        `${this.baseURL}/api/extract-pdf`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 120000, // 2 minutes for large files
        }
      );

      console.log('✅ Backend extraction complete:', response.data.method);
      return response.data;

    } catch (error: any) {
      console.error('❌ Backend PDF extraction error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'Backend extraction failed');
    }
  }

  /**
   * Perform OCR on scanned PDF or image
   */
  async performOCR(fileUri: string, fileName: string): Promise<ExtractionResponse> {
    try {
      console.log('📤 Uploading file for OCR:', fileName);

      const formData = new FormData();
      const file = {
        uri: fileUri,
        type: fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
        name: fileName,
      } as any;

      formData.append('file', file);

      const response = await axios.post<ExtractionResponse>(
        `${this.baseURL}/api/ocr`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 300000, // 5 minutes for OCR
        }
      );

      console.log('✅ OCR complete');
      return response.data;

    } catch (error: any) {
      console.error('❌ OCR error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'OCR failed');
    }
  }

  /**
   * Translate text
   */
  async translate(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string
  ): Promise<TranslationResponse> {
    try {
      const response = await axios.post<TranslationResponse>(
        `${this.baseURL}/api/translate`,
        {
          text,
          target_language: targetLanguage,
          source_language: sourceLanguage,
        }
      );

      return response.data;

    } catch (error: any) {
      console.error('❌ Translation error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'Translation failed');
    }
  }

  /**
   * Get AI explanation of text
   */
  async explainText(text: string, context?: any): Promise<AIResponse> {
    try {
      const response = await axios.post<AIResponse>(
        `${this.baseURL}/api/ai/explain`,
        {
          text,
          context,
        }
      );

      return response.data;

    } catch (error: any) {
      console.error('❌ AI explain error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'AI explanation failed');
    }
  }

  /**
   * Get AI summary of text
   */
  async summarizeText(text: string, maxLength: number = 200): Promise<AIResponse> {
    try {
      const response = await axios.post<AIResponse>(
        `${this.baseURL}/api/ai/summarize`,
        {
          text,
          context: { max_length: maxLength },
        }
      );

      return response.data;

    } catch (error: any) {
      console.error('❌ AI summarize error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'AI summary failed');
    }
  }

  /**
   * Chat with AI about text
   */
  async chatWithAI(
    text: string,
    question: string,
    conversationHistory: any[] = []
  ): Promise<AIResponse> {
    try {
      const response = await axios.post<AIResponse>(
        `${this.baseURL}/api/ai/chat`,
        {
          text,
          context: {
            question,
            history: conversationHistory,
          },
        }
      );

      return response.data;

    } catch (error: any) {
      console.error('❌ AI chat error:', error);
      throw new Error(error.response?.data?.detail || error.message || 'AI chat failed');
    }
  }
}

// Export singleton instance
export const backendAPI = new BackendAPI();
