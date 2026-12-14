import { useCallback, useMemo, useState } from 'react';
import { useTestCases } from '../hooks/useTestCases.js';
import { DEFAULT_FILTERS, filterTestCases } from '../utils/filter.js';
import TestCaseFilters from '../components/TestCaseFilters.jsx';
import TestCaseList from '../components/TestCaseList.jsx';
import TestCaseForm from '../components/TestCaseForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Modal from '../components/Modal.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import Toast from '../components/Toast.jsx';

// Головний екран: список тест-кейсів + фільтри + форма додавання/редагування.
export default function TestCasesPage() {
  const { items, suites, loading, error, reload, create, update, remove } = useTestCases();

  // Локальний стан інтерфейсу
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editing, setEditing] = useState(null); // null — закрито, 'new' — створення, об'єкт — редагування
  const [deleting, setDeleting] = useState(null); // тест-кейс, який збираються видалити
  const [toast, setToast] = useState('');
  const closeToast = useCallback(() => setToast(''), []);

  const visible = useMemo(() => filterTestCases(items, filters), [items, filters]);

  // Збереження форми: create або update, після успіху — закрити форму й показати toast.
  // Помилка (наприклад, 409) прокидається у форму.
  const save = async (values) => {
    if (editing === 'new') {
      await create(values);
      setToast(`Тест-кейс ${values.code} додано`);
    } else {
      await update(editing.id, values);
      setToast(`Тест-кейс ${values.code} оновлено`);
    }
    setEditing(null);
  };

  const confirmDelete = async () => {
    await remove(deleting.id);
    setToast(`Тест-кейс ${deleting.code} видалено`);
    setDeleting(null);
  };

  let content;
  if (loading) content = <StatusMessage kind="loading" />;
  else if (error) content = <StatusMessage kind="error" text={error} onRetry={reload} />;
  else if (items.length === 0) content = <StatusMessage kind="empty" text="Тест-кейсів ще немає. Додайте перший." />;
  else if (visible.length === 0) content = <StatusMessage kind="empty" text="За вашим запитом нічого не знайдено." />;
  else content = <TestCaseList items={visible} suites={suites} onEdit={setEditing} onDelete={setDeleting} />;

  return (
    <section>
      <div className="page-head">
        <h1>Тест-кейси</h1>
        <button className="btn btn--primary" onClick={() => setEditing('new')} disabled={loading || Boolean(error)} data-testid="add-btn">
          + Додати тест-кейс
        </button>
      </div>

      <TestCaseFilters filters={filters} suites={suites} onChange={setFilters} />
      <p className="counter" data-testid="counter">
        Показано {visible.length} з {items.length}
      </p>

      {content}

      {editing && (
        <Modal title={editing === 'new' ? 'Новий тест-кейс' : 'Редагування тест-кейса'} onClose={() => setEditing(null)}>
          <TestCaseForm
            initial={editing === 'new' ? null : editing}
            suites={suites}
            existingCodes={items.map((i) => i.code)}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
      {deleting && <ConfirmDialog testCase={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
      <Toast message={toast} onClose={closeToast} />
    </section>
  );
}
