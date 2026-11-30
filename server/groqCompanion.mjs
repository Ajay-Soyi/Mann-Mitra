import fs from 'node:fs';
import path from 'node:path';
import Groq from 'groq-sdk';
import { buildSystemPrompt as buildKnowledgePrompt } from './services/promptBuilder.mjs';
import { checkCrisis, getCrisisResponse } from './services/safety.mjs';

export const GROQ_MODEL = 'openai/gpt-oss-20b';
const REQUEST_TIMEOUT_MS = 20000;
const MAX_RETRIES = 2;
const BASE_DELAY_MS = 1500;
const MAX_RETRY_DELAY_MS = 15000;

/**
 * Reads GROQ_API_KEY from process.env or .env.local / .env on the server.
 * Never exposed to client bundles.
 */
export function getGroqApiKey() {
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()) {
    return process.env.GROQ_API_KEY.trim();
  }

  for (const envFile of ['.env.local', '.env']) {
    const fullPath = path.resolve(process.cwd(), envFile);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      if (key === 'GROQ_API_KEY') {
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
        if (val && val !== 'your_groq_key_here') return val;
      }
    }
  }
  return null;
}

// buildSystemPrompt is now delegated to promptBuilder.mjs
export function buildSystemPrompt(intention, language, userInput = '') {
  return buildKnowledgePrompt(intention ?? null, language === 'hi' ? 'hi' : 'en', userInput);
}

function classifyGroqError(err) {
  const status = err?.status ?? err?.statusCode;
  const msg = err?.message || String(err);

  if (err?.name === 'APIConnectionTimeoutError' || err?.name === 'AbortError' || /timed out|timeout/i.test(msg)) {
    return { kind: 'timeout', status: 504, message: 'The request timed out while waiting for Mitra. Your message is safe. Please try again.' };
  }
  if (status === 401 || status === 403 || /invalid api key|unauthorized|forbidden|permission/i.test(msg)) {
    return { kind: 'auth', status: status || 401, message: 'The Groq API key is invalid or does not have permission. Please check GROQ_API_KEY in .env.local.' };
  }
  if (status === 404 || /model.*not found|does not exist/i.test(msg)) {
    return { kind: 'model_not_found', status: 404, message: `The selected Groq model (${GROQ_MODEL}) is not available to this account.` };
  }
  if (status === 400 || /bad request|invalid/i.test(msg)) {
    return { kind: 'invalid', status: 400, message: 'The request could not be processed. Please try rephrasing your message.' };
  }
  if (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /rate limit|overloaded|unavailable|connection|fetch|network|ECONNRESET|ETIMEDOUT/i.test(msg)
  ) {
    return {
      kind: 'retryable',
      status: status || 503,
      message: 'Mitra is temporarily unavailable because the AI service is busy. Your message is safe. Please try again in a moment.',
    };
  }
  return { kind: 'unknown', status: 500, message: 'Could not reach Mitra AI right now. Your message is safe. Please try again.' };
}

function extractRetryAfterMs(err) {
  const raw = err?.headers?.get?.('retry-after') ?? err?.headers?.['retry-after'];
  if (!raw) return null;
  const secs = Number(raw);
  if (!Number.isNaN(secs) && secs >= 0) {
    return Math.min(MAX_RETRY_DELAY_MS, Math.max(500, Math.round(secs * 1000)));
  }
  return null;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function callGroqCompanion({ userInput, intention, language, history }, options = {}) {
  const apiKey = options.apiKey ?? getGroqApiKey();
  console.log('[Groq Companion] API key configured check:', Boolean(apiKey), 'Model:', options.model ?? GROQ_MODEL);
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      errorKind: 'not_configured',
      error: 'GROQ_API_KEY is not configured on the server.',
    };
  }

  // Safety check before AI processing
  if (checkCrisis(userInput)) {
    console.log('[Groq Companion] Crisis signal detected, returning safety response');
    return getCrisisResponse(language === 'hi' ? 'hi' : 'en');
  }

  const client =
    options.client ??
    new Groq({
      apiKey,
      timeout: REQUEST_TIMEOUT_MS,
      maxRetries: 0,
    });

  const model = options.model ?? GROQ_MODEL;
  const systemPrompt = buildSystemPrompt(intention ?? null, language === 'hi' ? 'hi' : 'en', userInput);
  const priorMessages = Array.isArray(history)
    ? history
        .filter((m) => m && !m.isSafetyNotice && typeof m.text === 'string' && m.text.trim())
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        }))
    : [];

  const messages = [
    { role: 'system', content: systemPrompt },
    ...priorMessages,
    { role: 'user', content: userInput },
  ];

  const baseDelayMs = options.baseDelayMs ?? BASE_DELAY_MS;
  let lastClassified = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const completion = await client.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
        max_completion_tokens: 700,
      });

      const text = completion?.choices?.[0]?.message?.content?.trim();
      console.log('[Groq Companion] Groq request succeeded. Response length:', text?.length ?? 0);
      if (!text) {
        throw new Error('Empty response from Groq');
      }

      return {
        ok: true,
        status: 200,
        text,
        model,
        provider: 'groq',
      };
    } catch (err) {
      lastClassified = classifyGroqError(err);
      console.error('[Groq Companion] Groq request failed:', {
        status: err?.status ?? err?.statusCode,
        message: err?.message,
        kind: lastClassified.kind,
        classifiedMessage: lastClassified.message
      });
      if (lastClassified.kind !== 'retryable' || attempt >= MAX_RETRIES) {
        break;
      }

      const exp = baseDelayMs * Math.pow(2, attempt);
      const jitter = exp * 0.25 * (Math.random() * 2 - 1);
      const retryAfter = extractRetryAfterMs(err);
      const delay = retryAfter ? Math.max(Math.round(exp + jitter), retryAfter) : Math.round(exp + jitter);
      await sleep(delay);
    }
  }

  console.log('[Groq Companion] Returning error response after retries:', { ok: false, status: lastClassified?.status ?? 500, errorKind: lastClassified?.kind ?? 'unknown' });
  return {
    ok: false,
    status: lastClassified?.status ?? 500,
    errorKind: lastClassified?.kind ?? 'unknown',
    error: lastClassified?.message ?? 'Could not reach Mitra AI.',
  };
}

export function getGroqHealth() {
  return {
    groqConfigured: Boolean(getGroqApiKey()),
    provider: 'groq',
    model: GROQ_MODEL,
  };
}

