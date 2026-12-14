// Controller: приймає вже розібраний запит, викликає сервіс і формує HTTP-відповідь
// (статус + тіло). Бізнес-логіки тут немає.
export function createTestCaseController(service) {
  return {
    list: ({ query }) => ({ status: 200, body: service.list(query) }),
    get: ({ params }) => ({ status: 200, body: service.get(params.id) }),
    create: ({ body, user }) => ({ status: 201, body: service.create(body, { actor: user }) }),
    replace: ({ params, body, user }) => ({ status: 200, body: service.update(params.id, body, { actor: user }) }),
    patch: ({ params, body, user }) => ({
      status: 200,
      body: service.update(params.id, body, { partial: true, actor: user }),
    }),
    remove: ({ params, user }) => {
      service.remove(params.id, { actor: user });
      return { status: 204, body: null };
    },
  };
}
