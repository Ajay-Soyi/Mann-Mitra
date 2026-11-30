import { ChatMessage, ConversationIntention, Language } from '../types';

export interface CompanionContext {
  intention: ConversationIntention | null;
  language: Language;
  history: ChatMessage[];
}

export type ErrorKind =
  | 'retryable'
  | 'auth'
  | 'model_not_found'
  | 'invalid'
  | 'timeout'
  | 'unknown';

export interface CompanionResponse {
  text: string;
  isSafetyNotice?: boolean;
  isAI?: boolean;
  error?: string;
  errorKind?: ErrorKind;
  modelUsed?: string;
}

export interface IntentionOption {
  id: ConversationIntention;
  title: string;
  subtitle: string;
  introEn: string;
  introHi: string;
}

export const INTENTION_OPTIONS: IntentionOption[] = [
  {
    id: 'listen',
    title: 'I just want someone to listen.',
    subtitle: 'Share freely without needing to fix anything right now.',
    introEn:
      "I'm here to listen. You don't have to organise your thoughts perfectly. Start wherever you feel comfortable.",
    introHi:
      'मैं सुनने के लिए यहाँ हूँ। आपको अपने विचारों को बिल्कुल सही तरीके से सजाने की ज़रूरत नहीं है। जहाँ से सहज लगे, वहाँ से शुरू करें।',
  },
  {
    id: 'understand',
    title: "Help me understand what I'm feeling.",
    subtitle: 'Gently untangle mixed or heavy emotions.',
    introEn:
      "Let's take it slowly. What has been sitting on your mind today, and how does it feel in your body or thoughts?",
    introHi:
      'आइए इसे धीरे-धीरे समझते हैं। आज आपके मन में क्या चल रहा है, और आप कैसा महसूस कर रहे हैं?',
  },
  {
    id: 'think',
    title: 'Help me think through a problem.',
    subtitle: 'Look at a situation calmly, one piece at a time.',
    introEn:
      "We can break it down together without rushing. What is the situation you're trying to figure out right now?",
    introHi:
      'हम बिना जल्दबाज़ी किए इसे साथ में समझ सकते हैं। अभी आप किस स्थिति को लेकर सोच रहे हैं?',
  },
  {
    id: 'next_step',
    title: 'Help me decide on a small next step.',
    subtitle: 'Find one realistic, manageable action for today.',
    introEn:
      "Let's keep it small and realistic. What is going on today, and what feels like the hardest part to start?",
    introHi:
      'आइए इसे छोटा और आसान रखते हैं। आज क्या चल रहा है, और किस बात से शुरुआत करना सबसे मुश्किल लग रहा है?',
  },
];

const CRISIS_KEYWORDS = [
  'suicide',
  'kill myself',
  'end my life',
  'want to die',
  'self harm',
  'self-harm',
  'hurt myself',
  'no reason to live',
  'marna chahta',
  'marna chahti',
  'khud ko nuksan',
  'jeena nahi chahta',
  'jeena nahi chahti',
];

function hasCrisisSignal(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

function crisisResponse(isHindi: boolean): CompanionResponse {
  return {
    isSafetyNotice: true,
    isAI: false,
    text: isHindi
      ? 'आप अभी बहुत कठिन दौर से गुज़र रहे हैं, यह सुनकर मुझे चिंता हो रही है। कृपया इस समय अकेले न रहें—किसी विश्वसनीय मित्र, परिवार के सदस्य या विशेषज्ञ से तुरंत बात करें। भारत में आप Tele-MANAS (14416 या 1800-891-4416) पर 24/7 निःशुल्क बात कर सकते हैं, या आपात स्थिति में 112 पर कॉल करें।'
      : "I hear how much pain you're in right now, and your safety matters. You don't have to carry this alone—please reach out to someone you trust or a trained support person right away. In India, you can call Tele-MANAS at 14416 or 1800-891-4416 (24/7 free & confidential), or call 112 if you are in immediate danger.",
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface RetryCallbacks {
  onRetrying?: (attempt: number, delayMs: number, totalAttempts: number) => void;
}

function pickNonRepeating(options: string[], history: ChatMessage[], seed: number): string {
  const recentMitra = new Set(
    history
      .filter((m) => m.sender === 'mitra')
      .slice(-4)
      .map((m) => m.text)
  );
  const fresh = options.filter((opt) => !recentMitra.has(opt));
  const pool = fresh.length > 0 ? fresh : options;
  return pool[Math.abs(seed) % pool.length];
}

function localFallbackReply(
  userInput: string,
  context: CompanionContext
): string {
  const lower = userInput.toLowerCase().trim();
  const isHindi = context.language === 'hi';
  const seed =
    userInput.length * 7 +
    context.history.length * 13 +
    (userInput.charCodeAt(0) || 0);

  // 1. Happiness / good news
  if (
    /\b(happy|glad|great|good news|excited|joy|relieved|feeling good|proud|wonderful|awesome)\b/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'यह सुनकर बहुत अच्छा लगा! आज कुछ खास हुआ, या बस मन हल्का लग रहा है?',
            'वाह, यह सुनना सुकून देता है। आज किस बात ने आपको यह खुशी दी?',
          ]
        : [
            "That's lovely to hear! Was there something that happened today, or is it just one of those days when things feel a little lighter?",
            "I'm glad today feels good for you. Enjoy that lightness while it's here.",
            'Nice—what brought on the good mood today?',
          ],
      context.history,
      seed
    );
  }

  // 2. Explicit "just listen / no advice"
  if (
    /don't want advice|no advice|just listen|someone to listen|just want to vent|want to vent/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'बिल्कुल ठीक है। अभी कुछ भी सुलझाने की ज़रूरत नहीं है—मैं सुन रहा हूँ, जो मन में हो कहिए।',
            'कोई सलाह नहीं, बस सुन रहा हूँ। आप अपनी रफ़्तार से बोल सकते हैं।',
          ]
        : [
            "That's completely okay. You don't have to figure anything out right now. I'm here to listen—tell me whatever is on your mind.",
            "Understood. No advice from me, just space for you to say what you need to say.",
          ],
      context.history,
      seed
    );
  }

  // 3. Failure / exam / academic pressure
  if (
    /fail|failed|exam|marks|grade|cgpa|study|studies|college|assignment|padhai|syllabus/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'यह सुनकर दुख हुआ, खासकर जब आपने मेहनत की हो। क्या आप बताना चाहेंगे कि क्या हुआ?',
            'पढ़ाई और परीक्षा का दबाव काफी भारी लग सकता है। अभी किस बात की चिंता सबसे ज़्यादा है?',
          ]
        : [
            "I'm sorry. That must feel really disappointing, especially if you've been putting effort into it. Do you want to talk about what happened?",
            'Academic pressure can wear you down quickly when everything feels high-stakes. Which part is weighing on you right now?',
            "That's a tough hit to take. Take a breath—I'm here if you want to unpack how it went.",
          ],
      context.history,
      seed
    );
  }

  // 4. Career uncertainty / job
  if (
    /career|job|interview|placement|internship|unemployed|future|salary|resume|naukri/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'करियर को लेकर अनिश्चितता थकाने वाली हो सकती है। क्या आप यह नहीं समझ पा रहे कि क्या पसंद है, या गलत चुनाव करने का डर है?',
            'आगे का रास्ता साफ न दिखे तो उलझन होना स्वाभाविक है। अभी किस निर्णय को लेकर सबसे ज़्यादा दबाव है?',
          ]
        : [
            "That uncertainty can be frustrating. Is the bigger problem that you aren't sure what interests you, or that you're worried about making the wrong choice?",
            "Career decisions can feel heavy when it seems like everyone else has it figured out. What's making it feel stuck right now?",
            'Job searches and future planning take a lot of emotional energy. You do not have to map out the next five years tonight.',
          ],
      context.history,
      seed
    );
  }

  // 5. Loneliness / disconnection
  if (
    /lonely|alone|isolated|no friends|disconnected|nobody|akela|akeli/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'लोगों के बीच रहकर भी अकेलापन महसूस होना बहुत कठिन हो सकता है। क्या हाल ही में कुछ बदला है?',
            'अकेलापन अंदर से काफी भारी लगता है। मैं यहाँ हूँ, आप इस बारे में जितना चाहें कह सकते हैं।',
          ]
        : [
            "Feeling disconnected can hurt, even when people are around. Has something changed recently, or has it been building up for a while?",
            "Loneliness can feel quiet and heavy at the same time. I'm glad you brought it up here.",
          ],
      context.history,
      seed
    );
  }

  // 6. Sadness / overwhelmed / stress
  if (
    /sad|down|cry|crying|overwhelm|too much|exhausted|burnt out|burnout|stress|stressed|anxious|anxiety|worried|thak|bojh/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'यह सुनकर समझ आता है कि आप पर अभी काफी बोझ है। अभी इस पल में सबसे ज़्यादा क्या भारी लग रहा है?',
            'जब सब कुछ एक साथ आ जाए तो मन थक जाता है। आप चाहें तो बस इतना बता सकते हैं कि दिन कैसा रहा।',
          ]
        : [
            "That sounds like a lot to carry right now. What part of it has been hitting you hardest?",
            "It makes sense that you're feeling drained when things keep piling up.",
            'When everything feels heavy at once, even explaining it can take effort. Take your time.',
          ],
      context.history,
      seed
    );
  }

  // 7. Asking for advice
  if (
    /what should i|should i|what do i do|help me decide|advice|suggest/i.test(
      lower
    )
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'चलिए इसे शांति से देखते हैं—इस स्थिति में कौन-सी बात सबसे ज़्यादा मायने रखती है आपके लिए?',
            'ज़रूर। पहले थोड़ा और बताइए कि आपके सामने कौन-कौन से विकल्प हैं?',
          ]
        : [
            "Let's think through it together. What are the options you're weighing right now, and which one feels least stressful?",
            'Before jumping to an answer, what feels like the main constraint you are dealing with here?',
          ],
      context.history,
      seed
    );
  }

  // 8. Casual / short greetings or check-ins
  if (
    /^(hi|hello|hey|namaste|ok|okay|fine|nothing much|not much|just checking in)\b/i.test(
      lower
    ) &&
    lower.length < 30
  ) {
    return pickNonRepeating(
      isHindi
        ? [
            'नमस्ते! आज आपका दिन कैसा जा रहा है?',
            'हाय, बताइए आज मन में क्या चल रहा है।',
          ]
        : [
            "Hey there. How's your day going so far?",
            'Hi—good to have you here. Anything particular on your mind today?',
          ],
      context.history,
      seed
    );
  }

  // 9. Context-aware multi-turn continuation (references earlier user messages if available)
  const earlierUserMsg = context.history
    .filter((m) => m.sender === 'user')
    .slice(-2, -1)[0];

  if (earlierUserMsg && earlierUserMsg.text.length > 8) {
    return pickNonRepeating(
      isHindi
        ? [
            'आपने जो पहले बताया और जो अभी कहा, दोनों जुड़े हुए लग रहे हैं। अभी सबसे ज़्यादा किस बात पर ध्यान देना ठीक लगेगा?',
            'मैं आपकी बात के साथ हूँ। आगे क्या हुआ?',
          ]
        : [
            "It sounds like this connects to what you mentioned a moment ago. How are you feeling about it now as you talk it out?",
            'I see what you mean. It makes sense why that has been sticking with you.',
          ],
      context.history,
      seed
    );
  }

  // 10. Varied general fallback by intention
  if (context.intention === 'listen') {
    return pickNonRepeating(
      isHindi
        ? [
            'मैं ध्यान से सुन रहा हूँ। आप बिना किसी झिझक के आगे बता सकते हैं।',
            'यह बात आपके लिए मायने रखती है, साफ दिख रहा है।',
          ]
        : [
            "I'm listening—feel free to keep going whenever you're ready.",
            'It sounds like that has really been sitting with you.',
            'Got it. Go on if there is more you want to get off your chest.',
          ],
      context.history,
      seed
    );
  }

  return pickNonRepeating(
    isHindi
      ? [
          'इस बारे में थोड़ा और बताएँगे? मैं समझना चाहता हूँ कि आपके लिए यह कैसा रहा।',
          'सुनने में यह आसान नहीं लग रहा। आगे क्या हुआ?',
        ]
      : [
          'Tell me a bit more about what that has been like for you.',
          'That sounds worth unpacking. What part of it stands out most to you?',
          'I hear you. What happened next?',
        ],
    context.history,
    seed
  );
}

export interface BackendAIStatus {
  groqConfigured: boolean;
  provider: 'groq';
  model: string;
}

export async function fetchBackendAIStatus(): Promise<BackendAIStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { groqConfigured: false, provider: 'groq', model: 'openai/gpt-oss-20b' };
    }
    const data = (await res.json()) as Partial<BackendAIStatus>;
    return {
      groqConfigured: Boolean(data.groqConfigured),
      provider: 'groq',
      model: data.model || 'openai/gpt-oss-20b',
    };
  } catch {
    return { groqConfigured: false, provider: 'groq', model: 'openai/gpt-oss-20b' };
  }
}

async function callGroqBackend(
  userInput: string,
  context: CompanionContext,
  callbacks?: RetryCallbacks
): Promise<{
  handled: boolean;
  response?: CompanionResponse;
}> {
  const MAX_CLIENT_RETRIES = 2;
  const CLIENT_TIMEOUT_MS = 25000;

  for (let attempt = 0; attempt <= MAX_CLIENT_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    try {
      const res = await fetch('/api/companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput,
          intention: context.intention,
          language: context.language,
          history: context.history,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      const data = (await res.json()) as {
        ok?: boolean;
        text?: string;
        model?: string;
        error?: string;
        errorKind?: string;
      };

      if (data.errorKind === 'not_configured') {
        return { handled: false };
      }

      if (res.ok && data.ok && data.text) {
        return {
          handled: true,
          response: {
            text: data.text,
            isAI: true,
            modelUsed: data.model,
          },
        };
      }

      const kind = (data.errorKind as ErrorKind | undefined) ?? 'unknown';
      if (kind === 'retryable' && attempt < MAX_CLIENT_RETRIES) {
        const delay = 1500 * Math.pow(2, attempt);
        callbacks?.onRetrying?.(attempt + 1, delay, MAX_CLIENT_RETRIES);
        await sleep(delay);
        continue;
      }

      return {
        handled: true,
        response: {
          text: '',
          isAI: false,
          errorKind: kind,
          error:
            data.error ||
            'Mitra could not reach Groq AI right now. Your message is safe. Please try again.',
        },
      };
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      if (isTimeout) {
        return {
          handled: true,
          response: {
            text: '',
            isAI: false,
            errorKind: 'timeout',
            error:
              'The request timed out while waiting for Mitra. Your message is safe. Please try again.',
          },
        };
      }

      if (attempt < MAX_CLIENT_RETRIES) {
        const delay = 1500 * Math.pow(2, attempt);
        callbacks?.onRetrying?.(attempt + 1, delay, MAX_CLIENT_RETRIES);
        await sleep(delay);
        continue;
      }

      return {
        handled: true,
        response: {
          text: '',
          isAI: false,
          errorKind: 'retryable',
          error:
            'Mitra is temporarily unavailable due to a network issue. Your message is safe. Please try again in a moment.',
        },
      };
    }
  }

  return { handled: false };
}

export async function generateCompanionReply(
  userInput: string,
  context: CompanionContext,
  callbacks?: RetryCallbacks
): Promise<CompanionResponse> {
  if (hasCrisisSignal(userInput)) {
    return crisisResponse(context.language === 'hi');
  }

  const groqResult = await callGroqBackend(userInput, context, callbacks);
  if (groqResult.handled && groqResult.response) {
    return groqResult.response;
  }

  return {
    text: localFallbackReply(userInput, context),
    isAI: false,
  };
}
