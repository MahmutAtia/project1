import { sendGeminiRequest } from '@/services/ai/gemini-client';
import { AIAction, AIRequest, AIResponse } from '@/types/ai';
import { useState } from 'react';

export const useAIAssistant = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = async (action: AIAction, text: string, question?: string, context?: string) => {
    setIsProcessing(true);
    setError(null);

    const request: AIRequest = {
      action,
      text,
      question,
      context,
    };

    try {
      const result = await sendGeminiRequest(request);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'AI request failed';
      setError(errorMessage);
      console.error('AI error:', err);
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const explain = (text: string, context?: string) => ask('explain', text, undefined, context);
  
  const summarize = (text: string) => ask('summarize', text);
  
  const answerQuestion = (text: string, question: string) => ask('question', text, question);
  
  const define = (term: string) => ask('define', term);

  const clear = () => {
    setResponse(null);
    setError(null);
  };

  return {
    ask,
    explain,
    summarize,
    answerQuestion,
    define,
    clear,
    response,
    isProcessing,
    error,
  };
};
