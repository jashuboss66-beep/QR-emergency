from datetime import date, datetime
from pydantic import BaseModel, Field, field_validator

from app.utils.validators import validate_blood_group, validate_date_of_birth, validate_phone


class ProfileUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    mobile_number: str | None = Field(default=None, min_length=8, max_length=20)
    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)
    blood_group: str | None = Field(default=None, max_length=10)
    address: str | None = Field(default=None, max_length=500)
    city: str | None = Field(default=None, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    allergies: str | None = Field(default=None, max_length=1000)
    medical_conditions: str | None = Field(default=None, max_length=1000)
    medical_notes: str | None = Field(default=None, max_length=1500)

    # Consent toggles
    consent_show_photo: bool = True
    consent_show_age: bool = True
    consent_show_gender: bool = False
    consent_show_mobile: bool = False
    consent_show_blood_group: bool = True
    consent_show_address: bool = False
    consent_show_city_state: bool = True
    consent_show_allergies: bool = True
    consent_show_conditions: bool = True
    consent_show_notes: bool = True
    consent_show_contacts: bool = True

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = " ".join(v.strip().split())
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return validate_phone(v)

    @field_validator("blood_group")
    @classmethod
    def check_blood_group(cls, v: str | None) -> str | None:
        return validate_blood_group(v)

    @field_validator("date_of_birth")
    @classmethod
    def check_dob(cls, v: date | None) -> date | None:
        return validate_date_of_birth(v)


class ProfileResponse(BaseModel):
    user_id: int
    full_name: str
    email: str
    mobile_number: str
    profile_photo_url: str | None = None
    date_of_birth: date | None = None
    age: int | None = None
    gender: str | None = None
    blood_group: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    allergies: str | None = None
    medical_conditions: str | None = None
    medical_notes: str | None = None

    consent_show_photo: bool
    consent_show_age: bool
    consent_show_gender: bool
    consent_show_mobile: bool
    consent_show_blood_group: bool
    consent_show_address: bool
    consent_show_city_state: bool
    consent_show_allergies: bool
    consent_show_conditions: bool
    consent_show_notes: bool
    consent_show_contacts: bool

    profile_completion_percentage: int
    updated_at: datetime | None = None


class PublicEmergencyContact(BaseModel):
    id: int
    name: str
    relationship_type: str
    mobile_number: str
    priority: int


class HelplineItem(BaseModel):
    name: str
    number: str
    category: str
    description: str
    verified: bool = True


class PublicEmergencyProfileResponse(BaseModel):
    token_status: str
    full_name: str
    profile_photo_url: str | None = None
    age: int | None = None
    gender: str | None = None
    mobile_number: str | None = None
    blood_group: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    allergies: str | None = None
    medical_conditions: str | None = None
    medical_notes: str | None = None
    emergency_contacts: list[PublicEmergencyContact] = []
    helplines: list[HelplineItem] = []
    last_updated: datetime | None = None
