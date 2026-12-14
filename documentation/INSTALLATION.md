# StrataML Installation Guide

## Prerequisites
- Node.js 20+
- Python 3.11+ with `venv`
- Docker & Docker Compose (optional containerized deployment)

## Local Setup

1. **Install Python dependencies**:
   ```bash
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Initialize Database & Seed Initial Experiments**:
   ```bash
   .venv/bin/python database/init_db.py
   ```

4. **Start the Full Stack (MLflow + FastAPI + React/Vite)**:
   ```bash
   npm run dev
   ```
   - Web Application & API Gateway: `http://localhost:3000`
   - FastAPI Internal Service: `http://127.0.0.1:8001`
   - MLflow Tracking Server: `http://127.0.0.1:5000`

## Running Tests
```bash
.venv/bin/pytest backend/tests -v
```

## Docker Compose Deployment
```bash
docker compose up --build
```
