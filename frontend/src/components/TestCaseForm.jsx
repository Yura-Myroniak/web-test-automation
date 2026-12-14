import { useState } from 'react';
import { PRIORITIES, validateTestCase } from '../utils/validation.js';

// Форма створення/редагування. Якщо передано initial — режим редагування.
// Стан: values (поля), touched (які поля вже відвідано), submitted (була спроба
// надсилання), busy (запит у дорозі), serverError (відповідь API з помилкою).
export default function TestCaseForm({ initial, suites, existingCodes, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    code: initial?.code ?? '',
    title: initial?.title ?? '',
    suiteId: initial?.suiteId ? String(initial.suiteId) : '',
    priority: initial?.priority ?? 'medium',
    active: initial?.active ?? true,
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  // Помилки обчислюються з поточних значень, тому завжди актуальні.
  // Власний код у режимі редагування не вважається дублікатом.
  const others = existingCodes.filter((c) => c !== initial?.code);
  const errors = validateTestCase(values, others);
  // Помилку поля показуємо після того, як користувач залишив поле або натиснув «Зберегти»
  const showError = (name) => (touched[name] || submitted) && errors[name];

  const change = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setServerError('');
  };
  const blur = (name) => setTouched((t) => ({ ...t, [name]: true }));

  const submit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      await onSubmit({
        code: values.code.trim(),
        title: values.title.trim(),
        suiteId: Number(values.suiteId),
        priority: values.priority,
        active: values.active,
      });
    } catch (err) {
      // Помилки сервера (наприклад, 409) показуємо у формі, не закриваючи її
      setServerError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate data-testid="case-form">
      <div className="field">
        <label htmlFor="f-code">Код</label>
        <input
          id="f-code"
          value={values.code}
          placeholder="TC-AUTH-04"
          onChange={(e) => change('code', e.target.value.toUpperCase())}
          onBlur={() => blur('code')}
          aria-invalid={Boolean(showError('code'))}
          data-testid="field-code"
        />
        {showError('code') && (
          <p className="field__error" data-testid="error-code">
            {errors.code}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="f-title">Назва сценарію</label>
        <input
          id="f-title"
          value={values.title}
          onChange={(e) => change('title', e.target.value)}
          onBlur={() => blur('title')}
          aria-invalid={Boolean(showError('title'))}
          data-testid="field-title"
        />
        {showError('title') && (
          <p className="field__error" data-testid="error-title">
            {errors.title}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="f-suite">Набір тестів</label>
        <select
          id="f-suite"
          value={values.suiteId}
          onChange={(e) => change('suiteId', e.target.value)}
          onBlur={() => blur('suiteId')}
          aria-invalid={Boolean(showError('suiteId'))}
          data-testid="field-suite"
        >
          <option value="">— оберіть —</option>
          {suites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        {showError('suiteId') && (
          <p className="field__error" data-testid="error-suite">
            {errors.suiteId}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="f-priority">Пріоритет</label>
        <select
          id="f-priority"
          value={values.priority}
          onChange={(e) => change('priority', e.target.value)}
          data-testid="field-priority"
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <label className="check">
        <input
          type="checkbox"
          checked={values.active}
          onChange={(e) => change('active', e.target.checked)}
          data-testid="field-active"
        />
        Активний
      </label>

      {serverError && (
        <p className="field__error" role="alert" data-testid="server-error">
          {serverError}
        </p>
      )}

      <div className="modal__actions">
        <button type="button" className="btn" onClick={onCancel} data-testid="form-cancel">
          Скасувати
        </button>
        <button type="submit" className="btn btn--primary" disabled={busy} data-testid="form-submit">
          {busy ? 'Збереження…' : 'Зберегти'}
        </button>
      </div>
    </form>
  );
}
