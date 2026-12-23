# Список сотрудников

Небольшое fullstack-приложение для управления справочником сотрудников.

## Стек

- **Frontend:** React, TypeScript, Vite, обычный CSS
- **Backend:** Node.js, Express, TypeScript
- **База данных:** SQLite через встроенный `node:sqlite` (Node.js 22.13+)
- **Безопасность:** bcryptjs для хеширования паролей, JWT для защищённых API-запросов

## Запуск

Требуется Node.js 22.13+ (встроенный `node:sqlite` без флага; проверено на Node.js 24).

1. Установите зависимости из корня проекта:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

2. Создайте файл окружения сервера из шаблона:

```bash
cp server/.env.example server/.env
```

При необходимости укажите в `server/.env` собственный длинный `JWT_SECRET`.

3. Запустите frontend и backend:

```bash
npm run dev
```

После запуска:

- frontend: http://localhost:5173
- API: http://localhost:3001

Для production-сборки:

```bash
npm run build
npm start
```

Express раздаёт собранный frontend из `client/dist`, если папка существует.

Проверка серверных тестов:

```bash
npm test
```

## Возможности

- регистрация по email и паролю;
- вход и выход;
- защищённый список сотрудников;
- поиск по ФИО с 1 символа; с 5 символов допускается одна опечатка (замена, пропуск, лишний символ или перестановка соседних символов);
- фильтр по отделу;
- добавление сотрудника с проверкой обязательных полей;
- SQLite persistence после перезапуска;
- пять демонстрационных сотрудников добавляются при первом запуске.

Все пользователи видят общий список сотрудников. Email нормализуется в lowercase. JWT действителен 24 часа; выход очищает токен на клиенте.

## Переменные окружения

Шаблон находится в `server/.env.example`, сервер читает `server/.env` из своей папки. `JWT_SECRET` обязателен:

- `PORT` — порт Express, по умолчанию `3001`;
- `JWT_SECRET` — секрет подписи токенов;
- `DATABASE_PATH` — путь к SQLite-файлу.

## Структура

```text
client/                    React + Vite приложение
server/src/db.ts           SQLite schema, seed и data access
server/src/auth.ts         JWT middleware
server/src/routes/         auth и employees API
server/data/employees.db   локальный SQLite-файл по умолчанию
```

