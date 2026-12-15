const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,30}$/;

export function validateCredentials(data, { strictPassword }) {
  const errors = {};
  const username = typeof data.username === 'string' ? data.username.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';

  if (!username) errors.username = 'Введіть логін.';
  else if (strictPassword && !USERNAME_PATTERN.test(username))
    errors.username = 'Логін: 3–30 символів (літери, цифри, _ . -).';

  if (!password) errors.password = 'Введіть пароль.';
  else if (strictPassword && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)))
    errors.password = 'Пароль має містити щонайменше 8 символів, літери та цифри.';

  return { errors, clean: { username, password } };
}
