# GrowthPilot AI

GrowthPilot AI is a marketing and sales workspace for managing leads, understanding lead quality, planning social content, and getting AI-assisted growth recommendations.

The current application is a **React + TypeScript frontend**, served by an **Express API**, with **PostgreSQL + Drizzle ORM** for user data. A small **FastAPI service** provides the internal lead-scoring calculation. The older Streamlit/SQLite prototype remains in the repository for reference; it is not the primary web application.

## Project structure

```text
.
├── frontend/                 # React + Vite + Express application
│   ├── server.ts             # Express API and production web server
│   ├── src/
│   │   ├── components/       # Dashboard, leads, planner, settings, AI UI
│   │   ├── db/               # PostgreSQL schema and data access
│   │   └── lib/              # API client and Firebase integration
│   └── package.json
├── backend/main.py           # FastAPI internal scoring service
├── ai_tools.py               # Shared scoring and Gemini helper
├── database.py               # Legacy SQLite prototype database
└── app.py                    # Legacy Streamlit prototype
```

## Requirements

- Node.js 20 or newer (use the current Node LTS release)
- Python 3.10 or newer
- PostgreSQL database
- Gemini API key for live AI generation
- Firebase project configuration for Google sign-in (optional if using email/password)

## 1. Configure the Express/React application

Open a terminal in `frontend/`:

```bash
npm install
```

Create `frontend/.env` using `frontend/.env.example` as a template. Configure:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Stable random secret, at least 32 characters |
| `GEMINI_API_KEY` | Enables the Gemini assistant and AI generation |
| `FASTAPI_BASE_URL` | Base URL of the private FastAPI service |
| `FASTAPI_SERVICE_SECRET` | Shared secret for Express-to-FastAPI requests |
| `GOOGLE_APPLICATION_CREDENTIALS` | Optional path to Firebase Admin service-account JSON for Google sign-in verification |

The Firebase web configuration file is `frontend/firebase-applet-config.json`. Use the configuration for your own Firebase project. Never commit service-account JSON, private keys, database passwords, or populated `.env` files.

Generate a strong session secret locally, for example:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The same `SESSION_SECRET` must be used across restarts and all instances of the Express app. The server refuses to start if it is missing or too short.

## 2. Set up PostgreSQL

Create an empty PostgreSQL database and set `DATABASE_URL` in `frontend/.env`.

From `frontend/`, generate and apply the Drizzle schema migrations:

```bash
npm run db:generate
npm run db:migrate
```

If your deployment provider requires SSL, use its recommended PostgreSQL connection string and certificate settings.

## 3. Start the FastAPI scoring service

From the repository root, create a Python environment and install dependencies:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS/Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
```

Set `FASTAPI_SERVICE_SECRET` in the environment used by FastAPI to exactly the same value configured in `frontend/.env`. Start the service:

```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Set `FASTAPI_BASE_URL=http://127.0.0.1:8000` for a local single-machine setup. In production, use the private internal service URL; do not expose the scoring service publicly unless it is protected by network controls.

## 4. Start the web application

In a second terminal, from `frontend/`:

```bash
npm run dev
```

Open the local URL printed by Vite/Express (normally `http://localhost:3000`).

For a production build:

```bash
npm run lint
npm run build
npm start
```

## Features in the current web app

- Dashboard and workspace navigation
- Lead management and six-factor rule-based lead scoring
- Follow-up sequence interface
- AI content and campaign generation interfaces
- Social media planning
- CSV report export
- User settings and themes
- Email/password authentication
- Optional Google sign-in through Firebase
- Gemini-powered streaming assistant with optional saved chat history
- PostgreSQL persistence for users, settings, leads, social posts, and chat messages

**Important:** A rule-based lead score is a transparent prioritization aid, not a trained prediction or a guarantee of conversion. Social posts are planned in the app; the app does not publish to social platforms automatically. Follow-up sequences and campaign/content screens should be treated as planning tools unless a connected workflow explicitly confirms an external action.

## Verification checklist

Before a demo or deployment, verify these with your own credentials and environment:

1. PostgreSQL is reachable and migrations have been applied.
2. Register a new email/password account, refresh the browser, and confirm the session and data remain available.
3. Sign out and confirm protected API routes reject the request.
4. Add a lead, change its stage, refresh, and confirm the changes persist.
5. Add a social post, update its status, refresh, and confirm persistence.
6. Configure Gemini and test both the assistant and content-generation workflows.
7. Confirm Express can reach FastAPI and that a wrong service secret is rejected.
8. Run `npm run lint` and `npm run build` from `frontend/`.

## Privacy and deployment notes

- Use synthetic customer records during development and demos.
- Do not put private API keys or Firebase service-account credentials in frontend code.
- Keep PostgreSQL and FastAPI private to the application network where possible.
- Use HTTPS in production so secure session cookies are transmitted safely.
- Review your Firebase authorized domains and Google sign-in configuration before enabling public sign-in.
- The legacy Streamlit app uses a separate local SQLite database and is not connected to the PostgreSQL web workspace.
