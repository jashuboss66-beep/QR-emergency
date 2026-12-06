# Backend API — QR Emergency System

FastAPI + SQLAlchemy REST API powering both the Next.js Web app and the React Native Expo Android app.

## Setup & Installation

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

> Edit `.env` and set a strong `SECRET_KEY` before deploying.

## Running the API Server

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive Swagger docs will be available at `http://localhost:8000/docs`.

## Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Switching from SQLite to PostgreSQL

1. Create a PostgreSQL database.
2. Update `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL=postgresql+psycopg2://postgres:yourpassword@localhost:5432/qr_emergency
   ```
3. Restart the backend; SQLAlchemy creates and binds to the PostgreSQL schema automatically.
