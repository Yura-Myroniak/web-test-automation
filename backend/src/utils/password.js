import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Пароль ніколи не зберігається відкрито: зберігаємо сіль і хеш scrypt.
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  const [algorithm, saltHex, hashHex] = String(stored).split('$');
  if (algorithm !== 'scrypt') return false;
  const expected = Buffer.from(hashHex, 'hex');
  const hash = await scryptAsync(password, Buffer.from(saltHex, 'hex'), 64);
  return hash.length === expected.length && timingSafeEqual(hash, expected);
}
