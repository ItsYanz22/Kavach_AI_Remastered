# 🛡️ Kavach AI — Cyber Safety Simulator

Kavach AI is an interactive multi-agent cyber safety simulator designed to help users experience and understand real-world cyber scams before they happen in reality.

Kavach AI transforms cybersecurity awareness from passive learning into active decision-making.

---

## 📦 Repository

📦 GitHub Repository:  
https://github.com/ItsYanz22/Kavach-AI

---

# 🚨 Problem Statement

Modern cybercrime has evolved rapidly:

* AI-generated scam calls
* Deepfake impersonation
* OTP phishing
* UPI frauds
* Fake KYC alerts
* Investment scams
* Social engineering attacks

Most users are aware these scams exist.  
But awareness alone is not enough.

The real challenge is:

> Can users identify and respond correctly *in the moment*?

Kavach AI addresses this gap through realistic, interactive cyber attack simulations.

---

# 💡 What Kavach AI Does

Kavach AI simulates real-world scam conversations inside an immersive "War Room" environment where users interact with dynamic scam scenarios.

Instead of static tutorials, users:

* receive scam messages
* analyze suspicious behavior
* make decisions
* experience consequences safely
* learn cyber safety interactively

The system recreates:

* phishing attacks
* fake bank alerts
* KYC scams
* QR scams
* internship frauds
* fake investment opportunities
* OTP theft attempts
* digital arrest scams
* social engineering attacks

---

# ⚙️ Core Features

## 🧠 Multi-Agent AI Architecture

Kavach AI uses a workflow-driven agentic system:

* **Infiltrator Agent** → Generates dynamic 25-category scam scenarios and contextual continuations
* **Forensic Agent** → Analyzes threats and explains red flags
* **Mentor Agent** → Guides users with safe responses

---

## 🎭 Realistic War Room Simulator

* WhatsApp-style scam conversations
* Dynamic escalation and coherent multi-turn responses
* Emotional manipulation tactics
* Realistic Indian cyber fraud patterns
* Decision-based interactions
* Consequence simulation

---

## 🔍 Scam Analysis System

Users can:

* analyze messages
* detect phishing patterns
* identify malicious intent
* understand scam psychology
* receive safety recommendations

---

## 🚫 Interactive User Actions

The War Room supports:

* Ignore
* Block Sender
* Report Scam
* Analyse Message
* Contextual dangerous actions (OTP sharing, payment simulation)

---

## ☁️ Split Cloud Architecture (Vercel + Render)

* **Frontend**: React + Vite + TypeScript deployed on **Vercel** (`frontend/vercel.json` / `vercel.json`)
* **Backend**: FastAPI + Python 3.11 + WebSockets deployed natively on **Render** (`render.yaml`)
* **Real-Time**: Direct `wss://` WebSocket connection from Vercel frontend to Render backend

---

# 🏗️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18 • TypeScript • Vite • TailwindCSS • Framer Motion • Shadcn UI |
| **Backend** | FastAPI • Python 3.11 • Uvicorn • WebSockets • SQLAlchemy ORM |
| **Database** | SQLite (Local) • PostgreSQL (Production) |
| **AI/LLM** | Groq API • Dynamic Model Discovery • Multi-Agent Orchestration |
| **Real-time** | WebSocket Protocol (`wss://`) • JSON Message Streaming |
| **Authentication** | JWT • Bearer Token • Bcrypt |
| **Hosting** | Vercel (Frontend SPA) • Render (FastAPI & WebSocket Backend) |
| **Monitoring** | Structured JSON Logging • `/health` & `/ready` Probes |

---

# 🧩 Architecture Overview

```text
Vercel (React + Vite SPA)
   ├── HTTP REST (/api/*) ─────────┐
   └── WebSocket (wss://.../ws/*) ─┼──► Render (FastAPI + Uvicorn Backend)
                                         ├── Infiltrator Agent (Groq LLM)
                                         ├── Forensic Agent (Groq LLM)
                                         ├── Mentor Agent (Groq LLM)
                                         └── SQLite / PostgreSQL
```

---

# 🚀 Local Development Setup

### 1. Clone Repository

```bash
git clone https://github.com/ItsYanz22/Kavach-AI.git
cd Kavach-AI
```

### 2. Setup Backend

```bash
python -m venv venv
# Windows: venv\Scripts\activate | Linux/Mac: source venv/bin/activate
pip install -r backend/requirements.txt
```

Create `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key
JWT_SECRET_KEY=your_32_char_random_secret
ENVIRONMENT=local
DATABASE_URL=sqlite:///./kavach.db
```

Run Backend (from project root):

```bash
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# ☁️ Production Deployment (Vercel + Render)

### 1. Deploy Backend to Render

1. Connect the repository to [Render](https://render.com) (using `render.yaml` Blueprint or Web Service).
2. Configuration (pre-defined in `render.yaml`):
   * **Runtime**: Python (`PYTHON_VERSION=3.11.9`)
   * **Build Command**: `pip install -r backend/requirements.txt`
   * **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT --proxy-headers`
   * **Health Check Path**: `/health`
3. Set secrets in Render Dashboard → **Environment**:
   * `GROQ_API_KEY` (and optional `GROQ_API_KEYS`, `GROQ_MODEL`)
   * `JWT_SECRET_KEY` (strong random secret)
   * `CORS_ORIGINS` (optional custom domain; `*.vercel.app` is permitted automatically)

### 2. Deploy Frontend to Vercel

1. Import the repository into [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend` (also supported from repo root via root `vercel.json`).
3. Add Environment Variable in Vercel Project Settings:
   * `VITE_BACKEND_URL=https://your-render-service.onrender.com` (no trailing slash)
4. Deploy! All SPA routes rewrite cleanly to `/index.html` and War Room connects over `wss://` directly to Render.

See [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) for detailed instructions and troubleshooting.

---

# 👥 Team

🎨 Frontend — Simran Das  
⚙️ Backend — Twisha Salver  
🤖 Agentic AI — Priyanshu Sahoo  
☁️ Deployment & Cloud — Bhargavi Sadanand  

---

# 📜 License

MIT License
