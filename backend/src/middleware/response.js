import { HttpError } from '../errors.js';

export function corsHeaders(config) {
  return {
    'Access-Control-Allow-Origin': config.corsOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  };
}

export function send(res, config, status, body, extraHeaders = {}) {
  const headers = { ...corsHeaders(config), ...extraHeaders };
  if (body === null || body === undefined) {
    res.writeHead(status, headers).end();
  } else {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers }).end(JSON.stringify(body));
  }
}

// Централізована обробка помилок: HttpError → відповідний статус,
// будь-яка інша помилка → 500 без розкриття внутрішніх деталей клієнту.
// Формат: { status, message, details?, error }. Поле error дублює message
// для сумісності з фронтендом лаб. 6–7.
export function sendError(res, config, error, logger) {
  const known = error instanceof HttpError;
  if (!known) logger.error(error);
  const status = known ? error.status : 500;
  const message = known ? error.message : 'Внутрішня помилка сервера.';
  const body = { status, message, error: message };
  if (known && error.details) body.details = error.details;
  send(res, config, status, body);
  return status;
}
