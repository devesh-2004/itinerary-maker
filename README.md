# Smart Tour Planner (MERN Stack)

A full-stack pure JavaScript travel itinerary planner built with **React 18 + Vite + Tailwind CSS + shadcn/ui** (`client/`) and **Node.js + Express + MongoDB Atlas (Mongoose) + JWT Auth + Gemini AI** (`server/`).

## Project Structure

```text
itinerary-maker/
├── client/
│   ├── src/
│   │   ├── components/         # Navbar, ProtectedRoute, TripHistory, shadcn/ui primitives
│   │   ├── contexts/           # AuthContext (session state via /api/auth/*)
│   │   ├── lib/                # API fetch wrapper & currency/date formatters
│   │   └── pages/              # Landing, Index (/home), TripPlanner, Itinerary, Login, SignUp, About, NotFound
│   ├── .env.example
│   ├── vercel.json             # SPA rewrite ("/(.*)" -> "/index.html")
│   └── vite.config.js
└── server/
    ├── api/
    │   └── index.js            # Vercel Serverless Function entrypoint (exports Express app)
    ├── src/
    │   ├── config/db.js        # Cached Mongoose connection (global._mongooseConn)
    │   ├── middleware/         # JWT verification (Bearer + httpOnly cookie) & error handler
    │   ├── models/             # User & Trip Mongoose schemas
    │   ├── routes/             # /api/auth/* and /api/trips/*
    │   ├── services/           # geminiService.js (generateItinerary & regenerateSingleDay)
    │   ├── app.js              # Express app + /api/health
    │   └── index.js            # Local development server
    ├── .env.example
    └── vercel.json             # Serverless rewrite ("/(.*)" -> "/api/index.js")
```

## Prerequisites

- **Node.js 22+** (matches `server/package.json` `engines.node`)
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Google Gemini API key** from Google AI Studio

---

## Local Setup

### 1. Start the Backend (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Gemini API key
npm install
npm run dev
```

The backend runs at `http://localhost:5001` and exposes `GET /api/health`.

### 2. Start the Frontend (`client/`)

In a separate terminal:

```bash
cd client
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5001/api
npm install
npm run dev
```

The frontend runs at `http://localhost:8080`.

---

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/smart-tour-planner?retryWrites=true&w=majority` |
| `JWT_SECRET` | Yes | Long random secret used to sign JWTs | `your-64-char-random-secret` |
| `GEMINI_API_KEY` | Yes | Google Gemini API key (`@google/genai`) | `AIza...` |
| `GEMINI_MODEL` | No | Gemini model override (defaults to `gemini-3.5-flash-lite`) | `gemini-3.5-flash-lite` |
| `CLIENT_URL` | Yes | Allowed frontend origin(s) for CORS (comma-separated) | `http://localhost:8080` |
| `PORT` | Local only | Port for `server/src/index.js` | `5001` |
| `NODE_ENV` | Prod | Set to `production` on Vercel (enables `Secure` + `SameSite=None` cookies and hides error stacks) | `production` |

### Client (`client/.env`)

| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Yes | Base URL of the Express `/api` endpoints | `http://localhost:5001/api` |

---

## API Endpoints

- `GET /api/health` — Returns `{ "status": "ok", "db": "connected" | "disconnected" }`
- `POST /api/auth/register` — Register user (`name`, `email`, `password`) and issue JWT
- `POST /api/auth/login` — Authenticate user and issue JWT (`httpOnly` cookie + token)
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Return authenticated user profile
- `POST /api/trips/generate` — Generate and persist an AI itinerary (rate-limited)
- `GET /api/trips` — List saved trips for the signed-in user
- `GET /api/trips/:id` — Fetch full trip (public if `isPublic === true`, otherwise owner-only)
- `PATCH /api/trips/:id/share` — Toggle `isPublic` share status (owner-only)
- `POST /api/trips/:id/days/:dayNumber/regenerate` — Regenerate a single day via Gemini (owner-only)
- `DELETE /api/trips/:id` — Delete a saved trip (owner-only)

---

## Step-by-Step Vercel Deployment (Two Projects)

Deploy `server/` and `client/` from this repository as **two separate Vercel projects**:

### Step 1: Deploy the Backend (`server/`)

1. Go to **Vercel Dashboard → Add New → Project** and import your Git repository.
2. In **Root Directory**, click **Edit** and select `server`.
3. Keep Framework Preset as **Other** (`server/vercel.json` routes all requests to `server/api/index.js`).
4. Add **Environment Variables**:
   - `MONGODB_URI` = your MongoDB Atlas connection string (ensure Atlas Network Access allows Vercel or `0.0.0.0/0`)
   - `JWT_SECRET` = a strong random secret
   - `GEMINI_API_KEY` = your Gemini API key
   - `CLIENT_URL` = temporary placeholder (you will update this in Step 3 with your client URL)
   - `NODE_ENV` = `production`
5. Click **Deploy** and note your backend URL (e.g., `https://smart-tour-api.vercel.app`).
6. Verify deployment by visiting `https://smart-tour-api.vercel.app/api/health` — it should return `{"status":"ok","db":"connected"}`.

### Step 2: Deploy the Frontend (`client/`)

1. Go to **Vercel Dashboard → Add New → Project** and import the same Git repository again.
2. In **Root Directory**, click **Edit** and select `client`.
3. Vercel automatically detects **Vite** (Build Command: `npm run build`, Output Directory: `dist`). `client/vercel.json` handles SPA rewrites so refreshing `/home`, `/plan-trip`, or `/itinerary/:id` works without 404s.
4. Add **Environment Variables**:
   - `VITE_API_URL` = `https://smart-tour-api.vercel.app/api` (your Step 1 server URL + `/api`, with no trailing slash)
5. Click **Deploy** and note your frontend URL (e.g., `https://smart-tour-planner.vercel.app`).

### Step 3: Connect CORS Between Both Deployments

1. Open your **server** Vercel project → **Settings → Environment Variables**.
2. Update `CLIENT_URL` to your deployed client origin: `https://smart-tour-planner.vercel.app` (no trailing slash; comma-separated if using custom domains too).
3. **Redeploy** the server project so the updated `CLIENT_URL` takes effect for CORS and `httpOnly` cross-origin cookies.
