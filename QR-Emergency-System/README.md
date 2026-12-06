# QR Emergency Personal Information & Safety System

A modern, secure, consent-first emergency personal information and safety platform across **Web (Next.js)** and **Android (React Native / Expo)** backed by a unified **FastAPI + SQLAlchemy** REST API.

## Core Capabilities

- **Consent-First Emergency Profiles:** Users store personal and medical information (blood group, allergies, medical conditions, notes, photo) and choose field-by-field what QR scanners can view.
- **Unguessable, Revocable QR Identifiers:** QR codes encode only a secure random URL token (`https://yourdomain.com/emergency/<TOKEN>`), never raw personal data. Regenerating or deactivating a QR immediately invalidates old tokens.
- **No-Login Emergency Access:** Anyone scanning a QR code on Web or Android views the consent-approved profile, one-tap emergency contact call buttons, verified India helplines (`112`, `108`, `100`, `101`), and nearby hospitals/police stations.
- **Verified Nearby Services:** Uses Google Maps Places API when configured or falls back to OpenStreetMap Overpass API, only after browser/device location permission is granted. Never invents hospital/police data or stores scanner coordinates.
- **Role-Based Admin Governance:** Admins can monitor system stats, suspend accounts, and revoke compromised QR codes without ever accessing private medical records.

## Project Structure

- `backend/` — FastAPI REST API, SQLAlchemy ORM (SQLite by default, PostgreSQL-ready), QR generation, security & pytest suite
- `web/` — Next.js + TypeScript + Tailwind CSS web app & browser camera QR scanner
- `mobile/` — React Native + Expo + TypeScript Android mobile app (`expo-camera`, `expo-location`)
- `docs/` — Project overview, system architecture, database design, API reference, and setup guide

## Quick Start

See [docs/setup-guide.md](docs/setup-guide.md), [backend/README.md](backend/README.md), and [web/README.md](web/README.md) for exact installation and run commands.
