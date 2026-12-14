import { forbidden, unauthorized } from '../errors.js';

// Витягує користувача з заголовка Authorization: Bearer <token>.
// Немає заголовка — запит анонімний (null); токен є, але недійсний — 401.
export function authenticate(req, authService) {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Заголовок Authorization має вигляд: Bearer <token>.');
  return authService.authenticate(token);
}

// Перевірка доступу до маршруту: потрібна автентифікація та (опційно) одна з ролей
export function authorize(route, user) {
  if (!route.auth) return;
  if (!user) throw unauthorized();
  if (route.roles && !route.roles.includes(user.role)) throw forbidden();
}
