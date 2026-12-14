export function createAuditController(service) {
  return { list: () => ({ status: 200, body: service.list() }) };
}
