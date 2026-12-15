// Таблиця маршрутів. auth: true — потрібен токен; roles — дозволені ролі.
export function buildRoutes({ controllers: c }) {
  const writers = ['admin', 'tester'];
  return [
    { method: 'GET', path: '/api/health', handler: () => ({ status: 200, body: { status: 'ok' } }) },

    { method: 'POST', path: '/api/auth/register', handler: c.auth.register },
    { method: 'POST', path: '/api/auth/login', handler: c.auth.login },
    { method: 'GET', path: '/api/auth/me', auth: true, handler: c.auth.me },

    { method: 'GET', path: '/api/suites', handler: c.suites.list },
    { method: 'GET', path: '/api/suites/:id', handler: c.suites.get },

    { method: 'GET', path: '/api/testcases', handler: c.testCases.list },
    { method: 'GET', path: '/api/testcases/:id', handler: c.testCases.get },
    { method: 'POST', path: '/api/testcases', auth: true, roles: writers, handler: c.testCases.create },
    { method: 'PUT', path: '/api/testcases/:id', auth: true, roles: writers, handler: c.testCases.replace },
    { method: 'PATCH', path: '/api/testcases/:id', auth: true, roles: writers, handler: c.testCases.patch },
    { method: 'DELETE', path: '/api/testcases/:id', auth: true, roles: ['admin'], handler: c.testCases.remove },

    { method: 'GET', path: '/api/audit', auth: true, roles: ['admin'], handler: c.audit.list },

    { method: 'GET', path: '/api/runs', handler: c.runs.list },
    { method: 'GET', path: '/api/runs/:id', handler: c.runs.get },
  ];
}

// '/api/testcases/:id' → регулярний вираз з іменованою групою
function compile(path) {
  const pattern = path.replace(/:(\w+)/g, '(?<$1>[^/]+)');
  return new RegExp(`^${pattern}/?$`);
}

export function createRouter(routes) {
  const compiled = routes.map((route) => ({ ...route, regex: compile(route.path) }));
  return function match(method, pathname) {
    const sameMethod = [];
    const samePath = [];
    for (const route of compiled) {
      const found = route.regex.exec(pathname);
      if (!found) continue;
      samePath.push(route.method);
      if (route.method === method) sameMethod.push({ route, params: { ...found.groups } });
    }
    if (sameMethod.length) return { ...sameMethod[0] };
    return { allowed: samePath }; // шлях існує, але метод інший — відповідь 405
  };
}
