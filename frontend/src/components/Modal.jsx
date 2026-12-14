import { useEffect } from 'react';

// Модальне вікно: закривається клавішею Esc і кліком по затемненню.
// На мобільних відображається як «нижня шторка» (див. CSS).
export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} data-testid="modal">
        <div className="modal__head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Закрити" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
