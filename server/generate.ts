import { GoogleGenAI } from '@google/genai';

export const MAX_PROMPT_LENGTH = 4000;

export interface GenerateResult {
  status: number;
  body: { text: string } | { error: string };
}

let client: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
};

export const parsePrompt = (body: unknown): string | null => {
  if (typeof body !== 'object' || body === null) return null;
  const prompt = (body as Record<string, unknown>).prompt;
  if (typeof prompt !== 'string') return null;
  const trimmed = prompt.trim();
  if (!trimmed || trimmed.length > MAX_PROMPT_LENGTH) return null;
  return trimmed;
};

export const generate = async (body: unknown): Promise<GenerateResult> => {
  const prompt = parsePrompt(body);
  if (prompt === null) {
    return {
      status: 400,
      body: { error: `A "prompt" string of 1-${MAX_PROMPT_LENGTH} characters is required.` }
    };
  }

  const ai = getClient();
  if (!ai) {
    return { status: 500, body: { error: 'The AI service is not configured.' } };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 100 },
        maxOutputTokens: 1024
      }
    });
    return { status: 200, body: { text: response.text ?? '' } };
  } catch (error) {
    console.error('Error generating text with Gemini API:', error);
    return { status: 502, body: { error: 'The AI service could not be reached. Please try again.' } };
  }
};
