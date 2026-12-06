# Project Overview — QR Emergency Personal Information & Safety System

## Purpose

During medical emergencies, road accidents, or sudden health crises, first responders and bystanders often lack immediate access to a person's blood group, severe allergies, medical conditions, or family emergency contacts.

The **QR Emergency Personal Information & Safety System** solves this safely and respectfully:
1. Registered users maintain an up-to-date emergency profile and prioritized emergency contacts.
2. Each user receives a unique QR code encoding only an unguessable URL token.
3. Anyone scanning the QR code (via the Web app, Android app, or standard phone camera) immediately opens the consent-approved emergency profile without logging in.
4. Responders can call emergency contacts in one tap, dial verified Indian emergency helplines (`112`, `108`, `100`, `101`), and locate nearby hospitals or police stations using GPS permission.

## Key Design Principles

- **Consent-First Privacy:** Every sensitive field (mobile number, address, age, gender, photo, blood group, allergies, medical conditions, notes, emergency contacts) has an explicit consent toggle.
- **Zero Personal Data in QR Payload:** QR codes encode only `https://yourdomain.com/emergency/<SECURE_TOKEN>`.
- **Instant Revocation:** Regenerating or deactivating a QR code immediately invalidates previous tokens.
- **No Unverified or Fake Service Data:** Nearby hospitals and police stations come strictly from Google Places API (if configured) or OpenStreetMap Overpass API, only after explicit location permission.
