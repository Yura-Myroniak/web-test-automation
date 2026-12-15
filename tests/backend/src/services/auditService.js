export function createAuditService({ audit }) {
  return { list: () => audit.findAll() };
}
