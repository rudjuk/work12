# Менеджер завдань

Повнофункціональний застосунок для управління завданнями з React фронтендом та Express бекендом.

## Структура проєкту

Проєкт складається з двох частин:

### Backend (API сервер)

```
├── server.ts              # Головний файл сервера
├── models/                # Sequelize моделі
│   ├── database.ts        # Ініціалізація Sequelize
│   ├── Task.model.ts      # Модель задачі
│   ├── User.model.ts      # Модель користувача
│   └── index.ts           # Експорт моделей та налаштування зв'язків
├── controllers/           # Контролери
│   └── task.controller.ts
├── routes/                # Роути
│   └── task.routes.ts
├── services/              # Бізнес-логіка
│   └── task.service.ts
├── types/                 # TypeScript типи
│   └── task.types.ts
└── tests/                 # Інтеграційні тести
    ├── setup.ts           # Налаштування тестів
    └── tasks.test.ts      # Тести для API endpoints
```

### Frontend (React застосунок)

```
src/
├── features/
│   └── tasks/              # Фіча tasks
│       ├── api.ts          # API запити
│       ├── types.ts        # Типи даних
│       ├── components/     # Компоненти фічі
│       └── pages/          # Сторінки
├── models/                 # Моделі даних
├── router.tsx              # Конфігурація роутера
└── App.tsx                 # Головний компонент
```

## Встановлення

```bash
npm install
```

## База даних

Проєкт використовує **SQLite** базу даних через **Sequelize ORM**.

- **Основна БД**: `database.sqlite` (створюється автоматично при першому запуску)
- **Тестова БД**: `test-database.sqlite` (використовується для тестів)

### Моделі

- **Task** - модель задачі з полями: id, title, description, status, priority, deadline, assigneeId
- **User** - модель користувача з полями: id, name, email

### Зв'язки між моделями

- Кожна задача (Task) має рівно одного виконавця (assignee) через `assigneeId`
- Користувач (User) може мати багато задач

База даних автоматично синхронізується при запуску сервера.

## Запуск проєкту

### Backend API сервер

Запустіть Express сервер:

```bash
npm run start
```

Або з автоперезавантаженням (watch mode):

```bash
npm run start:dev
```

Сервер запуститься на `http://localhost:3000`

При першому запуску буде створено файл `database.sqlite` з необхідними таблицями.

### Frontend React застосунок

В іншому терміналі:

```bash
npm run dev
```

Застосунок буде доступний на `http://localhost:5173` (або іншому порту, якщо 5173 зайнятий)

## API Endpoints

### GET /tasks
Отримання всіх завдань з підтримкою фільтрів.

**Query параметри (опціональні):**
- `createdAt` - фільтр за датою створення
- `status` - фільтр за статусом (`todo`, `in-progress`, `done`)
- `priority` - фільтр за пріоритетом (`low`, `normal`, `high`)

**Приклади:**
```bash
# Отримати всі завдання
GET /tasks

# Фільтр за статусом
GET /tasks?status=in-progress

# Фільтр за пріоритетом
GET /tasks?priority=high

# Комбінована фільтрація
GET /tasks?status=in-progress&priority=high
```

**Відповідь:**
```json
[
  {
    "id": "1",
    "title": "string",
    "description": "string",
    "createdAt": "2025-01-21T08:00:00.000Z",
    "status": "todo",
    "priority": "high",
    "deadline": "2025-12-31",
    "assigneeId": 1,
    "assignee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
]
```

### GET /tasks/:id
Отримання завдання за ID з деталями виконавця.

**Відповідь (200):**
```json
{
  "id": "1",
  "title": "string",
  "description": "string",
  "createdAt": "2025-01-21T08:00:00.000Z",
  "status": "todo",
  "priority": "high",
  "deadline": "2025-12-31",
  "assigneeId": 1,
  "assignee": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Помилка (404):**
```json
{
  "error": "Task not found"
}
```

### POST /tasks
Створення нового завдання.

**Request Body:**
```json
{
  "title": "string",          // обов'язкове, мінімум 1 символ
  "description": "string",     // обов'язкове, мінімум 1 символ
  "status": "todo",            // обов'язкове: "todo" | "in-progress" | "done"
  "priority": "high",          // обов'язкове: "low" | "normal" | "high"
  "deadline": "2025-12-31",    // опціональне, може бути null
  "assigneeId": 1              // опціональне, ID користувача-виконавця
}
```

**Відповідь (201):**
```json
{
  "id": "1",
  "title": "string",
  "description": "string",
  "createdAt": "2025-01-21T08:00:00.000Z",
  "status": "todo",
  "priority": "high",
  "deadline": "2025-12-31",
  "assigneeId": 1,
  "assignee": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Помилка валідації (400):**
```json
{
  "error": "Validation error",
  "details": [
    {
      "path": ["title"],
      "message": "Title is required"
    }
  ]
}
```

### PUT /tasks/:id
Оновлення завдання.

**Request Body (всі поля опціональні):**
```json
{
  "title": "string",          // опціональне
  "description": "string",     // опціональне
  "status": "in-progress",     // опціональне
  "priority": "normal",        // опціональне
  "deadline": "2025-12-31",    // опціональне, може бути null
  "assigneeId": 2              // опціональне, ID користувача-виконавця
}
```

**Відповідь (200):** Оновлене завдання з деталями виконавця

**Помилки:**
- `404` - завдання не знайдено
- `400` - помилка валідації

### DELETE /tasks/:id
Видалення завдання.

**Відповідь (200):**
```json
{
  "message": "Task deleted successfully"
}
```

**Помилка (404):**
```json
{
  "error": "Task not found"
}
```

## Обробка помилок

API повертає наступні HTTP статуси:

- **200** - Успішний запит
- **201** - Ресурс створено
- **400** - Помилка валідації (невірні параметри або body)
- **404** - Ресурс не знайдено
- **500** - Внутрішня помилка сервера

## Тестування API

### Інтеграційні тести

Проєкт містить повний набір інтеграційних тестів для всіх API endpoints:

```bash
# Запуск всіх тестів
npm test

# Запуск тестів в watch режимі
npm run test:watch

# Запуск тестів з покриттям коду
npm run test:coverage
```

Тести покривають:
- ✅ Успішні сценарії (200, 201)
- ✅ Помилкові сценарії (400, 404)
- ✅ Валідацію даних
- ✅ Фільтрацію задач
- ✅ Роботу з виконавцями (assignee)
- ✅ CRUD операції

Тести використовують окрему тестову базу даних (`test-database.sqlite`), яка автоматично очищається перед кожним запуском тестів.

### Використання curl

```bash
# Отримати всі завдання
curl http://localhost:3000/tasks

# Створити завдання
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Нове завдання",
    "description": "Опис завдання",
    "status": "todo",
    "priority": "high",
    "deadline": "2025-12-31"
  }'

# Отримати завдання за ID
curl http://localhost:3000/tasks/1

# Оновити завдання
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in-progress"
  }'

# Видалити завдання
curl -X DELETE http://localhost:3000/tasks/1
```

### Використання тестового скрипта

Запустіть готовий тестовий скрипт:

```bash
./test-api-simple.sh
```

## Frontend - Як перевірити роботу

### В браузері:

1. **Список завдань** (`/tasks` або `/`)
   - Перевірте, що відображаються всі завдання
   - Кнопка "Створити завдання" веде на `/tasks/create`
   - Клік по завданню веде на `/tasks/:id`

2. **Створення завдання** (`/tasks/create`)
   - Заповніть форму (назва обов'язкова)
   - Кнопка "Створити завдання" disabled, якщо форма невалідна
   - Після успішного створення - автоматичний перехід на `/tasks`
   - Перевірте валідацію (назва обов'язкова, дедлайн не може бути в минулому)

3. **Деталі завдання** (`/tasks/:id`)
   - Відображається повна інформація про завдання
   - Кнопка "← Назад" повертає на `/tasks`

4. **Empty state**
   - Якщо немає завдань, має відобразитися повідомлення "Немає завдань"

5. **Error state**
   - Якщо зупинити backend сервер, має відобразитися повідомлення про помилку

### Запуск frontend тестів:

```bash
# Watch режим (автоматично перезапускає тести при змінах файлів)
npm test

# Запустити тести один раз і завершити (рекомендується для швидкої перевірки)
npm run test:run

# Запустити тести з UI (графічний інтерфейс)
npm run test:ui
```

**Важливо:** 
- `npm test` - запускає тести в **watch режимі** (залишається відкритим, автоматично перезапускає тести при змінах)
- `npm run test:run` - запускає тести **один раз** і завершує роботу (швидше для перевірки)

Frontend тести перевіряють:
- ✅ Відображення списку завдань з усіма полями
- ✅ Empty state при порожньому списку
- ✅ Error message при помилці
- ✅ Валідацію форми створення
- ✅ Стан кнопки Submit (disabled/enabled)
- ✅ Навігацію після створення завдання

## Доступні скрипти

### Backend
- `npm run start` - запуск Express сервера
- `npm run start:dev` - запуск сервера з автоперезавантаженням

### Frontend
- `npm run dev` - запуск dev сервера
- `npm run build` - збірка проєкту
- `npm run preview` - перегляд зібраного проєкту

### Тестування
- `npm test` - запуск інтеграційних тестів (Jest)
- `npm run test:watch` - запуск тестів в watch режимі
- `npm run test:coverage` - запуск тестів з покриттям коду

### Інші
- `npm run server` - запуск json-server (старий API, якщо потрібен)

## Frontend роути

- `/` - список завдань
- `/tasks` - список завдань
- `/tasks/create` - створення завдання
- `/tasks/:id` - деталі завдання

## Технології

### Backend
- **Express** - веб-фреймворк
- **Sequelize** - ORM для роботи з базою даних
- **SQLite** - база даних
- **TypeScript** - типізація
- **Zod** - валідація даних
- **Morgan** - логування HTTP запитів
- **CORS** - підтримка cross-origin запитів
- **Jest** - фреймворк для тестування
- **Supertest** - HTTP assertions для тестування API

### Frontend
- **React** - UI бібліотека
- **React Router** - маршрутизація
- **TypeScript** - типізація
- **Vite** - збірщик
- **Vitest** - тестування

## Особливості реалізації

- ✅ Використання ES Modules (не CommonJS)
- ✅ camelCase для змінних і функцій
- ✅ Валідація через Zod для request body та query параметрів
- ✅ Обробка помилок з правильними HTTP статусами
- ✅ Зберігання даних в SQLite базі даних через Sequelize
- ✅ Middleware для логування (morgan) та CORS
- ✅ Розділення на контролери, сервіси та роути
- ✅ Повне покриття API інтеграційними тестами
- ✅ Зв'язок між моделями Task та User (один-до-багатьох)
- ✅ Окрема тестова база даних для тестів

## Примітки

- База даних SQLite створюється автоматично при першому запуску сервера
- Файли бази даних (`*.sqlite`) додані в `.gitignore` і не зберігаються в репозиторії
- Для production використання рекомендується використовувати PostgreSQL або іншу production-ready БД
- Frontend налаштований на роботу з Express API
- Інтеграційні тести автоматично очищають тестову БД перед кожним запуском
