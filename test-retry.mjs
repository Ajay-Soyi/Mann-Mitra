/**
 * Integration tests for src/services/demoCompanion.ts via Vite SSR.
 * Run: node test-retry.mjs
 */
import { createServer } from 'vite';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ ${testName}`);
    failed++;
  }
}

function makeApiError(status, message, extra = {}) {
  const e = new Error(message);
  e.status = status;
  Object.assign(e, extra);
  return e;
}

async function runTests() {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const mod = await server.ssrLoadModule('/src/services/demoCompanion.ts');
    const {
      generateCompanionReply,
      classifyError,
      extractRetryAfterMs,
      GEMINI_MODEL,
      FALLBACK_MODEL,
      MAX_RETRIES,
    } = mod;

    const baseCtx = {
      intention: 'listen',
      language: 'en',
      history: [{ id: '1', sender: 'user', text: 'Hi Mitra', timestamp: '10:00' }],
    };

    console.log('\n🧪 MannMitra Actual Module Retry & Error Tests\n');
    assert(GEMINI_MODEL === 'gemini-3.8-flash', `Primary model is ${GEMINI_MODEL}`);
    assert(FALLBACK_MODEL === 'gemini-3.6-flash', `Fallback model is ${FALLBACK_MODEL}`);
    assert(MAX_RETRIES === 3, `MAX_RETRIES is ${MAX_RETRIES}`);

    // 1. Successful Gemini response
    console.log('\n1. Successful Gemini response');
    {
      let calls = 0;
      const retries = [];
      const res = await generateCompanionReply(
        'I feel better today',
        baseCtx,
        { onRetrying: (a) => retries.push(a) },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async (_input, _ctx, _key, model) => {
            calls++;
            assert(model === GEMINI_MODEL, `Used primary model (${model})`);
            return 'Glad to hear today feels a bit lighter.';
          },
        }
      );
      assert(res.isAI === true, 'isAI is true');
      assert(!res.error, 'No error');
      assert(calls === 1, `Called once (actual: ${calls})`);
      assert(retries.length === 0, 'No retries triggered');
    }

    // 2. 503 followed by successful retry
    console.log('\n2. 503 followed by successful retry');
    {
      let calls = 0;
      const retries = [];
      const res = await generateCompanionReply(
        'Rough day at college',
        baseCtx,
        { onRetrying: (a, _d, t) => retries.push({ a, t }) },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async () => {
            calls++;
            if (calls === 1) {
              throw makeApiError(503, 'This model is currently experiencing high demand.');
            }
            return 'I hear you—college days can pile up fast.';
          },
        }
      );
      assert(res.isAI === true, 'Recovered via retry');
      assert(calls === 2, `Called twice (actual: ${calls})`);
      assert(retries.length === 1 && retries[0].a === 1 && retries[0].t === 3, 'onRetrying(1, _, 3) fired');
    }

    // 3. Three consecutive 503 failures (all retries exhausted + fallback fails)
    console.log('\n3. Three consecutive 503 failures (primary + fallback)');
    {
      const modelsCalled = [];
      const retries = [];
      let fallbackNotified = null;
      const res = await generateCompanionReply(
        'Still stressed',
        baseCtx,
        {
          onRetrying: (a) => retries.push(a),
          onFallbackModel: (m) => { fallbackNotified = m; },
        },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async (_input, _ctx, _key, model) => {
            modelsCalled.push(model);
            throw makeApiError(503, 'This model is currently experiencing high demand.');
          },
        }
      );
      assert(res.isAI === false, 'isAI is false');
      assert(res.errorKind === 'retryable', `errorKind is retryable (${res.errorKind})`);
      assert(
        res.error === 'Mitra is temporarily unavailable because the AI service is experiencing high demand. Your message is safe. Please try again in a moment.',
        'Friendly 503 error message returned'
      );
      assert(retries.length === 3, `3 retries attempted (actual: ${retries.length})`);
      assert(modelsCalled.length === 5, `4 primary + 1 fallback calls (actual: ${modelsCalled.length})`);
      assert(fallbackNotified === FALLBACK_MODEL, `Fallback model tried: ${fallbackNotified}`);
    }

    // 3b. Primary 503 x 4, fallback succeeds
    console.log('\n3b. Primary 503 exhausted -> fallback model succeeds');
    {
      const modelsCalled = [];
      const res = await generateCompanionReply(
        'Need someone to listen',
        baseCtx,
        {},
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async (_input, _ctx, _key, model) => {
            modelsCalled.push(model);
            if (model === GEMINI_MODEL) {
              throw makeApiError(503, 'UNAVAILABLE');
            }
            return 'Fallback response worked.';
          },
        }
      );
      assert(res.isAI === true, 'Succeeded via fallback model');
      assert(res.modelUsed === FALLBACK_MODEL, `modelUsed is ${res.modelUsed}`);
      assert(modelsCalled[4] === FALLBACK_MODEL, 'Fallback only used after primary retries exhausted');
    }

    // 4. 429 response with Retry-After
    console.log('\n4. 429 RESOURCE_EXHAUSTED with Retry-After');
    {
      let calls = 0;
      const delays = [];
      const retryAfterMs = extractRetryAfterMs(
        makeApiError(429, 'RESOURCE_EXHAUSTED', {
          headers: { get: (k) => (k.toLowerCase() === 'retry-after' ? '2' : null) },
        })
      );
      assert(retryAfterMs === 2000, `extractRetryAfterMs parsed "2" -> ${retryAfterMs}ms`);

      const res = await generateCompanionReply(
        'Checking rate limit',
        baseCtx,
        { onRetrying: (_a, delayMs) => delays.push(delayMs) },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async () => {
            calls++;
            if (calls === 1) {
              throw makeApiError(429, 'RESOURCE_EXHAUSTED', { retryAfter: '0.5' });
            }
            return 'Recovered after 429.';
          },
        }
      );
      assert(res.isAI === true, '429 recovered on retry');
      assert(delays[0] >= 500, `Respected Retry-After >= 500ms (actual: ${delays[0]}ms)`);
    }

    // 5. Invalid API key (401) -> no retry
    console.log('\n5. Invalid API key (401) -> no retry');
    {
      let calls = 0;
      const retries = [];
      const res = await generateCompanionReply(
        'Hello',
        baseCtx,
        { onRetrying: (a) => retries.push(a) },
        {
          apiKeyOverride: 'bad-key',
          baseDelayMs: 10,
          caller: async () => {
            calls++;
            throw makeApiError(401, 'API key not valid.');
          },
        }
      );
      assert(calls === 1, `Called only once (actual: ${calls})`);
      assert(retries.length === 0, 'No retries for 401');
      assert(res.errorKind === 'auth', `errorKind is auth (${res.errorKind})`);
    }

    // 6. Network failure -> retry
    console.log('\n6. Network failure -> retry');
    {
      let calls = 0;
      const retries = [];
      const res = await generateCompanionReply(
        'Hello',
        baseCtx,
        { onRetrying: (a) => retries.push(a) },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async () => {
            calls++;
            if (calls === 1) throw new Error('fetch failed: NetworkError');
            return 'Back online.';
          },
        }
      );
      assert(res.isAI === true, 'Recovered from network failure');
      assert(calls === 2 && retries.length === 1, 'Retried once on network failure');
    }

    // 7. Timeout -> stop waiting, no retry, offer retry
    console.log('\n7. Timeout -> no retry, friendly timeout error');
    {
      let calls = 0;
      const retries = [];
      const res = await generateCompanionReply(
        'Hello',
        baseCtx,
        { onRetrying: (a) => retries.push(a) },
        {
          apiKeyOverride: 'test-key',
          baseDelayMs: 10,
          caller: async () => {
            calls++;
            const err = new Error('Request timed out after 25000ms');
            err.name = 'TimeoutError';
            throw err;
          },
        }
      );
      assert(calls === 1, `Stopped waiting after 1 call (actual: ${calls})`);
      assert(retries.length === 0, 'No auto-retry on timeout');
      assert(res.errorKind === 'timeout', `errorKind is timeout (${res.errorKind})`);
    }

    // 8. Error classification matrix
    console.log('\n8. Error classification matrix');
    assert(classifyError(makeApiError(400, 'Bad request')).kind === 'invalid', '400 -> invalid');
    assert(classifyError(makeApiError(403, 'Forbidden')).kind === 'auth', '403 -> auth');
    assert(classifyError(makeApiError(404, 'Not found')).kind === 'model_not_found', '404 -> model_not_found');
    assert(classifyError(makeApiError(500, 'Internal')).kind === 'retryable', '500 -> retryable');

    console.log(`\n${'─'.repeat(40)}`);
    console.log(`Total: ${passed + failed} | ✅ Passed: ${passed} | ❌ Failed: ${failed}`);
    if (failed > 0) process.exitCode = 1;
    else console.log('\n🎉 All tests passed!\n');
  } finally {
    await server.close();
  }
}

runTests().catch((e) => {
  console.error('Test runner error:', e);
  process.exit(1);
});

