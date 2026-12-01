# Store Rating

A full-stack web app where users can rate stores (1-5). Built for the FullStack Intern Coding Challenge.

## Tech Stack

- **Backend:** Express.js + Sequelize
- **Database:** PostgreSQL (works locally or with Supabase)
- **Frontend:** React (Vite)

## Roles & Features

**System Administrator**
- Add stores, normal users, and admin users
- Dashboard: total users, total stores, total ratings
- View/filter/sort users and stores (by Name, Email, Address, Role)
- View user details (Store Owners also show their store rating)

**Normal User**
- Sign up / log in, change password
- Browse and search stores (by Name, Address)
- Submit or modify a rating (1-5) for any store

**Store Owner**
- Log in, change password
- Dashboard: users who rated their store, average rating

## Project Structure

```
backend/   Express API + Sequelize models
frontend/  React app (Vite)
```

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your PostgreSQL (or Supabase) credentials, a JWT secret, and the first admin account's details.

```bash
npm run dev      # starts the API on http://localhost:5000
npm run seed      # creates the admin account from .env
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev       # starts the app on http://localhost:5173
```

The frontend proxies all `/api` requests to the backend (see `frontend/vite.config.js`), so both servers need to be running.

### 3. Log in

Visit `http://localhost:5173` and log in with the admin account created by `npm run seed`:

| Email | Password |
|---|---|
| admin@example.com | Admin@123 |

(These are the default `ADMIN_EMAIL` / `ADMIN_PASSWORD` values in `.env.example` — change them in your own `.env` before seeding if you want different credentials.)

## Tests

```bash
cd backend
npm test
```

## Form Validation Rules

- **Name:** 20-60 characters
- **Address:** up to 400 characters
- **Password:** 8-16 characters, at least one uppercase letter and one special character
- **Email:** standard email format
