import { useEffect, useState } from 'react';

// Мінімальна маршрутизація без сторонніх бібліотек: маршрут зберігається
// у частині адреси після # (наприклад, /#/runs). Посилання <a href="#/runs">
// змінюють hash, а подія hashchange оновлює стан і перемальовує екран.
export function useHashRoute(defaultRoute = '/') {
  const read = () => window.location.hash.slice(1) || defaultRoute;
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}
