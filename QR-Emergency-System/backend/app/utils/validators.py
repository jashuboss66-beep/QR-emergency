import re
from datetime import date

ALLOWED_BLOOD_GROUPS = {"A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"}
PHONE_REGEX = re.compile(r"^\+?[1-9]\d{7,14}$")
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def normalize_phone(phone: str) -> str:
    """Strip spaces, hyphens, and parentheses from a phone number."""
    return re.sub(r"[\s\-()]+", "", phone.strip())


def validate_phone(phone: str) -> str:
    """Validate and normalize a phone number (8-15 digits, optional leading +)."""
    cleaned = normalize_phone(phone)
    # Allow Indian 10-digit numbers starting with 0? Strip leading 0 if 11 digits starting with 0
    if len(cleaned) == 11 and cleaned.startswith("0"):
        cleaned = cleaned[1:]
    if not PHONE_REGEX.match(cleaned):
        raise ValueError("Invalid mobile number format. Use 8-15 digits with optional country code (e.g. +919876543210).")
    return cleaned


def validate_password_strength(password: str) -> str:
    """Ensure password has at least 8 chars, one letter, and one digit."""
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters long.")
    if not re.search(r"[A-Za-z]", password):
        raise ValueError("Password must include at least one letter.")
    if not re.search(r"\d", password):
        raise ValueError("Password must include at least one number.")
    return password


def validate_blood_group(blood_group: str | None) -> str | None:
    if blood_group is None or not blood_group.strip():
        return None
    normalized = blood_group.strip().upper()
    if normalized not in ALLOWED_BLOOD_GROUPS:
        raise ValueError(f"Invalid blood group. Allowed values: {', '.join(sorted(ALLOWED_BLOOD_GROUPS))}")
    return normalized


def validate_date_of_birth(dob: date | None) -> date | None:
    if dob is None:
        return None
    today = date.today()
    if dob > today:
        raise ValueError("Date of birth cannot be in the future.")
    age = calculate_age(dob)
    if age is not None and age > 130:
        raise ValueError("Please enter a valid date of birth.")
    return dob


def calculate_age(dob: date | None) -> int | None:
    """Calculate current age in years from date of birth."""
    if dob is None:
        return None
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
