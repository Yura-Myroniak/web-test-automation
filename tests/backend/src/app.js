import { HttpError, notFound } from './errors.js';
import { authenticate, authorize } from './middleware/auth.js';
import { readJsonBody } from './middleware/body.js';
import { send, sendError } from './middleware/response.js';
import { buildRoutes, createRouter } from './routes.js';

// Створює обробник HTTP-запитів. Порядок обробки:
// CORS preflight → маршрутизація → автентифікація → авторизація → тіло → контролер → відповідь.
export function createApp(container, config, logger) {
  const match = createRouter(buildRoutes(container));

  return async function handler(req, res) {
    const started = Date.now();
    const url = new URL(req.url, 'http://localhost');
    let status = 500;
    let user = null;

    try {
      if (req.method === 'OPTIONS') {
        status = 204;
        send(res, config, 204, null);
        return;
      }

      const found = match(req.method, url.pathname);
      if (!found.route) {
        if (found.allowed.length) {
          throw new HttpError(405, 'Метод не підтримується для цього ресурсу.');
        }
        throw notFound('Ресурс не знайдено.');
      }

      user = authenticate(req, container.services.auth);
      authorize(found.route, user);

      const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readJsonBody(req) : undefined;
      const result = await found.route.handler({
        params: found.params,
        query: Object.fromEntries(url.searchParams),
        body,
        user,
      });
      status = result.status;
      send(res, config, status, result.body);
    } catch (error) {
      status = sendError(res, config, error, logger);
    } finally {
      logger.request(req.method, url.pathname + url.search, status, Date.now() - started, user);
    }
  };
}
