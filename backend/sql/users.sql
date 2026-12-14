-- Лабораторна робота № 8-10. Таблиця користувачів для автентифікації та авторизації
CREATE TABLE IF NOT EXISTS users (
    user_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'tester' CHECK (role IN ('admin', 'tester')),
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
