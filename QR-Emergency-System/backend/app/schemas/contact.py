from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.utils.validators import validate_phone


class EmergencyContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    relationship_type: str = Field(..., min_length=2, max_length=60)
    mobile_number: str = Field(..., min_length=8, max_length=20)
    priority: int = Field(default=1, ge=1, le=10)

    @field_validator("name", "relationship_type")
    @classmethod
    def clean_text(cls, v: str) -> str:
        cleaned = " ".join(v.strip().split())
        if len(cleaned) < 2:
            raise ValueError("Field must be at least 2 characters.")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_phone(v)


class EmergencyContactUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    relationship_type: str | None = Field(default=None, min_length=2, max_length=60)
    mobile_number: str | None = Field(default=None, min_length=8, max_length=20)
    priority: int | None = Field(default=None, ge=1, le=10)

    @field_validator("name", "relationship_type")
    @classmethod
    def clean_text(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = " ".join(v.strip().split())
        if len(cleaned) < 2:
            raise ValueError("Field must be at least 2 characters.")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return validate_phone(v)


class EmergencyContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    relationship_type: str
    mobile_number: str
    priority: int
    created_at: datetime
    updated_at: datetime
