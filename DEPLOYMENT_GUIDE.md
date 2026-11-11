# Kavach AI – Deployment & Configuration Guide
## Vercel (Frontend) + Render (Backend) & Local Development

---

## QUICK DIAGNOSIS: "Failed to Fetch" Error

The "Failed to Fetch" error during login or dashboard loading typically means the frontend cannot reach the Render/local backend API.

### Root Causes Checklist:
- Backend not running (or Render free tier waking up from sleep)
- `VITE_BACKEND_URL` not set in Vercel (or has a trailing slash)
- CORS not allowing the frontend origin
- Mixed HTTP/HTTPS (insecure requests from HTTPS Vercel page)

### Immediate Fix:
1. Check browser console (F12) for `[API]` and `[WebSocket]` logs showing the exact resolved URLs
2. Verify backend is live: `curl https://your-backend.onrender.com/health`
3. Verify CORS preflight headers in the Network tab

---

## 📍 SCENARIO 1: LOCAL DEVELOPMENT

```text
Frontend: http://localhost:5173 (or :8080 Vite dev server)
Backend:  http://localhost:8000 (Uvicorn)
```

### Step 1: Backend Setup
```bash
# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Linux/Mac: source venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Copy env template
cp backend/.env.example backend/.env
# Edit backend/.env and add GROQ_API_KEY and JWT_SECRET_KEY

# Start backend (from project root)
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 2: Frontend Setup (NEW TERMINAL)
```bash
cd frontend
npm install

# Optional: leave VITE_BACKEND_URL empty locally to auto-target :8000
npm run dev
```

### Step 3: Verify Local Connection
In Browser Console (F12):
- `[API] Dev mode → http://localhost:8000`
- `[WebSocket] Dev mode → ws://localhost:8000/ws/war-room`

---

## 🐳 SCENARIO 2: DOCKER COMPOSE (Optional Local Containers)

Uses `Dockerfile.dev` + `docker-compose.yml`:
```bash
docker-compose up --build
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

---

## 🟣 SCENARIO 3: RENDER BACKEND DEPLOYMENT

Render runs the FastAPI + WebSocket backend natively using [`render.yaml`](./render.yaml).

### Architecture
```text
Vercel (https://your-app.vercel.app)
   │
   ├── HTTPS REST (/api/*) ──────────────► Render Web Service
   └── WebSocket (wss://.../ws/war-room) ─► (https://kavach-ai-backend.onrender.com)
```

### Option A: Deploy with Render Blueprint (`render.yaml`)
1. Go to [render.com](https://render.com) → **New +** → **Blueprint**.
2. Connect your GitHub repository (`ItsYanz22/Kavach-AI`).
3. Render automatically reads `render.yaml`:
   - **Runtime**: `python` (`PYTHON_VERSION=3.11.9`)
   - **Root Directory**: *(leave empty — repo root)*
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT --proxy-headers`
   - **Health Check Path**: `/health`
4. Fill in the prompted environment variables:
   - `GROQ_API_KEY`: Your live key from [console.groq.com](https://console.groq.com/keys)
   - `JWT_SECRET_KEY`: Random 32+ char string (`python -c "import secrets; print(secrets.token_urlsafe(32))"`)
   - `CORS_ORIGINS`: Your Vercel production/custom URL(s), e.g. `https://kavach-ai.vercel.app` (note: `*.vercel.app` origins are also matched automatically by backend CORS regex)
   - `GROQ_API_KEYS` *(optional)*: Comma-separated backup Groq keys for rotation
   - `GROQ_MODEL` *(optional)*: Explicit model override (auto-detected otherwise)
   - `MONGODB_URI` *(optional)*: MongoDB connection string

### Option B: Manual Render Web Service Setup
1. **New +** → **Web Service** → Select your GitHub repository.
2. Settings:
   - **Language / Runtime**: Python 3
   - **Root Directory**: *(empty)*
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT --proxy-headers`
   - **Health Check Path**: `/health`
3. Add environment variable `PYTHON_VERSION` = `3.11.9` along with `ENVIRONMENT=production`, `GROQ_API_KEY`, `JWT_SECRET_KEY`, `CORS_ORIGINS`.

### Verify Backend Deployment
```bash
curl https://your-backend.onrender.com/health
# Expected: {"status":"healthy","environment":"production","ai_available":true}

curl https://your-backend.onrender.com/ready
# Expected: {"ready":true,"database":"ok","agents":{...}}
```

> **Note on Render Free Tier:** Free Render Web Services spin down after 15 minutes of inactivity. The first request after sleep takes ~30–50 seconds to wake up. Also note that SQLite on Render's ephemeral disk resets on redeploy — attach a **Render PostgreSQL** database and set `DATABASE_URL` for persistent user accounts and progress.

---

## ▲ SCENARIO 4: VERCEL FRONTEND DEPLOYMENT

### Setup Steps
1. Go to [vercel.com](https://vercel.com) → **Add New...** → **Project**.
2. Import your GitHub repository (`ItsYanz22/Kavach-AI`).
3. Project Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend` *(recommended; root `vercel.json` also supports deploying from repo root)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   Add:
   - **Key**: `VITE_BACKEND_URL`
   - **Value**: `https://your-render-service.onrender.com` *(exact Render backend URL, no trailing slash)*
   - Apply to **Production**, **Preview**, and **Development** (or Production/Preview).
5. Click **Deploy**.

### Important: Rebuilds After Env Changes
Vite embeds `VITE_BACKEND_URL` at **build time**. If you add or change `VITE_BACKEND_URL` in Vercel later, trigger a **Redeploy** in Vercel so the static bundle picks up the updated backend URL.

### Verify Frontend + WebSocket Connection
1. Open your Vercel URL (`https://your-app.vercel.app`).
2. Open DevTools (F12) → Console:
   - `[API] Using VITE_BACKEND_URL: https://your-render-service.onrender.com`
   - `[WebSocket] Using VITE_BACKEND_URL → wss://your-render-service.onrender.com/ws/war-room`
3. Test Signup / Login and launch **War Room**.

---

## 🚨 COMMON ISSUES & FIXES

| Issue | Cause | Fix |
|-------|-------|-----|
| Vercel hits its own domain (`/api/...` 404) | `VITE_BACKEND_URL` missing during build | Set `VITE_BACKEND_URL` in Vercel env vars and Redeploy |
| WebSocket fails to connect in War Room | `VITE_BACKEND_URL` missing or backend asleep | Ensure `VITE_BACKEND_URL` is `https://...onrender.com` (maps to `wss://`) and wait for Render wake-up |
| CORS error from custom domain | Custom domain not in `CORS_ORIGINS` | Add comma-separated URLs to `CORS_ORIGINS` on Render |
| AI falls back to static scenarios | Groq key invalid, revoked, or missing | Generate fresh key at console.groq.com and update `GROQ_API_KEY` on Render |
| `JWT_SECRET_KEY` warning in Render logs | Default dev secret active | Set a strong 32+ char `JWT_SECRET_KEY` in Render env vars |
