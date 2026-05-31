# QuitQuest Webapp (Monorepo) — `quitquest`

## Overview
**QuitQuest-webapp** is a private monorepo that contains both the **Express backend** (server) and the **React/Vite frontend** (client). It uses a root-level set of scripts to manage installing dependencies and running both subprojects concurrently during development.

The backend exposes a set of JSON API endpoints under `/api/*`, and the frontend is built as a single-page application using React Router.

---

## Key Features
- **Concurrent development workflow**
  - Run **server** and **client** at the same time during development.
- **Express REST API with modular routes**
  - API prefixes registered for:
    - `GET /api/health` (health check)
    - `/api/auth` (authentication)
    - `/api/challenges` (challenge operations)
    - `/api/reactions` (reaction handling)
    - `/api/leaderboard` (leaderboard data)
    - `/api/user` (user operations)
- **Client-side routing**
  - React Router enables in-app navigation for the SPA.
- **HTTP communication**
  - Axios is used on the client for API requests.
- **Environment-driven server startup**
  - Server listens on `process.env.PORT` with a default of **5000**.

---

## Tech Stack
### Monorepo / Tooling
- **Node.js** (monorepo root)
- **concurrently** (runs server + client development in parallel)

### Server (Express API)
- **Express** (web server / routing)
- **CORS** (cross-origin requests enabled)
- **JSON body parsing** (Express JSON middleware)
- **JWT** (authentication)
- **bcryptjs** (password hashing)
- **SQLite** (database access)
- **Environment variables** via `dotenv`
- **nodemon** (development auto-reload)

### Client (React SPA)
- **React 18**
- **React DOM**
- **React Router** (client-side routing)
- **Axios** (HTTP requests)
- **Vite** (build/dev tooling)
- **TypeScript** (type packages included for React and Vite)
- Vite React plugin for bundling

---

## Project Architecture
This repository is organized as a **monorepo** with two subprojects:


QuitQuest-webapp/
├─ package.json                 # Monorepo scripts (installs/runs server+client)
├─ server/                      # Express backend API
└─ client/                      # React + Vite frontend SPA


### Root (Monorepo)
- The root `package.json` defines scripts to:
  - run both subprojects together (development)
  - install dependencies across root + subprojects (install all)

Key scripts (as defined in the root `package.json`):
- **`dev`**: Runs dev servers for both `server` and `client` concurrently.
- **`install:all`**: Installs dependencies at the root and inside `server` and `client`.

### Server (`server/`)
- Entry point: `server/index.js`
- Responsibilities:
  - Initialize an Express app
  - Enable **CORS**
  - Enable **JSON parsing**
  - Register route modules under the following API prefixes:
    - `/api/auth`
    - `/api/challenges`
    - `/api/reactions`
    - `/api/leaderboard`
    - `/api/user`
  - Provide `GET /api/health`
  - Start listening on `process.env.PORT` (default: **5000**)

### Client (`client/`)
- Uses ES modules (`"type": "module"`)
- Tooling:
  - **Vite** scripts for:
    - development
    - production build
    - preview
- Core libraries:
  - React + React DOM
  - React Router for navigation
  - Axios for API calls

---

## Installation (Placeholder)
> The exact commands depend on how the `server` and `client` `package.json` scripts are defined. The repo summary indicates there is a monorepo install helper script.

1. **Install dependencies across the monorepo**
   bash
   npm run install:all
   
2. (Optional) If you prefer manual installation:
   - Install in the repo root
   - Install in `server/`
   - Install in `client/`

---

## Usage (Placeholder)
### Development
- Start **both** server and client concurrently:
  bash
  npm run dev
  
- Expected behavior:
  - Server runs on `process.env.PORT` (default **5000**)
  - Client runs via Vite development server
  - Frontend communicates with backend through the `/api/*` endpoints

### Production Build / Preview
> The client summary indicates Vite build/preview scripts exist in `client/package.json`.

Typical workflow (names may vary depending on the scripts):
1. Build the client in `client/`
2. Preview the built client (Vite preview)
3. Start the server using its production start script:
   - `node index.js` (as indicated by `server/package.json`)

---

## Health Check
- The backend provides:
  - `GET /api/health`
- Use this to confirm the Express API is running.

---

---
*This README was generated with [PresentMe](https://www.presentmeapp.xyz/). View the full presentation [here](https://www.presentmeapp.xyzhttp://localhost:5000/p/7c4823a1-8efb-42ef-9661-a5a2dc9addd2).*
