# Web Application — QR Emergency System

Next.js (App Router) + TypeScript + Tailwind CSS frontend with browser camera QR scanning (`jsqr`).

## Setup & Installation

```powershell
cd web
npm.cmd install
copy .env.example .env.local
```

Ensure `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` matches your running FastAPI server.

## Development & Production Build

```powershell
# Development server (http://localhost:3000)
npm.cmd run dev

# Production build & start
npm.cmd run build
npm.cmd run start
```

## Available Pages

- `/` — Home & verified emergency helplines
- `/register` — User registration
- `/login` — Email/password login
- `/dashboard` — User overview, profile completion, QR preview & actions
- `/profile` — Personal & medical details, photo upload, consent toggles
- `/contacts` — Emergency contact CRUD & priority ordering
- `/qr` — QR code download (PNG), print, regenerate, and deactivate
- `/scan` — Browser camera QR scanner & manual token lookup
- `/emergency/[token]` — Public mobile-first emergency profile
- `/services` — Nearby hospitals, police stations, and helplines
- `/admin` — Role-protected administrator console
