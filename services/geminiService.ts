
import { GoogleGenAI } from "@google/genai";

export class GeminiServiceError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = 'GeminiServiceError';
    if (options && 'cause' in options) {
      this.cause = options.cause;
    }
  }
}

let client: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI => {
  if (client) return client;
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new GeminiServiceError(
      "API_KEY is not configured. Set GEMINI_API_KEY in .env.local and restart the dev server."
    );
  }
  client = new GoogleGenAI({ apiKey });
  return client;
};

export const generateText = async (prompt: string): Promise<string> => {
  let response;
  try {
    response = await getClient().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        // Use a small thinking budget for this interactive use case
        thinkingConfig: { thinkingBudget: 100 },
        maxOutputTokens: 1024,
      }
    });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      throw error;
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw new GeminiServiceError(`Failed to contact the Gemini API: ${detail}`, { cause: error });
  }

  const text = response.text;
  if (typeof text !== 'string' || text.trim() === '') {
    throw new GeminiServiceError(
      "The Gemini API returned an empty response. Try rephrasing your prompt or shortening it."
    );
  }
  return text;
};
