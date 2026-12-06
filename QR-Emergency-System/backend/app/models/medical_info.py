from datetime import date, datetime, timezone

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class MedicalInfo(Base):
    """Personal emergency & medical details plus explicit per-field sharing consent."""

    __tablename__ = "medical_info"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )

    profile_photo_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True)
    gender: Mapped[str | None] = mapped_column(String(30), nullable=True)
    blood_group: Mapped[str | None] = mapped_column(String(10), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    allergies: Mapped[str | None] = mapped_column(Text, nullable=True)
    medical_conditions: Mapped[str | None] = mapped_column(Text, nullable=True)
    medical_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Granular consent controls (never expose private fields without user consent)
    consent_show_photo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_age: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_gender: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_show_mobile: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_show_blood_group: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_address: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    consent_show_city_state: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_allergies: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_conditions: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_notes: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    consent_show_contacts: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )

    user = relationship("User", back_populates="medical_info")
