# TaskFlow

A full-stack task manager with authentication, built with the MERN stack.

## Tech stack
- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT, bcrypt

## Features
- Register and log in (passwords hashed with bcrypt, JWT sessions)
- Protected routes: logged-out users can only open the login and register pages
- Create, edit, complete and delete your own tasks
- Users can only see and change their own tasks
- Central error handling and request validation on the API

## Project structure
```
taskflow/
├── client/   React app (Vite)
└── server/   Express API
```

## Getting started

### Prerequisites
- Node.js (LTS)
- A MongoDB Atlas database (or a local MongoDB)

### 1. Server
```bash
cd server
npm install
cp .env.example .env   # then fill in your values
npm run dev
```
The API runs on http://localhost:4000.

### 2. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The app runs on http://localhost:5173.

## Environment variables

**server/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default 4000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |

**client/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `http://localhost:4000/api` |

## API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and receive a token |
| GET | `/api/auth/me` | Yes | Get the current user |
| GET | `/api/tasks` | Yes | List your tasks |
| POST | `/api/tasks` | Yes | Create a task |
| PUT | `/api/tasks/:id` | Yes | Update a task |
| DELETE | `/api/tasks/:id` | Yes | Delete a task |

## Roadmap
- Status, priority and due dates
- Filter, sort, search and pagination
- Dashboard statistics
- Dark mode and responsive polish
- Tests, Docker and deployment