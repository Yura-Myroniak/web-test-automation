// Конкретний спостерігач: пише подію в журнал сервера (консоль).
export class LogObserver {
  constructor(logger) {
    this.logger = logger;
  }

  update({ type, entityCode, actor }) {
    this.logger.info(`Подія ${type}: ${entityCode} (користувач ${actor})`);
  }
}
