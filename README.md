# TaskFlow — Full-stack To-Do App

TaskFlow is a React + Vite frontend and Node.js + Express backend. It includes account registration, login, logout, session validation, and per-user task storage.

## Requirements
- Node.js 18 or newer
- npm

## 1. Start the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`. For local development the example settings work, but before deploying replace `JWT_SECRET` with a long, private random value.

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## 3. Use the app
1. The login page appears first.
2. Choose **Create an account** to register with your name, email and password (minimum 8 characters).
3. Log in with the account you created.
4. Add, complete and delete tasks. Tasks are private to the signed-in account.
5. Use **Log out** in the top navigation to end the session.

## Routes
- `/login` — Login
- `/signup` — Create account
- `/` — Task dashboard (requires login)
- `/tasks` — Pending tasks (requires login)
- `/completed` — Completed tasks (requires login)
- `/about` — About TaskFlow (requires login)

## Storage and security notes
- Accounts are stored in `backend/users.json`; tasks are stored in `backend/tasks.json`.
- Passwords are salted and hashed with Node.js `crypto.scrypt`; plaintext passwords are never stored.
- The API issues signed, expiring JWT-style bearer tokens using Node.js `crypto` (no extra auth package required).
- Every task endpoint requires a valid token and filters tasks by the authenticated account.
- `backend/.env` is intentionally not included. Copy `.env.example` to `.env` and set a strong `JWT_SECRET` before production use.
- JSON-file storage is suitable for this small learning/demo project. For production or multiple server instances, migrate users and tasks to a database and use secure HttpOnly cookies or a managed identity provider.
