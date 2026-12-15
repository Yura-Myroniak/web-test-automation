export function createRunController(service) {
  return {
    list: ({ query }) => ({ status: 200, body: service.list(query) }),
    get: ({ params, query }) => ({ status: 200, body: service.get(params.id, query) }),
  };
}
