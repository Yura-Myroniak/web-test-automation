export function createRunController(service) {
  return {
    list: () => ({ status: 200, body: service.list() }),
    get: ({ params }) => ({ status: 200, body: service.get(params.id) }),
  };
}
