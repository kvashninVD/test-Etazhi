## Стек технологий

- **Backend**: NestJS, TypeORM, SQLite (sql.js), JWT, bcryptjs
- **Frontend**: React 18, TypeScript, Vite, Axios

## Структура проекта
```
todo-app/
├── backend/          # NestJS API сервер
│   ├── src/
│   │   ├── auth/     # Аутентификация (JWT)
│   │   ├── users/    # Пользователи и иерархия
│   │   ├── tasks/    # Задачи (CRUD)
│   │   ├── database/ # Подключение к БД
│   │   └── seed.ts   # Начальные данные
│   └── test/         # E2E тесты
└── frontend/         # React SPA
    └── src/
        ├── components/  # Header, TaskModal
        ├── pages/       # LoginPage, TasksPage
        ├── services/    # API клиент
        ├── hooks/       # useAuth
        ├── styles/      # Глобальные стили
        └── types/       # TypeScript интерфейсы
```

## Быстрый старт

### Backend

```bash
cd backend
npm install
npx ts-node src/seed.ts     # Создать тестовых пользователей
npm run build
npm run start:prod           # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                  # http://localhost:3000 (dev с proxy)
# или
npm run build                # Собрать в dist/
```

## Тестовые пользователи

| Логин   | Пароль      | Роль                          |
|---------|-------------|-------------------------------|
| manager | password123 | Руководитель                  |
| alex    | password123 | Подчинённый (manager)         |
| maria   | password123 | Подчинённый (manager)         |
| dmitry  | password123 | Подчинённый (manager)         |

## API эндпоинты

### Auth
- `POST /api/auth/login` — авторизация (login, password)

### Users
- `POST /api/users` — создание пользователя
- `GET /api/users` — список всех
- `GET /api/users/me` — текущий пользователь
- `GET /api/users/subordinates` — подчинённые (рекурсивно)

### Tasks
- `GET /api/tasks` — все доступные задачи
- `GET /api/tasks/my` — мои задачи
- `POST /api/tasks` — создание задачи
- `PUT /api/tasks/:id` — обновление
- `DELETE /api/tasks/:id` — удаление


## Комментарии
-  Стек и подходы выбраны именно для выполнения тестового задания по представленному ТЗ и не уявляются предпочитительными для production (фронтенд и  бэкенд в отдельных репозиторияхи деплоятся независимо (Vercel, DigitalOcean и др), хранение токенов обновления куки итд)