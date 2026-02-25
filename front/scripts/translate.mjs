import fs from 'fs';
import path from 'path';

const root = process.cwd();
const frPath = path.join(root, 'src', 'locales', 'fr.json');
const enPath = path.join(root, 'src', 'locales', 'en.json');
const baseUrl = process.env.BERGAMOT_URL || 'http://localhost:8081';
const waitAttempts = Number.parseInt(process.env.BERGAMOT_WAIT_ATTEMPTS || '60', 10);
const waitDelayMs = Number.parseInt(process.env.BERGAMOT_WAIT_DELAY_MS || '2000', 10);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const endpoint = `${baseUrl.replace(/\/+$/, '')}/v1/translate`;

const waitForBergamot = async (attempts = waitAttempts, delayMs = waitDelayMs) => {
  const payload = {
    from: 'fr',
    to: 'en',
    text: 'Bonjour',
  };
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok || res.status >= 400) return;
    } catch {
      // ignore and retry
    }
    await sleep(delayMs);
  }
  throw new Error(`Bergamot service not reachable at ${baseUrl}`);
};

const readJson = (file, fallback = {}) => {
  if (!fs.existsSync(file)) return { ...fallback };
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return { ...fallback };
  }
};

const isLikelyLiteralToken = (value) => {
  const text = String(value || '').trim();
  if (!text) return true;
  if (/^(https?:\/\/|www\.)/i.test(text)) return true;
  if (/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text)) return true;
  if (/^[0-9\s.,:;/%()+\-_=*#|\[\]{}<>]+$/.test(text)) return true;
  if (/^[A-Z0-9 .:+/_-]+$/.test(text)) return true;
  return false;
};

const shouldTranslate = (key, frValue, enValue) => {
  if (typeof frValue !== 'string') return false;
  const frText = frValue.trim();
  if (!frText) return false;

  if (typeof enValue !== 'string') return true;
  const enText = enValue.trim();
  if (!enText || enText === '__TODO__') return true;
  if (enText !== frText && enText !== key) return false;
  if (isLikelyLiteralToken(frText)) return false;
  return true;
};

const countPendingTranslations = (frObj, enObj, pathParts = [], stats = { scanned: 0, pending: 0 }) => {
  for (const [key, value] of Object.entries(frObj || {})) {
    const nextPath = [...pathParts, key];
    const enValue = enObj ? enObj[key] : undefined;

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      countPendingTranslations(value, enValue || {}, nextPath, stats);
      continue;
    }
    if (typeof value !== 'string') continue;

    stats.scanned += 1;
    if (shouldTranslate(nextPath.join('.'), value, enValue)) {
      stats.pending += 1;
    }
  }
  return stats;
};

const translateText = async (text) => {
  const payload = {
    text,
    from: 'fr',
    to: 'en',
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Translate failed (${res.status}): ${body}`);
  }
  const data = await res.json();
  return data.result || data.text || data.translatedText || text;
};

const translateObject = async (frObj, enObj, pathParts = [], stats = { translated: 0, reused: 0, errors: 0 }) => {
  const result = Array.isArray(frObj) ? [] : { ...(enObj || {}) };
  const entries = Object.entries(frObj || {});
  for (const [key, value] of entries) {
    const nextPath = [...pathParts, key];
    const enValue = enObj ? enObj[key] : undefined;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      result[key] = await translateObject(value, enValue || {}, nextPath, stats);
      continue;
    }
    if (Array.isArray(value)) {
      if (Array.isArray(enValue) && enValue.length) {
        result[key] = enValue.slice();
      } else {
        result[key] = value.slice();
      }
      continue;
    }
    if (shouldTranslate(nextPath.join('.'), value, enValue)) {
      try {
        result[key] = await translateText(value);
        stats.translated += 1;
      } catch (err) {
        console.error(`Translate error for ${nextPath.join('.')}:`, err.message);
        stats.errors += 1;
        result[key] = enValue || value;
      }
    } else {
      result[key] = enValue ?? value;
      if (typeof value === 'string') stats.reused += 1;
    }
  }
  return result;
};

const main = async () => {
  const fr = readJson(frPath, {});
  const enExisting = readJson(enPath, {});
  const scan = countPendingTranslations(fr, enExisting);
  console.log(`i18n:translate scan -> ${scan.scanned} keys, ${scan.pending} pending`);

  if (scan.pending > 0) {
    console.log(
      `i18n:translate waiting for Bergamot (${waitAttempts} attempts x ${waitDelayMs}ms) at ${baseUrl}`
    );
    await waitForBergamot();
  }

  const stats = { translated: 0, reused: 0, errors: 0 };
  const translated = await translateObject(fr, enExisting, [], stats);
  fs.writeFileSync(enPath, `${JSON.stringify(translated, null, 2)}\n`, 'utf8');
  console.log(
    `i18n:translate done (${stats.translated} translated, ${stats.reused} reused, ${stats.errors} errors)`
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
