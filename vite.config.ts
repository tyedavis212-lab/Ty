import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { generate } from './server/generate';

const readBody = (request: import('http').IncomingMessage): Promise<unknown> =>
  new Promise((resolve) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        resolve(null);
      }
    });
    request.on('error', () => resolve(null));
  });

// Serves the same handler as the deployed /api/generate function during local
// development so the API key never leaves the server process.
const generateApiPlugin = (): Plugin => ({
  name: 'generate-api',
  configureServer(server) {
    server.middlewares.use('/api/generate', async (request, response) => {
      if (request.method !== 'POST') {
        response.statusCode = 405;
        response.setHeader('Allow', 'POST');
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ error: 'Method not allowed.' }));
        return;
      }
      const result = await generate(await readBody(request));
      response.statusCode = result.status;
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify(result.body));
    });
  }
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? env.GEMINI_API_KEY;
  return {
    plugins: [generateApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.')
      }
    }
  };
});
