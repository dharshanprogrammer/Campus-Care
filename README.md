# CampusCare AI: Intelligent Campus Complaint Classification & Routing System

![CampusCare AI Banner](https://img.shields.io/badge/CampusCare-AI%20Powered-indigo?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)

> **Machine Learning Laboratory Capstone Project**  
> **Author:** Dharshan S  
> **Institution:** Department of Computer Science & Engineering / AI & DS

---

## Overview
**CampusCare AI** is an intelligent complaint triage and automated dispatch system engineered for modern educational campuses. Students can submit free-text grievances regarding hostels, academics, infrastructure, canteen, transport, and safety.

A multi-model Natural Language Processing engine analyzes each submission in real-time, predicting:
1. **Category** (Hostel, Academic, Infrastructure, Mess/Canteen, Transport, IT/Network, Administration, Safety/Harassment)
2. **Urgency Level** (Low, Medium, High, Critical)
3. **Automated Responsible Department Dispatch** (e.g., Warden, Examination Cell, IT Services, Maintenance, Disciplinary Committee)

Any safety concern or low-confidence classification (`confidence < 0.60`) is automatically escalated to the **Manual Review Queue** for administrator confirmation and human-in-the-loop retraining.

---

## System Architecture

```text
       ┌───────────────────────────────┐
       │   Student / Staff / Admin     │
       │       React 18 + Vite         │
       └──────────────┬────────────────┘
                      │ HTTPS (REST + JWT / Cookies)
                      ▼
       ┌───────────────────────────────┐
       │       Express Gateway         │
       │  JWT Auth • RBAC • Routing    │
       └──────┬─────────────────┬──────┘
              │                 │ Internal HTTP / HTTPS
              ▼                 ▼
   ┌──────────────────┐  ┌─────────────────────────┐
   │  MongoDB Atlas   │  │   FastAPI ML Service    │
   │  Complaints/Users│  │  SVM • BiLSTM • DistilBERT │
   └──────────────────┘  └─────────────────────────┘
```

---

## Repository Layout

```text
campuscare-ai/
├── client/                 # React 18 + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── pages/          # Landing, Login, Register, Dashboards, Review, Analytics
│   │   ├── components/     # UI elements, Cards, Timeline, Badges, Modals
│   │   ├── context/        # AuthContext (JWT + Refresh + Hybrid session storage)
│   │   ├── hooks/          # useAuth
│   │   ├── services/       # Axios API client with refresh & cold-start wake-up
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf          # Standalone SPA nginx configuration
│   ├── nginx.docker.conf   # Docker Compose same-origin API proxy configuration
│   ├── vercel.json         # Vercel SPA rewrite configuration
│   └── package.json
├── server/                 # Node.js + Express API Gateway
│   ├── src/
│   │   ├── config/         # MongoDB connection & environment loader
│   │   ├── models/         # User, Complaint, Department, Feedback schemas
│   │   ├── controllers/    # auth, complaints, staff, admin
│   │   ├── routes/         # REST API route handlers
│   │   ├── middleware/     # JWT auth, RBAC role guard, validation, rate limiting
│   │   ├── services/       # ML client (FastAPI bridge), routing rules engine
│   │   └── seed/           # Seed script & idempotent first-boot seedData
│   ├── Dockerfile
│   └── package.json
├── ml-service/             # Python 3.11 + FastAPI Machine Learning Microservice
│   ├── app/                # FastAPI application, predictor, preprocessing pipeline
│   ├── training/           # Synthetic generator, SVM, BiLSTM, DistilBERT, evaluation
│   ├── data/               # Raw and processed complaint datasets
│   ├── models/             # Serialized model artifacts (.joblib, metrics.json, heatmaps)
│   ├── Dockerfile
│   ├── requirements.txt          # Slim runtime dependencies for cloud deployment
│   └── requirements-training.txt # Full PyTorch/Transformers/plotting deps for training
├── docker-compose.yml      # Multi-container orchestration (Mongo, ML, API, Web)
├── render.yaml             # Render Blueprint for one-click cloud deployment
└── README.md
```

---

## Online Deployment Guide

### Option A: Render Blueprint (All 3 Services) + MongoDB Atlas (Recommended)
1. Create a free cluster on **MongoDB Atlas**, create a database user, and allow network access (`0.0.0.0/0` for cloud hosting) to get your `MONGODB_URI` connection string.
2. Push this project to a GitHub repository.
3. In the Render Dashboard, click **New -> Blueprint** and select your repository (Render auto-detects `render.yaml`).
4. Paste your `MONGODB_URI` when prompted and click **Apply**.
   - `campuscare-ml` deploys with slim runtime dependencies (`scikit-learn`, `joblib`, `fastapi`) so it boots within free-tier memory limits.
   - `campuscare-api` connects to MongoDB Atlas, runs an idempotent initial seed (`AUTO_SEED=true`) if the database is empty, and proxies ML predictions and confusion matrix heatmaps cleanly.
   - `campuscare-web` builds the React SPA with `VITE_API_URL` wired to `campuscare-api`.

### Option B: Vercel (Frontend) + Render (API & ML) + MongoDB Atlas
1. Deploy `ml-service` and `server` on Render (from `render.yaml` or individually).
2. Import the `client/` directory into **Vercel** (`client/vercel.json` handles SPA routing):
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variables:
     - `VITE_API_URL=https://<your-api-service>.onrender.com/api`
     - `VITE_ENABLE_DEMO_LOGIN=true` (set to `false` to hide quick demo accounts)
3. Update `CORS_ORIGINS` (or `CLIENT_URL`) on `campuscare-api` to include your Vercel URL (comma-separated, e.g. `https://your-app.vercel.app,https://campuscare-web.onrender.com`).

### Option C: Docker Compose (VPS / Local Production Simulation)
```bash
docker compose up --build -d
```
- Client (Nginx + same-origin `/api` proxy): `http://localhost:5173`
- Express API: `http://localhost:5000`
- FastAPI ML Docs: `http://localhost:8000/docs`

---

## Local Development Setup

### 1. ML Service (FastAPI)
```bash
cd ml-service
uv venv
.venv\Scripts\activate      # On Windows
uv pip install -r requirements.txt

# Optional: install training/deep-learning dependencies if retraining models
# uv pip install -r requirements-training.txt
# python training/02_baseline_svm.py
# python training/03_bilstm.py
# python training/05_compare.py

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Backend Server (Express)
```bash
cd server
npm install
npm run seed
npm run dev
```

### 3. Frontend Client (React + Vite)
```bash
cd client
npm install
npm run dev
```

---

## Demo Credentials (Pre-seeded)

| Role | Email | Password | Access Details |
|---|---|---|---|
| **Admin** | `admin@campuscare.edu` | `Admin@123` | Complete visibility, Manual Review Queue, Analytics, Model benchmark |
| **Staff (Hostel)** | `warden@campuscare.edu` | `Staff@123` | Hostel complaints queue, Priority status updates |
| **Staff (IT)** | `itadmin@campuscare.edu` | `Staff@123` | IT & Network tickets queue |
| **Staff (Safety)** | `safety@campuscare.edu` | `Staff@123` | Disciplinary & Safety queue (Critical alerts) |
| **Student** | `dharshan@student.edu` | `Student@123` | Student dashboard, anonymous submission, live tracker |
| **Student** | `ananya@student.edu` | `Student@123` | Student dashboard, complaint history |

---

## Machine Learning Evaluation Matrix

| Model Architecture | Category Macro-F1 | Urgency Macro-F1 | Avg Inference Latency | Key Strengths |
|---|---|---|---|---|
| **TF-IDF + LinearSVC** | 1.00 | 0.53 | ~19.0 ms | Ultra-low CPU footprint, active production baseline |
| **BiLSTM + Word Embeddings** | 0.91 | 0.88 | ~11.8 ms | Captures sequential context & complaint length |
| **DistilBERT Multi-Head** | 0.95 | 0.92 | ~36.4 ms | Deep semantic understanding, subtle nuances |

---

## Security, Auth & Reliability Measures
- **Hybrid Session Architecture**: Issues HTTP-only `accessToken` + `refreshToken` cookies (automatically switching `SameSite=None; Secure` on HTTPS cross-origin deployments and `SameSite=Lax` on local HTTP) with automatic Bearer token fallback and silent 401 refresh rotation.
- **Persistent vs Session Login**: Supports the "Maintain persistent session" toggle (`rememberMe`) across token lifetimes and storage scopes.
- **Reverse-Proxy Safe Rate Limiting**: Configured with `trust proxy` and `skipSuccessfulRequests: true` on auth endpoints so legitimate logins behind cloud load balancers or campus NAT are never throttled.
- **Cold-Start Pre-Warming**: Frontend pings `/api/health` in the background on landing/login so sleeping free-tier cloud containers wake up before form submission.
- **Anonymous Reporting**: Completely obfuscates student identity from staff dashboards when requested.
- **Fail-Safe Routing**: If the ML microservice is unreachable, grievances are safely ingested into the admin review queue without dropped tickets.
