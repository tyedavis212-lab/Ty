import '@testing-library/jest-dom/vitest';

// services/geminiService.ts reads the key at module load time.
process.env.API_KEY = process.env.API_KEY || 'test-api-key';
