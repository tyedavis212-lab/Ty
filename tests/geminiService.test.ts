import { beforeEach, describe, expect, it, vi } from 'vitest';

const generateContent = vi.fn();
const constructorSpy = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent };
    constructor(options: { apiKey?: string }) {
      constructorSpy(options);
    }
  },
}));

const importService = async () => {
  vi.resetModules();
  return import('../services/geminiService');
};

describe('generateText', () => {
  beforeEach(() => {
    generateContent.mockReset();
    constructorSpy.mockReset();
    process.env.API_KEY = 'test-api-key';
  });

  it('constructs the client with the API key from the environment', async () => {
    await importService();
    expect(constructorSpy).toHaveBeenCalledWith({ apiKey: 'test-api-key' });
  });

  it('returns the generated text for a prompt', async () => {
    generateContent.mockResolvedValue({ text: 'hello world' });
    const { generateText } = await importService();

    await expect(generateText('a prompt')).resolves.toBe('hello world');
  });

  it('sends the prompt with the expected model and generation config', async () => {
    generateContent.mockResolvedValue({ text: 'ok' });
    const { generateText } = await importService();

    await generateText('explain photosynthesis');

    expect(generateContent).toHaveBeenCalledWith({
      model: 'gemini-2.5-flash',
      contents: 'explain photosynthesis',
      config: {
        thinkingConfig: { thinkingBudget: 100 },
        maxOutputTokens: 1024,
      },
    });
  });

  it('returns the error message when the API call rejects with an Error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    generateContent.mockRejectedValue(new Error('quota exceeded'));
    const { generateText } = await importService();

    await expect(generateText('a prompt')).resolves.toBe('Error: quota exceeded');
  });

  it('returns a generic message when the API call rejects with a non-Error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    generateContent.mockRejectedValue('boom');
    const { generateText } = await importService();

    await expect(generateText('a prompt')).resolves.toContain('An unknown error occurred');
  });

  it('logs failures to the console', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failure = new Error('network down');
    generateContent.mockRejectedValue(failure);
    const { generateText } = await importService();

    await generateText('a prompt');

    expect(consoleError).toHaveBeenCalledWith(
      'Error generating text with Gemini API:',
      failure,
    );
  });

  it('throws at import time when no API key is configured', async () => {
    delete process.env.API_KEY;
    vi.resetModules();

    await expect(import('../services/geminiService')).rejects.toThrow(
      'API_KEY environment variable not set.',
    );
  });
});
