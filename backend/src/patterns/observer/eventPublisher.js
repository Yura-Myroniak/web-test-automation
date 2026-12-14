// Observer (Спостерігач): Subject. Видавець подій не знає, хто на них підписаний,
// і не залежить від конкретних спостерігачів — лише від методу update(event).
export class EventPublisher {
  #observers = [];
  #onError;

  // onError викликається, якщо спостерігач кинув помилку: збій журналювання
  // не повинен ламати вже виконану бізнес-операцію (зміна збережена в БД).
  constructor({ onError = () => {} } = {}) {
    this.#onError = onError;
  }

  subscribe(observer) {
    if (typeof observer?.update !== 'function') throw new TypeError('Спостерігач має мати метод update(event)');
    if (!this.#observers.includes(observer)) this.#observers.push(observer);
  }

  unsubscribe(observer) {
    this.#observers = this.#observers.filter((item) => item !== observer);
  }

  get size() {
    return this.#observers.length;
  }

  publish(event) {
    for (const observer of this.#observers) {
      try {
        observer.update(event);
      } catch (error) {
        this.#onError(error, observer, event);
      }
    }
  }
}
