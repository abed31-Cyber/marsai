import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

const TOKEN_CIPHER_ALGO = 'aes-256-gcm';
const TOKEN_CIPHER_PREFIX = 'enc:v1';

const getTokenEncryptionKey = () => {
  const raw = String(process.env.YOUTUBE_TOKEN_ENCRYPTION_KEY || '').trim();
  if (!raw) {
    throw new Error('YOUTUBE_TOKEN_ENCRYPTION_KEY is missing on server.');
  }
  return createHash('sha256').update(raw).digest();
};

export const encryptYoutubeToken = (plainToken) => {
  const value = String(plainToken || '').trim();
  if (!value) return null;

  const key = getTokenEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(TOKEN_CIPHER_ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${TOKEN_CIPHER_PREFIX}:${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
};

export const decryptYoutubeToken = (ciphertext) => {
  const raw = String(ciphertext || '').trim();
  if (!raw) return null;

  const segments = raw.split(':');
  if (segments.length !== 5 || `${segments[0]}:${segments[1]}` !== TOKEN_CIPHER_PREFIX) {
    throw new Error('Unsupported token ciphertext format.');
  }

  const iv = Buffer.from(segments[2], 'base64');
  const authTag = Buffer.from(segments[3], 'base64');
  const encrypted = Buffer.from(segments[4], 'base64');

  const key = getTokenEncryptionKey();
  const decipher = createDecipheriv(TOKEN_CIPHER_ALGO, key, iv);
  decipher.setAuthTag(authTag);

  const plain = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8').trim();
  return plain || null;
};
