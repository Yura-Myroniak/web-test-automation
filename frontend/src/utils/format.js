// Дата й час у форматі, звичному для українського користувача
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Тривалість прогону в секундах між двома ISO-датами
export function durationSeconds(startIso, endIso) {
  return Math.round((new Date(endIso) - new Date(startIso)) / 1000);
}

// Відсоток пройдених серед виконаних (пропущені не враховуються)
export function passRate(passed, failed) {
  const executed = passed + failed;
  return executed === 0 ? 0 : Math.round((passed / executed) * 100);
}
