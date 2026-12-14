import { badRequest, notFound } from '../errors.js';
import { PASS_RATE_NAMES, getPassRateStrategy } from '../patterns/strategy/passRateStrategies.js';
import { parseId } from './testCaseService.js';

// Вибір алгоритму обчислення успішності: ?rate=executed (за замовчуванням) або ?rate=strict.
// Сервіс залежить від інтерфейсу стратегії, а не від конкретних формул.
function resolveStrategy(query = {}) {
  const strategy = getPassRateStrategy(query.rate);
  if (!strategy) throw badRequest(`Параметр rate має бути одним із: ${PASS_RATE_NAMES.join(', ')}.`);
  return strategy;
}

const withPassRate = (run, strategy) => ({ ...run, passRate: strategy.calculate(run), passRateStrategy: strategy.name });

export function createRunService({ runs }) {
  return {
    list(query) {
      const strategy = resolveStrategy(query);
      return runs.findAll().map((run) => withPassRate(run, strategy));
    },
    get(rawId, query) {
      const strategy = resolveStrategy(query);
      const id = parseId(rawId);
      const run = runs.findById(id);
      if (!run) throw notFound('Прогін не знайдено.');
      return { ...withPassRate(run, strategy), results: runs.findResults(id) };
    },
  };
}
