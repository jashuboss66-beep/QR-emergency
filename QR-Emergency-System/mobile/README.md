# Android Mobile Application — QR Emergency System

React Native + Expo + TypeScript mobile client sharing the FastAPI backend API.

## Setup & Installation

```powershell
cd mobile
npm.cmd install
copy .env.example .env
```

## Running on Android

```powershell
npx.cmd expo start --android
```

- **Android Emulator:** Uses `http://10.0.2.2:8000` by default to connect to your local FastAPI server.
- **Physical Android Device:** Update `EXPO_PUBLIC_API_BASE_URL` in `.env` or configure the API endpoint directly inside the app's **Settings** screen to your computer's LAN IP (e.g. `http://192.168.1.25:8000`).

## Typechecking

```powershell
npm.cmd run typecheck
```
