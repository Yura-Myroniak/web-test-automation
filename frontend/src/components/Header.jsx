import { useState } from 'react';

const LINKS = [
  { href: '#/cases', route: '/cases', label: 'Тест-кейси' },
  { href: '#/runs', route: '/runs', label: 'Прогони' },
];

// Шапка з навігацією. На вузьких екранах меню ховається за кнопкою-бургером.
// menuOpen — єдиний локальний стан компонента.
export default function Header({ route }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="header">
      <div className="header__inner">
        <a className="header__brand" href="#/cases">
          <span aria-hidden="true">🧪</span> TestLab
        </a>
        <button
          className="header__burger"
          aria-label="Меню"
          aria-expanded={menuOpen}
          data-testid="burger"
          onClick={() => setMenuOpen((v) => !v)}
        >
          ☰
        </button>
        <nav className={`header__nav${menuOpen ? ' header__nav--open' : ''}`} data-testid="nav">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={route.startsWith(l.route) ? 'active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
