import { useState } from 'react';
import Modal from './Modal.jsx';

// Підтвердження небезпечної дії (видалення).
export default function ConfirmDialog({ testCase, onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Видалення тест-кейса" onClose={onCancel}>
      <p>
        Ви дійсно хочете видалити тест-кейс <strong>{testCase.code}</strong> «{testCase.title}»? Цю дію не можна скасувати.
      </p>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <div className="modal__actions">
        <button className="btn" onClick={onCancel} data-testid="confirm-cancel">
          Скасувати
        </button>
        <button className="btn btn--danger" onClick={confirm} disabled={busy} data-testid="confirm-delete">
          {busy ? 'Видалення…' : 'Видалити'}
        </button>
      </div>
    </Modal>
  );
}
