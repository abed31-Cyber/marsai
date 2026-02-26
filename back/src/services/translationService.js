const DEFAULT_BERGAMOT_URL = 'http://bergamot:8080';
const MAX_CACHE_SIZE = 200;

const translationCache = new Map();

const normalizeLanguage = (value, fallback) => {
  const raw = String(value || fallback || '').trim().toLowerCase();
  const short = raw.split('-')[0];
  return /^[a-z]{2,5}$/.test(short) ? short : fallback;
};

const getBergamotEndpoint = () => {
  const baseUrl = String(process.env.BERGAMOT_URL || DEFAULT_BERGAMOT_URL)
    .trim()
    .replace(/\/+$/, '');
  return `${baseUrl}/v1/translate`;
};

const setCache = (key, value) => {
  translationCache.set(key, value);
  if (translationCache.size <= MAX_CACHE_SIZE) return;
  const oldestKey = translationCache.keys().next().value;
  if (oldestKey) translationCache.delete(oldestKey);
};

export const translateText = async ({ text, from = 'fr', to = 'en' } = {}) => {
  const sourceText = String(text || '').trim();
  if (!sourceText) return '';

  const sourceLang = normalizeLanguage(from, 'fr');
  const targetLang = normalizeLanguage(to, 'en');
  if (sourceLang === targetLang) return sourceText;

  const cacheKey = `${sourceLang}:${targetLang}:${sourceText}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  const response = await fetch(getBergamotEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: sourceText,
      from: sourceLang,
      to: targetLang,
    }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = payload?.error || payload?.message || `HTTP ${response.status}`;
    const error = new Error(`Translation service failed: ${detail}`);
    error.statusCode = 502;
    throw error;
  }

  const translated =
    String(payload?.result || payload?.translatedText || payload?.text || '').trim() || sourceText;
  setCache(cacheKey, translated);
  return translated;
};

