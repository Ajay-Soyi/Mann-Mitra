import { callGroqCompanion, getGroqHealth } from '../server/groqCompanion.mjs';

export default async function handler(req, res) {
  const urlPath = req.url.split('?')[0];
  console.log(`[Vercel API] Received ${req.method} request to ${urlPath}`);

  if (req.method === 'GET' && urlPath === '/api/health') {
    const health = getGroqHealth();
    console.log('[Vercel API] Health check:', { groqConfigured: health.groqConfigured, model: health.model });
    return res.status(200).json(health);
  }

  if (req.method === 'POST' && urlPath === '/api/companion') {
    try {
      const body = req.body;
      console.log('[Vercel API] Companion request received. Has userInput:', Boolean(body?.userInput));
      if (!body.userInput || typeof body.userInput !== 'string') {
        return res.status(400).json({ ok: false, errorKind: 'invalid', error: 'userInput is required.' });
      }
      const result = await callGroqCompanion(body);
      console.log('[Vercel API] Companion result status:', result.status, 'ok:', result.ok, 'errorKind:', result.errorKind);
      return res.status(result.status || 200).json(result);
    } catch (err) {
      console.error('[Vercel API] Error handling companion request:', err?.message || err);
      return res.status(500).json({ ok: false, errorKind: 'unknown', error: 'Server error processing request.' });
    }
  }

  return res.status(404).json({ error: 'Not Found' });
}
