from datetime import datetime, timedelta, timezone
from io import BytesIO
from unittest.mock import AsyncMock, patch

from PIL import Image

from app.models.qr_code import QRCode
from app.models.user import User
from app.utils.security import hash_password


def _register_user(client, email="aarav@example.com", password="Password123", name="Aarav Sharma"):
    return client.post(
        "/api/auth/register",
        json={
            "full_name": name,
            "email": email,
            "mobile_number": "+919876543210",
            "password": password,
            "confirm_password": password,
        },
    )


def test_health_check(client):
    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["status"] == "running"

    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"

    # Verify Vercel production & preview origins pass CORS preflight
    for origin in [
        "https://qr-emergency.vercel.app",
        "https://qr-emergency-5hmbtanwh-jashu17.vercel.app",
    ]:
        preflight = client.options(
            "/api/auth/register",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
            },
        )
        assert preflight.status_code == 200
        assert preflight.headers.get("access-control-allow-origin") == origin


def test_register_login_and_validation(client):
    # Mismatched passwords
    bad = client.post(
        "/api/auth/register",
        json={
            "full_name": "Test User",
            "email": "test@example.com",
            "mobile_number": "+919876543210",
            "password": "Password123",
            "confirm_password": "Password456",
        },
    )
    assert bad.status_code == 422

    # Valid registration
    reg = _register_user(client)
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    assert token

    # Duplicate email prevented
    dup = _register_user(client)
    assert dup.status_code == 409

    # Invalid login credentials
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "WrongPassword1"},
    )
    assert bad_login.status_code == 401

    # Valid login
    ok_login = client.post(
        "/api/auth/login",
        json={"email": "aarav@example.com", "password": "Password123"},
    )
    assert ok_login.status_code == 200
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {ok_login.json()['access_token']}"})
    assert me.status_code == 200
    assert me.json()["email"] == "aarav@example.com"


def test_profile_consent_and_photo_upload(client):
    reg = _register_user(client)
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # Update profile with consent rules (hide mobile & address, show blood group & allergies)
    upd = client.put(
        "/api/users/profile",
        headers=headers,
        json={
            "date_of_birth": "1998-05-15",
            "gender": "Male",
            "blood_group": "O+",
            "address": "123 Private Street",
            "city": "Bengaluru",
            "state": "Karnataka",
            "allergies": "Penicillin",
            "medical_conditions": "Asthma",
            "medical_notes": "Carries inhaler",
            "consent_show_photo": True,
            "consent_show_age": True,
            "consent_show_gender": False,
            "consent_show_mobile": False,
            "consent_show_blood_group": True,
            "consent_show_address": False,
            "consent_show_city_state": True,
            "consent_show_allergies": True,
            "consent_show_conditions": True,
            "consent_show_notes": False,
            "consent_show_contacts": True,
        },
    )
    assert upd.status_code == 200
    profile = upd.json()
    assert profile["blood_group"] == "O+"
    assert profile["age"] is not None and profile["age"] >= 25
    assert profile["profile_completion_percentage"] > 50

    # Upload valid image
    img = Image.new("RGB", (100, 100), color="navy")
    buf = BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    photo_resp = client.post(
        "/api/users/profile/photo",
        headers=headers,
        files={"file": ("avatar.png", buf, "image/png")},
    )
    assert photo_resp.status_code == 200
    photo_url = photo_resp.json()["profile_photo_url"]
    assert photo_url is not None

    # Reject non-image upload
    bad_file = client.post(
        "/api/users/profile/photo",
        headers=headers,
        files={"file": ("malware.txt", BytesIO(b"not an image"), "text/plain")},
    )
    assert bad_file.status_code == 400

    # Verify public emergency profile obeys consent flags strictly
    qr_resp = client.get("/api/qr/my-code", headers=headers)
    qr_token = qr_resp.json()["token"]
    pub = client.get(f"/api/emergency/{qr_token}")
    assert pub.status_code == 200
    pub_data = pub.json()
    assert pub_data["full_name"] == "Aarav Sharma"
    assert pub_data["blood_group"] == "O+"
    assert pub_data["allergies"] == "Penicillin"
    assert pub_data["mobile_number"] is None
    assert pub_data["address"] is None
    assert pub_data["gender"] is None
    assert pub_data["medical_notes"] is None


def test_emergency_contacts_crud_and_isolation(client):
    user1 = _register_user(client, email="u1@example.com")
    user2 = _register_user(client, email="u2@example.com")
    h1 = {"Authorization": f"Bearer {user1.json()['access_token']}"}
    h2 = {"Authorization": f"Bearer {user2.json()['access_token']}"}

    c1 = client.post(
        "/api/contacts",
        headers=h1,
        json={
            "name": "Priya Sharma",
            "relationship_type": "Mother",
            "mobile_number": "+919811122233",
            "priority": 1,
        },
    )
    assert c1.status_code == 201
    cid = c1.json()["id"]

    # User2 cannot modify or delete User1's contact
    assert client.put(f"/api/contacts/{cid}", headers=h2, json={"priority": 2}).status_code == 404
    assert client.delete(f"/api/contacts/{cid}", headers=h2).status_code == 404

    # User1 updates and deletes
    upd = client.put(f"/api/contacts/{cid}", headers=h1, json={"priority": 2, "name": "Priya S."})
    assert upd.status_code == 200
    assert upd.json()["name"] == "Priya S."

    lst = client.get("/api/contacts", headers=h1)
    assert len(lst.json()) == 1

    assert client.delete(f"/api/contacts/{cid}", headers=h1).status_code == 200
    assert len(client.get("/api/contacts", headers=h1).json()) == 0


def test_qr_lifecycle_regeneration_deactivation_and_expiry(client, db_session):
    reg = _register_user(client)
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    first_qr = client.get("/api/qr/my-code", headers=headers).json()
    old_token = first_qr["token"]
    assert first_qr["status"] == "active"
    assert first_qr["image_base64"].startswith("data:image/png;base64,")

    # Download PNG
    dl = client.get("/api/qr/download", headers=headers)
    assert dl.status_code == 200
    assert dl.headers["content-type"] == "image/png"

    # Regenerate -> old token must stop working immediately
    regen = client.post("/api/qr/regenerate", headers=headers)
    assert regen.status_code == 200
    new_token = regen.json()["token"]
    assert new_token != old_token

    old_scan = client.get(f"/api/emergency/{old_token}")
    assert old_scan.status_code == 410

    new_scan = client.get(f"/api/emergency/{new_token}")
    assert new_scan.status_code == 200

    # Deactivate -> returns 410 Gone
    deact = client.post("/api/qr/deactivate", headers=headers)
    assert deact.status_code == 200
    assert deact.json()["status"] == "deactivated"
    assert client.get(f"/api/emergency/{new_token}").status_code == 410

    # Invalid token -> 404
    assert client.get("/api/emergency/nonexistent-random-token-123").status_code == 404

    # Expired token -> 410
    regen2 = client.post("/api/qr/regenerate", headers=headers).json()
    qr_row = db_session.query(QRCode).filter(QRCode.token == regen2["token"]).first()
    qr_row.expires_at = datetime.now(timezone.utc) - timedelta(minutes=5)
    db_session.commit()
    assert client.get(f"/api/emergency/{regen2['token']}").status_code == 410


def test_services_and_helplines(client):
    helplines = client.get("/api/services/helplines")
    assert helplines.status_code == 200
    numbers = {h["number"] for h in helplines.json()}
    assert "112" in numbers
    assert "108" in numbers

    mock_response = {
        "service_type": "hospital",
        "provider": "openstreetmap",
        "count": 1,
        "services": [
            {
                "name": "City General Hospital",
                "address": "MG Road, Bengaluru",
                "distance_km": 1.2,
                "phone": "+918012345678",
                "phone_verified": True,
                "latitude": 12.9716,
                "longitude": 77.5946,
                "directions_url": "https://www.google.com/maps/dir/?api=1&destination=12.9716,77.5946",
                "source": "openstreetmap",
            }
        ],
        "fallback_maps_url": "https://www.google.com/maps/search/hospital/@12.9716,77.5946,14z",
        "notice": None,
    }
    with patch(
        "app.routes.services.find_nearby_emergency_services",
        new=AsyncMock(return_value=mock_response),
    ):
        resp = client.get("/api/services/hospitals?lat=12.9716&lon=77.5946")
        assert resp.status_code == 200
        assert resp.json()["services"][0]["name"] == "City General Hospital"


def test_admin_rbac_and_privacy(client, db_session):
    reg = _register_user(client, email="normal@example.com")
    user_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # Normal user blocked from admin endpoints
    assert client.get("/api/admin/stats", headers=user_headers).status_code == 403
    assert client.get("/api/admin/users", headers=user_headers).status_code == 403

    # Create admin user in DB
    admin_user = User(
        full_name="System Admin",
        email="admin@example.com",
        mobile_number="+919900000001",
        password_hash=hash_password("AdminPass123"),
        role="admin",
        is_active=True,
    )
    db_session.add(admin_user)
    db_session.commit()

    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "AdminPass123"},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    stats = client.get("/api/admin/stats", headers=admin_headers)
    assert stats.status_code == 200
    assert stats.json()["total_users"] == 2

    users_list = client.get("/api/admin/users", headers=admin_headers)
    assert users_list.status_code == 200
    # Ensure private medical info is never exposed in admin user payload
    for item in users_list.json():
        assert "allergies" not in item
        assert "medical_conditions" not in item
        assert "blood_group" not in item

    normal_id = reg.json()["user"]["id"]
    deact = client.post(
        f"/api/admin/qr/{normal_id}/deactivate",
        headers=admin_headers,
        json={"reason": "Reported lost card"},
    )
    assert deact.status_code == 200
    assert deact.json()["qr_status"] == "deactivated"

    logs = client.get("/api/admin/audit-logs", headers=admin_headers)
    assert logs.status_code == 200
    assert len(logs.json()) >= 1


def test_rate_limiting_and_location_validation(client):
    from app.config import get_settings

    settings = get_settings()
    prev_enabled = settings.RATE_LIMIT_ENABLED
    prev_auth_limit = settings.RATE_LIMIT_AUTH_PER_MINUTE
    try:
        settings.RATE_LIMIT_ENABLED = True
        settings.RATE_LIMIT_AUTH_PER_MINUTE = 2

        # 2 allowed attempts, 3rd returns 429
        client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "Bad12345"})
        client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "Bad12345"})
        limited = client.post(
            "/api/auth/login", json={"email": "nobody@example.com", "password": "Bad12345"}
        )
        assert limited.status_code == 429
    finally:
        settings.RATE_LIMIT_ENABLED = prev_enabled
        settings.RATE_LIMIT_AUTH_PER_MINUTE = prev_auth_limit

    # Invalid coordinates rejected
    bad_geo = client.get("/api/services/hospitals?lat=120.0&lon=77.5")
    assert bad_geo.status_code == 422
    bad_police = client.get("/api/services/police?lat=12.9&lon=250.0")
    assert bad_police.status_code == 422

