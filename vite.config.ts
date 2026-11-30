import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error ESM server helper
import { callGroqCompanion, getGroqHealth } from './server/groqCompanion.mjs';

function mannmitraApiPlugin(): Plugin {
  return {
    name: 'mannmitra-api',
    configureServer(server) {
      server.middlewares.use('/api/health', (req, res, next) => {
        if (req.method !== 'GET') return next();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(getGroqHealth()));
      });

      server.middlewares.use('/api/companion', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', async () => {
          try {
            const body = JSON.parse(raw || '{}');
            if (!body.userInput || typeof body.userInput !== 'string') {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, errorKind: 'invalid', error: 'userInput is required.' }));
              return;
            }
            const result = await callGroqCompanion(body);
            res.statusCode = result.status || 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, errorKind: 'unknown', error: 'Server error processing request.' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mannmitraApiPlugin()],
});

