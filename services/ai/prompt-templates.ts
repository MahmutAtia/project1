import { AIRequest } from '@/types/ai';

export const AI_PROMPTS = {
  explain: (text: string, context?: string) => 
    `You are a helpful reading assistant. Explain the following passage in simple, clear language that's easy to understand:

"${text}"

${context ? `Book context: ${context}` : ''}

Provide a clear explanation that helps the reader understand the meaning and significance.`,

  summarize: (text: string) =>
    `You are a helpful reading assistant. Provide a concise summary of the following text:

"${text}"

Focus on the main points and key ideas. Keep the summary brief but comprehensive.`,

  question: (text: string, question: string) =>
    `You are a helpful reading assistant. Based on this passage:

"${text}"

Answer the following question: ${question}

Provide a clear, accurate answer based on the text provided.`,

  define: (term: string) =>
    `You are a helpful reading assistant. Define and explain the following term or concept:

"${term}"

Provide a clear definition, explanation, and if relevant, an example of how it's used.`,
};

export const buildAIPrompt = (request: AIRequest): string => {
  switch (request.action) {
    case 'explain':
      return AI_PROMPTS.explain(request.text, request.context);
    case 'summarize':
      return AI_PROMPTS.summarize(request.text);
    case 'question':
      return AI_PROMPTS.question(request.text, request.question || '');
    case 'define':
      return AI_PROMPTS.define(request.text);
    default:
      return request.text;
  }
};
