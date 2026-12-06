# Database Design

The backend uses SQLAlchemy 2.0 ORM models compatible with both **SQLite** (initial local setup) and **PostgreSQL** (production).

## Tables

### 1. `users`
- `id` (Integer, PK)
- `full_name` (String(120))
- `email` (String(255), Unique, Indexed)
- `mobile_number` (String(20))
- `password_hash` (String(255))
- `role` (`user` | `admin`)
- `is_active` (Boolean)
- `created_at`, `updated_at` (DateTime TZ)

### 2. `medical_info` (1-to-1 with `users`)
- `id` (Integer, PK)
- `user_id` (FK -> `users.id`, Unique, CASCADE)
- `profile_photo_path`, `date_of_birth`, `gender`, `blood_group`, `address`, `city`, `state`, `allergies`, `medical_conditions`, `medical_notes`
- Consent flags: `consent_show_photo`, `consent_show_age`, `consent_show_gender`, `consent_show_mobile`, `consent_show_blood_group`, `consent_show_address`, `consent_show_city_state`, `consent_show_allergies`, `consent_show_conditions`, `consent_show_notes`, `consent_show_contacts`
- `created_at`, `updated_at`

### 3. `emergency_contacts` (Many-to-1 with `users`)
- `id` (Integer, PK)
- `user_id` (FK -> `users.id`, Indexed, CASCADE)
- `name`, `relationship_type`, `mobile_number`, `priority`
- `created_at`, `updated_at`

### 4. `qr_codes` (Many-to-1 with `users`)
- `id` (Integer, PK)
- `user_id` (FK -> `users.id`, Indexed, CASCADE)
- `token` (String(128), Unique, Indexed — generated with `secrets.token_urlsafe(32)`)
- `status` (`active` | `deactivated` | `revoked`)
- `qr_image_path`, `scan_count`, `last_scanned_at`, `expires_at`, `deactivated_reason`, `created_at`, `deactivated_at`

### 5. `audit_logs`
- `id` (Integer, PK)
- `user_id` (FK -> `users.id`, SET NULL)
- `actor_user_id`, `action`, `resource_type`, `resource_id`, `ip_address`, `user_agent`, `details`, `created_at`
