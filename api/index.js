import { callGroqCompanion, getGroqHealth } from '../../server/groqCompanion.mjs';

export default async function handler(req, res) {
  const urlPath = req.url.split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return res.status(200).json(getGroqHealth());
  }

  if (req.method === 'POST' && urlPath === '/api/companion') {
    try {
      const body = req.body;
      if (!body.userInput || typeof body.userInput !== 'string') {
        return res.status(400).json({ ok: false, errorKind: 'invalid', error: 'userInput is required.' });
      }
      const result = await callGroqCompanion(body);
      return res.status(result.status || 200).json(result);
    } catch (err) {
      return res.status(500).json({ ok: false, errorKind: 'unknown', error: 'Server error processing request.' });
    }
  }

  return res.status(404).json({ error: 'Not Found' });
}
