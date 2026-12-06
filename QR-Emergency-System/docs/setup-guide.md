# Setup & Running Guide

## 1. Backend (FastAPI + SQLAlchemy)

```powershell
cd QR-Emergency-System/backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run backend tests:
```powershell
cd QR-Emergency-System/backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Creating an Admin User (Optional)
Register a normal user via `/register`, then promote their role in SQLite/PostgreSQL:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

## 2. Web Application (Next.js)

```powershell
cd QR-Emergency-System/web
npm.cmd install
copy .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:3000` in your browser.

## 3. Android Mobile Application (React Native + Expo)

```powershell
cd QR-Emergency-System/mobile
npm.cmd install
copy .env.example .env
npx.cmd expo start --android
```

- Android Emulator uses `http://10.0.2.2:8000` to reach your host machine's FastAPI server.
- On a physical Android phone, update the API URL in `mobile/.env` or inside the app's **Settings** screen to your computer's local LAN IP (e.g. `http://192.168.1.25:8000`).
