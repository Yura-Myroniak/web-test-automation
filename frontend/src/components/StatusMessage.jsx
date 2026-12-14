// Єдиний компонент для станів «завантаження», «помилка» та «порожньо».
export default function StatusMessage({ kind, text, onRetry }) {
  if (kind === 'loading')
    return (
      <div className="status" role="status" data-testid="loading">
        <span className="spinner" aria-hidden="true" /> {text ?? 'Завантаження…'}
      </div>
    );

  if (kind === 'error')
    return (
      <div className="status status--error" role="alert" data-testid="error">
        <p>{text}</p>
        {onRetry && (
          <button className="btn" onClick={onRetry} data-testid="retry">
            Повторити
          </button>
        )}
      </div>
    );

  return (
    <div className="status" data-testid="empty">
      {text}
    </div>
  );
}
