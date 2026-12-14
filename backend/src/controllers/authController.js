export function createAuthController(service) {
  return {
    register: async ({ body }) => ({ status: 201, body: await service.register(body) }),
    login: async ({ body }) => ({ status: 200, body: await service.login(body) }),
    me: ({ user }) => ({ status: 200, body: user }),
  };
}
