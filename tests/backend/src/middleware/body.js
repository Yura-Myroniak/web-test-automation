import { HttpError, badRequest } from '../errors.js';

const MAX_BYTES = 100_000;

// Зчитує тіло запиту й розбирає JSON. Занадто велике або некоректне тіло — помилка.
export async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new HttpError(413, 'Тіло запиту занадто велике.');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  try {
    const data = JSON.parse(text);
    if (data === null || typeof data !== 'object' || Array.isArray(data))
      throw badRequest('Тіло запиту має бути JSON-об\'єктом.');
    return data;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw badRequest('Некоректний JSON у тілі запиту.');
  }
}
