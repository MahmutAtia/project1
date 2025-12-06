import { AIRequest, AIResponse } from '@/types/ai';

export const sendGeminiRequest = async (request: AIRequest): Promise<AIResponse> => {
  const prompt = buildPrompt(request);

  // Mock response for development
  // Replace with actual Gemini API call
  const result = await mockGeminiAPI(prompt, request.action);

  return {
    action: request.action,
    result,
    timestamp: Date.now(),
  };
};

const buildPrompt = (request: AIRequest): string => {
  const { action, text, question, context } = request;

  switch (action) {
    case 'explain':
      return `Explain the following text in simple terms:\n\n"${text}"${context ? `\n\nContext: ${context}` : ''}`;
    
    case 'summarize':
      return `Provide a concise summary of the following text:\n\n"${text}"`;
    
    case 'question':
      return `Based on this text: "${text}"\n\nAnswer this question: ${question}`;
    
    case 'define':
      return `Define and explain the term or concept: "${text}"`;
    
    default:
      return text;
  }
};

// Mock Gemini API for development
const mockGeminiAPI = async (prompt: string, action: string): Promise<string> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const responses: Record<string, string> = {
    explain: `This text discusses important concepts that relate to the main theme. The author presents ideas in a structured way, building upon previous points to create a cohesive argument.`,
    summarize: `The text covers key points about the subject matter, highlighting main ideas and supporting details in a clear and organized manner.`,
    question: `Based on the provided text, the answer involves understanding the context and applying the relevant information to address the specific question asked.`,
    define: `This term refers to a concept or idea that has specific meaning within its context. It's commonly used to describe particular situations or conditions.`,
  };

  return responses[action] || 'AI response generated successfully.';
};

// Actual Gemini integration (uncomment and configure when ready)
/*
export const sendGeminiRequestActual = async (request: AIRequest): Promise<AIResponse> => {
  const prompt = buildPrompt(request);
  const apiKey = API_CONFIG.GEMINI_API_KEY;
  const model = 'gemini-pro';
  
  const url = `${API_CONFIG.GEMINI_ENDPOINT}/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    }),
  });

  const data = await response.json();
  const result = data.candidates[0].content.parts[0].text;

  return {
    action: request.action,
    result,
    timestamp: Date.now(),
  };
};
*/
