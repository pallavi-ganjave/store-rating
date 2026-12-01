# Store Rating

A full-stack web app where users rate stores on a scale of 1-5, with role-based access for System Administrators, Normal Users, and Store Owners. Built for the FullStack Intern Coding Challenge.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Express.js + Sequelize |
| Database | PostgreSQL (local or Supabase) |
| Auth | JWT |

## Roles & Features

**System Administrator**
- Add new stores, normal users, and admin users
- Dashboard: total users, total stores, total ratings
- View, filter, and sort users and stores (by Name, Email, Address, Role)
- View user details (Store Owners also show their store's average rating)

**Normal User**
- Sign up / log in, change password
- Browse and search stores (by Name, Address)
- Submit a rating (1-5) for a store, or modify a rating already given

**Store Owner**
- Log in, change password
- Dashboard: list of users who rated their store, average rating

## Project Structure

```
backend/   Express API, Sequelize models, auth, validation
frontend/  React app (Vite)
```

## Setup

### 1. Database

Use either a local PostgreSQL instance or a Supabase project — both work the same way, you just point `.env` at one.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database connection |
| `DB_SCHEMA` | Postgres schema the app's tables live in |
| `DB_SSL` | `true` for Supabase/hosted Postgres, `false` for local |
| `JWT_SECRET` | Any long random string, used to sign login tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1d`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_ADDRESS` | First admin account, created by `npm run seed` |

```bash
npm run dev     # starts the API on http://localhost:5000, auto-creates schema/tables
npm run seed    # creates the admin account from .env
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev     # starts the app on http://localhost:5173
```

The frontend proxies all `/api` requests to `http://localhost:5000` (see `frontend/vite.config.js`), so both servers need to be running at the same time.

## Default Admin Login

Created by `npm run seed` using the `ADMIN_*` values from `.env.example`:

| Email | Password |
|---|---|
| admin@example.com | Admin@123 |

Change these in your own `.env` before seeding if you want different credentials.

## Form Validation Rules

- **Name:** 20-60 characters
- **Address:** up to 400 characters
- **Password:** 8-16 characters, at least one uppercase letter and one special character
- **Email:** standard email format

## Tests

```bash
cd backend
npm test
```
