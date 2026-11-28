# Asahimas Maintenance Data Bank (`ASAHIDATABANK`)

Centralized on-premise maintenance data center for **Asahimas** plant operations.

## Core Modules
1. **Executive Dashboard** — Live KPIs for equipment health, document count, overdue/upcoming PMs, open breakdowns, downtime hours, and MTTR.
2. **Asset & Equipment Registry** — Equipment master list organized by plant area, production line, tag code, criticality, and operational status.
3. **Technical Document Vault** — Upload, version, search, and download SOPs, P&IDs, manuals, drawings, and inspection reports linked to assets.
4. **Maintenance Schedule** — Preventive (PM), Predictive (PdM), Calibration, and Overhaul schedules with one-click cycle completion that automatically advances the next due date.
5. **Breakdown & Incident History** — Log incidents, downtime hours, symptoms, Root Cause Analysis (RCA), corrective actions, and spare parts replaced.

## Quick Start (Local Development)

### 1. Backend (FastAPI)
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs will be available at `http://127.0.0.1:8000/docs`. By default, local development uses SQLite (`backend/asahi_databank.db`) with realistic Asahimas sample data seeded automatically on first startup.

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5180` in your browser.

## On-Premise Docker Deployment (PostgreSQL + FastAPI + Nginx)
```powershell
docker compose up --build -d
```
Access the web app at `http://localhost:3000`.
