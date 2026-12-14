// Controller: приймає вже розібраний запит, викликає сервіс і формує HTTP-відповідь
// (статус + тіло). Бізнес-логіки тут немає.
export function createTestCaseController(service) {
  return {
    list: ({ query }) => ({ status: 200, body: service.list(query) }),
    get: ({ params }) => ({ status: 200, body: service.get(params.id) }),
    create: ({ body }) => ({ status: 201, body: service.create(body) }),
    replace: ({ params, body }) => ({ status: 200, body: service.update(params.id, body) }),
    patch: ({ params, body }) => ({ status: 200, body: service.update(params.id, body, { partial: true }) }),
    remove: ({ params }) => {
      service.remove(params.id);
      return { status: 204, body: null };
    },
  };
}
