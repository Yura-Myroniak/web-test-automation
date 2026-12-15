// Єдиний тип помилки з HTTP-статусом. Контролери й сервіси кидають HttpError,
// а middleware errorHandler перетворює його на JSON-відповідь.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (message, details) => new HttpError(400, message, details);
export const unauthorized = (message = 'Потрібна автентифікація.') => new HttpError(401, message);
export const forbidden = (message = 'Недостатньо прав для виконання операції.') => new HttpError(403, message);
export const notFound = (message = 'Ресурс не знайдено.') => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);
