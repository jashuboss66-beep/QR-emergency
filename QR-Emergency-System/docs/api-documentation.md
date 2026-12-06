# REST API Documentation

Base URL: `http://localhost:8000` (Swagger UI at `/docs`).

## Health
- `GET /api/health` — Returns API status and confirms SQL database connectivity.

## Authentication
- `POST /api/auth/register` — Register user (`full_name`, `email`, `mobile_number`, `password`, `confirm_password`), initializes profile & active QR, returns JWT.
- `POST /api/auth/login` — Authenticate with `email` and `password`, returns JWT.
- `GET /api/auth/me` — Get current authenticated user (Bearer JWT required).
- `POST /api/auth/logout` — Record logout audit event (Bearer JWT required).

## Personal & Medical Profile (Bearer JWT required)
- `GET /api/users/profile` — Retrieve full profile, calculated age, consent flags, and completion percentage.
- `PUT /api/users/profile` — Update personal/medical details and consent visibility toggles.
- `POST /api/users/profile/photo` — Upload JPEG/PNG/WebP profile photo (`multipart/form-data`, max 2 MB).
- `GET /api/users/photo/{filename}` — Serve uploaded profile photo safely.

## Emergency Contacts (Bearer JWT required)
- `GET /api/contacts` — List contacts ordered by priority.
- `POST /api/contacts` — Create a new emergency contact.
- `PUT /api/contacts/{id}` — Update an existing contact.
- `DELETE /api/contacts/{id}` — Delete a contact.

## QR Code Management (Bearer JWT required)
- `POST /api/qr/generate` — Return active QR or generate one if none exists.
- `GET /api/qr/my-code` — Retrieve current QR metadata, URL, scan count, and PNG base64 preview.
- `POST /api/qr/regenerate` — Revoke all old active QR codes and issue a fresh token.
- `POST /api/qr/deactivate` — Deactivate current active QR code.
- `GET /api/qr/download` — Download current active QR as a PNG file.

## Public Emergency Access (No Auth Required)
- `GET /api/emergency/{token}` — Validate QR token (`404` invalid, `410` deactivated/revoked/expired) and return consent-filtered emergency profile + contacts + verified helplines.
- `GET /api/emergency/helplines` — Verified India emergency helplines (`112`, `108`, `100`, `101`, etc.).

## Nearby Emergency Services (No Auth Required)
- `GET /api/services/hospitals?lat={lat}&lon={lon}&radius=5000` — Live nearby hospitals via Google Places or OpenStreetMap Overpass.
- `GET /api/services/police?lat={lat}&lon={lon}&radius=5000` — Live nearby police stations.
- `GET /api/services/helplines` — Verified emergency helpline directory.

## Administration (`role == "admin"` JWT required)
- `GET /api/admin/stats` — System user, QR, scan, and health statistics.
- `GET /api/admin/users` — List accounts & QR status (no medical fields exposed).
- `POST /api/admin/users/{user_id}/toggle-active` — Suspend or activate a user account.
- `POST /api/admin/qr/{user_id}/deactivate` — Deactivate a user's active QR code.
- `GET /api/admin/audit-logs` — View recent security and access audit logs.
