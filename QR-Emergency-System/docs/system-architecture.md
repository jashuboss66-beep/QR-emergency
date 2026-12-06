# System Architecture

## High-Level Architecture

```
┌───────────────────────────┐       ┌───────────────────────────┐
│   Next.js Web Frontend    │       │  React Native Expo App    │
│  (TypeScript + Tailwind)  │       │  (Android + Expo Camera)  │
└─────────────┬─────────────┘       └─────────────┬─────────────┘
              │ HTTPS / REST JSON + JWT           │
              └─────────────────┬─────────────────┘
                                ▼
              ┌───────────────────────────────────┐
              │       FastAPI Backend API         │
              │  Auth • Profile • Contacts • QR   │
              │  Emergency • Services • Admin     │
              └────────┬─────────────────┬────────┘
                       │                 │
                       ▼                 ▼
          ┌──────────────────┐   ┌───────────────────────────┐
          │ SQLAlchemy ORM   │   │ Google Places / OSM       │
          │ SQLite /         │   │ Overpass API (on-demand)  │
          │ PostgreSQL       │   └───────────────────────────┘
          └──────────────────┘
```

## Security & Privacy Layers

- **Password Security:** `bcrypt` hashing (cost factor 12).
- **Stateless Auth:** HS256 JWT Bearer tokens validated per protected route.
- **Rate Limiting:** Sliding-window per-IP throttling on auth and public emergency/services endpoints.
- **Restricted File Uploads:** Profile photos validated via MIME type, size limit (2 MB), and Pillow image verification; re-encoded to strip EXIF metadata and saved under random UUID filenames.
- **Audit Logging:** Security events (`USER_REGISTER`, `USER_LOGIN`, `LOGIN_FAILED`, `PROFILE_UPDATE`, `QR_GENERATE`, `QR_REGENERATE`, `QR_DEACTIVATE`, `EMERGENCY_PROFILE_VIEW`, `ADMIN_QR_DEACTIVATE`, `ADMIN_USER_TOGGLE`) are recorded in `audit_logs`.
- **Admin Separation:** Admin endpoints expose account status, scan counts, and audit events without exposing personal medical fields.
