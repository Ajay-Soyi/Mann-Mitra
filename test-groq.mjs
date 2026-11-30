/**
 * Tests for server/groqCompanion.mjs (mocked error/timeout/multi-turn + real API if GROQ_API_KEY is set).
 * Run: node test-groq.mjs
 */
import { callGroqCompanion, getGroqApiKey, getGroqHealth, GROQ_MODEL } from './server/groqCompanion.mjs';

let passed = 0;
let failed = 0;

function assert(cond, label) {
  if (cond) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ ${label}`);
    failed++;
  }
}

async function run() {
  console.log('\n🧪 MannMitra Groq Backend Tests\n');

  // 1. Health & missing key behavior
  const health = getGroqHealth();
  assert(health.model === GROQ_MODEL, `Health reports model ${GROQ_MODEL}`);

  // 2. Temporary 503 -> retry -> success
  {
    let calls = 0;
    const res = await callGroqCompanion(
      { userInput: 'I feel stressed', intention: 'listen', language: 'en', history: [] },
      {
        apiKey: 'fake-key',
        baseDelayMs: 10,
        client: {
          chat: {
            completions: {
              create: async () => {
                calls++;
                if (calls === 1) {
                  const e = new Error('Service Unavailable');
                  e.status = 503;
                  throw e;
                }
                return { choices: [{ message: { content: 'I am here with you.' } }] };
              },
            },
          },
        },
      }
    );
    assert(res.ok === true && res.text === 'I am here with you.', '503 -> retry -> success');
    assert(calls === 2, `Retried once on 503 (calls: ${calls})`);
  }

  // 3. Timeout -> no retry, returns 504 timeout
  {
    let calls = 0;
    const res = await callGroqCompanion(
      { userInput: 'Hello', intention: 'listen', language: 'en', history: [] },
      {
        apiKey: 'fake-key',
        baseDelayMs: 10,
        client: {
          chat: {
            completions: {
              create: async () => {
                calls++;
                const e = new Error('Request timed out.');
                e.name = 'APIConnectionTimeoutError';
                throw e;
              },
            },
          },
        },
      }
    );
    assert(res.ok === false && res.errorKind === 'timeout' && res.status === 504, 'Timeout classified cleanly');
    assert(calls === 1, `No retry on timeout (calls: ${calls})`);
  }

  // 4. Multi-turn history formatting check
  {
    let capturedMessages = null;
    const res = await callGroqCompanion(
      {
        userInput: 'And now my exam is tomorrow',
        intention: 'think',
        language: 'hi',
        history: [
          { id: '1', sender: 'user', text: 'मैं बहुत परेशान हूँ', timestamp: '10:00' },
          { id: '2', sender: 'mitra', text: 'क्या बात है?', timestamp: '10:01' },
        ],
      },
      {
        apiKey: 'fake-key',
        client: {
          chat: {
            completions: {
              create: async (params) => {
                capturedMessages = params.messages;
                return { choices: [{ message: { content: 'हम साथ में देख सकते हैं।' } }] };
              },
            },
          },
        },
      }
    );
    assert(res.ok === true, 'Multi-turn Hindi call succeeded');
    assert(capturedMessages?.length === 4, `System + 2 history + 1 user = 4 messages (got ${capturedMessages?.length})`);
    assert(capturedMessages?.[0]?.role === 'system', 'First message is system prompt');
    assert(capturedMessages?.[2]?.role === 'assistant', 'Mitra history mapped to assistant');
  }

  // 5. Real API test if GROQ_API_KEY is present
  const realKey = getGroqApiKey();
  if (realKey) {
    console.log('\n🌐 Running REAL Groq API tests...');
    const enRes = await callGroqCompanion({
      userInput: 'I had a really exhausting day with college assignments.',
      intention: 'listen',
      language: 'en',
      history: [],
    });
    assert(enRes.ok === true && Boolean(enRes.text), `Real EN response: "${enRes.text?.slice(0, 80)}..."`);

    const multiRes = await callGroqCompanion({
      userInput: 'What did I just say was exhausting me?',
      intention: 'listen',
      language: 'en',
      history: [
        { id: 'u1', sender: 'user', text: 'I had a really exhausting day with college assignments.', timestamp: '10:00' },
        { id: 'm1', sender: 'mitra', text: enRes.text || 'That sounds heavy.', timestamp: '10:01' },
      ],
    });
    assert(multiRes.ok === true && /assignment|college/i.test(multiRes.text || ''), `Real multi-turn memory: "${multiRes.text?.slice(0, 80)}..."`);

    const hiRes = await callGroqCompanion({
      userInput: 'आज मन थोड़ा भारी लग रहा है।',
      intention: 'listen',
      language: 'hi',
      history: [],
    });
    assert(hiRes.ok === true && Boolean(hiRes.text), `Real HI response: "${hiRes.text?.slice(0, 80)}..."`);
  } else {
    console.log('\n⚠️  GROQ_API_KEY not set — skipped live Groq API test.');
  }

  console.log(`\n${'─'.repeat(40)}`);
  console.log(`Total: ${passed + failed} | ✅ Passed: ${passed} | ❌ Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

