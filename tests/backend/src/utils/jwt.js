import crypto from 'node:crypto';

// Мінімальна реалізація JWT (HS256) на вбудованому модулі crypto.
const sign = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest();

export function signToken(payload, secret, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds })).toString('base64url');
  const signature = sign(`${header}.${body}`, secret).toString('base64url');
  return `${header}.${body}.${signature}`;
}

// Повертає payload, якщо підпис правильний і термін дії не минув, інакше null.
export function verifyToken(token, secret) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;

  const expected = sign(`${header}.${body}`, secret);
  const given = Buffer.from(signature, 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
  } catch {
    return null;
  }
}
