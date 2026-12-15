import { badRequest, conflict, unauthorized } from '../errors.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { validateCredentials } from '../validators/authValidator.js';

// Ніколи не повертаємо хеш пароля клієнту
const publicUser = ({ id, username, role }) => ({ id, username, role });

export function createAuthService({ users }, config) {
  return {
    // Публічна реєстрація завжди створює роль «tester»; admin створюється лише на сервері
    async register(data) {
      const { errors, clean } = validateCredentials(data, { strictPassword: true });
      if (Object.keys(errors).length) throw badRequest(Object.values(errors)[0], errors);
      if (users.findByUsername(clean.username)) throw conflict(`Користувач ${clean.username} уже існує.`);
      const user = users.create({
        username: clean.username,
        passwordHash: await hashPassword(clean.password),
        role: 'tester',
      });
      return publicUser(user);
    },

    async login(data) {
      const { errors, clean } = validateCredentials(data, { strictPassword: false });
      if (Object.keys(errors).length) throw badRequest(Object.values(errors)[0], errors);
      const user = users.findByUsername(clean.username);
      // Однакове повідомлення для неіснуючого логіна й неправильного пароля — не розкриваємо, що саме не так
      if (!user || !(await verifyPassword(clean.password, user.passwordHash)))
        throw unauthorized('Невірний логін або пароль.');
      const token = signToken({ sub: user.id, role: user.role }, config.jwtSecret, config.jwtTtlSeconds);
      return { token, tokenType: 'Bearer', expiresIn: config.jwtTtlSeconds, user: publicUser(user) };
    },

    // Перевіряє токен і повертає актуального користувача з БД
    authenticate(token) {
      const payload = verifyToken(token, config.jwtSecret);
      const user = payload && users.findById(payload.sub);
      if (!user) throw unauthorized('Недійсний або прострочений токен.');
      return publicUser(user);
    },

    // Створює службового користувача (admin, tester) під час запуску, якщо його ще немає
    async ensureUser(username, password, role) {
      if (users.findByUsername(username)) return;
      users.create({ username, passwordHash: await hashPassword(password), role });
    },
  };
}
