// Журнал подій: кожен запит записується як "час метод шлях статус тривалість".
export function createLogger(enabled) {
  return {
    request(method, path, status, ms, user) {
      if (enabled) console.log(`${new Date().toISOString()} ${method} ${path} -> ${status} (${ms} мс)${user ? ` [${user.username}]` : ''}`);
    },
    info(message) {
      if (enabled) console.log(`${new Date().toISOString()} INFO ${message}`);
    },
    error(error) {
      console.error(`${new Date().toISOString()} ERROR`, error);
    },
  };
}
