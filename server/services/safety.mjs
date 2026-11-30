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
  'aatmhatya',
  'mar jao'
];

/**
 * Performs a basic safety check on the user input.
 * Returns true if a crisis signal is detected.
 */
export function checkCrisis(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * Returns a static crisis response message.
 */
export function getCrisisResponse(language) {
  const isHindi = language === 'hi';
  return {
    ok: true,
    status: 200,
    isSafetyNotice: true,
    text: isHindi
      ? 'आप अभी बहुत कठिन दौर से गुज़र रहे हैं, यह सुनकर मुझे चिंता हो रही है। कृपया इस समय अकेले न रहें—किसी विश्वसनीय मित्र, परिवार के सदस्य या विशेषज्ञ से तुरंत बात करें। भारत में आप Tele-MANAS (14416 या 1800-891-4416) पर 24/7 निःशुल्क बात कर सकते हैं, या आपात स्थिति में 112 पर कॉल करें।'
      : "I hear how much pain you're in right now, and your safety matters. You don't have to carry this alone—please reach out to someone you trust or a trained support person right away. In India, you can call Tele-MANAS at 14416 or 1800-891-4416 (24/7 free & confidential), or call 112 if you are in immediate danger.",
  };
}
