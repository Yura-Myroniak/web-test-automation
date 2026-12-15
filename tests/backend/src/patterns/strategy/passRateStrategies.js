// Strategy (Стратегія): сімейство взаємозамінних алгоритмів обчислення успішності прогону.
// Клієнтський код (runService) залежить лише від методу calculate(counts).

export class PassRateStrategy {
  get name() {
    throw new Error('Не реалізовано');
  }

  // counts = { passed, failed, skipped } → відсоток 0–100 з одним знаком після коми
  calculate() {
    throw new Error('Не реалізовано');
  }
}

const percent = (part, whole) => (whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10);

// Пропущені тести не враховуються: passed / (passed + failed)
export class ExecutedOnlyStrategy extends PassRateStrategy {
  get name() {
    return 'executed';
  }
  calculate({ passed, failed }) {
    return percent(passed, passed + failed);
  }
}

// Суворий підхід: пропущений тест вважається непройденим: passed / (passed + failed + skipped)
export class StrictStrategy extends PassRateStrategy {
  get name() {
    return 'strict';
  }
  calculate({ passed, failed, skipped }) {
    return percent(passed, passed + failed + skipped);
  }
}

// Реєстр стратегій: новий алгоритм додається одним рядком, без змін у runService
const strategies = new Map([new ExecutedOnlyStrategy(), new StrictStrategy()].map((s) => [s.name, s]));

export const DEFAULT_PASS_RATE = 'executed';
export const PASS_RATE_NAMES = [...strategies.keys()];

export function getPassRateStrategy(name = DEFAULT_PASS_RATE) {
  return strategies.get(name) ?? null;
}
