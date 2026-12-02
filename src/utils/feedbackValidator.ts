export interface FeedbackValidationResult {
  ok: boolean;
  reason?: string;
  wordCount: number;
  charCount: number;
  meetsOfferThreshold: boolean;
}

const KEYBOARD_MASH_PATTERNS = [
  'asdf',
  'sdfg',
  'dfgh',
  'qwer',
  'wert',
  'erty',
  'zxcv',
  'xcvb',
  'hjkl',
  'jklm',
  'bnm',
  'qaz',
  'wsx',
];

function hasExcessiveRepeats(text: string): boolean {
  return /(.)\1{3,}/i.test(text);
}

function looksLikeKeyboardMash(word: string): boolean {
  const lower = word.toLowerCase();
  if (KEYBOARD_MASH_PATTERNS.some((pat) => lower.includes(pat))) {
    return true;
  }
  const letters = lower.replace(/[^a-z]/g, '');
  if (letters.length >= 6) {
    const vowels = (letters.match(/[aeiouy]/g) || []).length;
    const ratio = vowels / letters.length;
    if (ratio < 0.16 || ratio > 0.85) return true;
  }
  return false;
}

export function validateFeedbackQuality(
  rawName: string,
  rawMessage: string
): FeedbackValidationResult {
  const cleanName = rawName.trim();
  const cleanMsg = rawMessage.trim();

  // Require genuine visitor name (never empty or 'unknown')
  const alphaName = cleanName.replace(/[^a-zA-Z]/g, '');
  if (
    alphaName.length < 2 ||
    cleanName.toLowerCase() === 'unknown' ||
    cleanName.toLowerCase() === 'test' ||
    hasExcessiveRepeats(cleanName) ||
    looksLikeKeyboardMash(cleanName)
  ) {
    return {
      ok: false,
      wordCount: 0,
      charCount: cleanMsg.length,
      meetsOfferThreshold: false,
      reason: 'Please enter your real name to submit verified feedback.',
    };
  }

  const tokens = cleanMsg
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
    .filter(Boolean);

  const realWords = tokens.filter((w) => /[a-zA-Z]{2,}/.test(w));
  const wordCount = realWords.length;
  const charCount = cleanMsg.length;

  // Enforce 2-3 meaningful lines (~18 words and 105+ characters minimum)
  if (wordCount < 18 || charCount < 105) {
    return {
      ok: false,
      wordCount,
      charCount,
      meetsOfferThreshold: false,
      reason: `Please write at least 2–3 meaningful lines (currently ${wordCount}/18 words) describing your experience to unlock submission and claim your 1–2% offer.`,
    };
  }

  if (hasExcessiveRepeats(cleanMsg)) {
    return {
      ok: false,
      wordCount,
      charCount,
      meetsOfferThreshold: false,
      reason: 'Repeated filler characters detected. Please share genuine, readable feedback.',
    };
  }

  // Check diversity so single-word spam ("good good good...") is blocked
  const lowerWords = realWords.map((w) => w.toLowerCase());
  const uniqueWords = new Set(lowerWords);
  const diversity = uniqueWords.size / lowerWords.length;
  if (diversity < 0.45) {
    return {
      ok: false,
      wordCount,
      charCount,
      meetsOfferThreshold: false,
      reason: 'Your message repeats the same words. Please share specific 2–3 line details so we can activate your 1–2% offer.',
    };
  }

  // Check gibberish mash ratio and overall vowel health
  const mashWords = lowerWords.filter((w) => looksLikeKeyboardMash(w));
  if (mashWords.length > 1 || mashWords.length / lowerWords.length > 0.12) {
    return {
      ok: false,
      wordCount,
      charCount,
      meetsOfferThreshold: false,
      reason: 'Random or unclear text cannot be submitted. Write a genuine review to claim your 1–2% offer.',
    };
  }

  const allLetters = cleanMsg.replace(/[^a-zA-Z]/g, '').toLowerCase();
  const totalVowels = (allLetters.match(/[aeiouy]/g) || []).length;
  const overallVowelRatio = allLetters.length > 0 ? totalVowels / allLetters.length : 0;
  if (overallVowelRatio < 0.25 || overallVowelRatio > 0.65) {
    return {
      ok: false,
      wordCount,
      charCount,
      meetsOfferThreshold: false,
      reason: 'Feedback text appears unreadable. Please enter a clear 2–3 line review.',
    };
  }

  return {
    ok: true,
    wordCount,
    charCount,
    meetsOfferThreshold: true,
  };
}
