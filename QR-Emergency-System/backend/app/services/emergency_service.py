from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.emergency_contact import EmergencyContact
from app.models.medical_info import MedicalInfo
from app.models.qr_code import QRCode
from app.models.user import User
from app.schemas.medical import (
    HelplineItem,
    ProfileResponse,
    PublicEmergencyContact,
    PublicEmergencyProfileResponse,
)
from app.utils.validators import calculate_age


INDIA_EMERGENCY_HELPLINES: list[HelplineItem] = [
    HelplineItem(
        name="National Emergency Response (ERSS)",
        number="112",
        category="All Emergencies",
        description="Unified pan-India emergency number for police, fire, and ambulance assistance.",
        verified=True,
    ),
    HelplineItem(
        name="Ambulance Emergency Service",
        number="108",
        category="Ambulance",
        description="Emergency medical ambulance service (verify local state availability).",
        verified=True,
    ),
    HelplineItem(
        name="Police Emergency",
        number="100",
        category="Police",
        description="Direct police control room helpline in India.",
        verified=True,
    ),
    HelplineItem(
        name="Fire & Rescue Services",
        number="101",
        category="Fire",
        description="Emergency fire brigade and rescue helpline.",
        verified=True,
    ),
    HelplineItem(
        name="Medical / Pregnancy Ambulance",
        number="102",
        category="Ambulance",
        description="Government medical transport service in supported regions (verify locally).",
        verified=True,
    ),
    HelplineItem(
        name="Women Helpline",
        number="1091",
        category="Safety",
        description="24x7 women safety and distress police helpline.",
        verified=True,
    ),
    HelplineItem(
        name="Childline Emergency",
        number="1098",
        category="Safety",
        description="National 24-hour emergency outreach service for children in distress.",
        verified=True,
    ),
]


def get_helplines() -> list[HelplineItem]:
    return INDIA_EMERGENCY_HELPLINES


def calculate_profile_completion(
    user: User,
    medical: MedicalInfo | None,
    contacts_count: int,
) -> int:
    checks = [
        bool(user.full_name),
        bool(user.mobile_number),
        bool(medical and medical.date_of_birth),
        bool(medical and medical.blood_group),
        bool(medical and medical.city),
        bool(medical and medical.state),
        bool(medical and medical.allergies),
        bool(medical and medical.profile_photo_path),
        contacts_count > 0,
    ]
    completed = sum(1 for item in checks if item)
    return round((completed / len(checks)) * 100)


def build_profile_response(
    user: User,
    medical: MedicalInfo | None,
    contacts_count: int,
) -> ProfileResponse:
    photo_url = (
        f"/api/users/photo/{medical.profile_photo_path}"
        if medical and medical.profile_photo_path
        else None
    )
    return ProfileResponse(
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        mobile_number=user.mobile_number,
        profile_photo_url=photo_url,
        date_of_birth=medical.date_of_birth if medical else None,
        age=calculate_age(medical.date_of_birth) if medical else None,
        gender=medical.gender if medical else None,
        blood_group=medical.blood_group if medical else None,
        address=medical.address if medical else None,
        city=medical.city if medical else None,
        state=medical.state if medical else None,
        allergies=medical.allergies if medical else None,
        medical_conditions=medical.medical_conditions if medical else None,
        medical_notes=medical.medical_notes if medical else None,
        consent_show_photo=medical.consent_show_photo if medical else True,
        consent_show_age=medical.consent_show_age if medical else True,
        consent_show_gender=medical.consent_show_gender if medical else False,
        consent_show_mobile=medical.consent_show_mobile if medical else False,
        consent_show_blood_group=medical.consent_show_blood_group if medical else True,
        consent_show_address=medical.consent_show_address if medical else False,
        consent_show_city_state=medical.consent_show_city_state if medical else True,
        consent_show_allergies=medical.consent_show_allergies if medical else True,
        consent_show_conditions=medical.consent_show_conditions if medical else True,
        consent_show_notes=medical.consent_show_notes if medical else True,
        consent_show_contacts=medical.consent_show_contacts if medical else True,
        profile_completion_percentage=calculate_profile_completion(user, medical, contacts_count),
        updated_at=medical.updated_at if medical else user.updated_at,
    )


def resolve_emergency_profile(db: Session, token: str) -> tuple[QRCode, PublicEmergencyProfileResponse]:
    qr = db.query(QRCode).filter(QRCode.token == token).first()
    if not qr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid QR code. No emergency profile matches this identifier.",
        )

    if qr.status == "revoked":
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This QR code is no longer valid because a newer QR code was generated by the user.",
        )

    if qr.status != "active":
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This QR code has been deactivated and can no longer be used.",
        )

    now = datetime.now(timezone.utc)
    if qr.expires_at is not None:
        exp = qr.expires_at
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp < now:
            raise HTTPException(
                status_code=status.HTTP_410_GONE,
                detail="This QR code has expired.",
            )

    user = db.query(User).filter(User.id == qr.user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This emergency profile is currently unavailable.",
        )

    medical = db.query(MedicalInfo).filter(MedicalInfo.user_id == user.id).first()
    contacts = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == user.id)
        .order_by(EmergencyContact.priority.asc(), EmergencyContact.id.asc())
        .all()
    )

    # Update scan telemetry
    qr.scan_count = (qr.scan_count or 0) + 1
    qr.last_scanned_at = now
    db.commit()

    # Apply consent-based filtering strictly
    show_photo = medical.consent_show_photo if medical else True
    show_age = medical.consent_show_age if medical else True
    show_gender = medical.consent_show_gender if medical else False
    show_mobile = medical.consent_show_mobile if medical else False
    show_blood = medical.consent_show_blood_group if medical else True
    show_address = medical.consent_show_address if medical else False
    show_city_state = medical.consent_show_city_state if medical else True
    show_allergies = medical.consent_show_allergies if medical else True
    show_conditions = medical.consent_show_conditions if medical else True
    show_notes = medical.consent_show_notes if medical else True
    show_contacts = medical.consent_show_contacts if medical else True

    photo_url = (
        f"/api/users/photo/{medical.profile_photo_path}"
        if (medical and medical.profile_photo_path and show_photo)
        else None
    )

    public_contacts = (
        [
            PublicEmergencyContact(
                id=c.id,
                name=c.name,
                relationship_type=c.relationship_type,
                mobile_number=c.mobile_number,
                priority=c.priority,
            )
            for c in contacts
        ]
        if show_contacts
        else []
    )

    response = PublicEmergencyProfileResponse(
        token_status="active",
        full_name=user.full_name,
        profile_photo_url=photo_url,
        age=calculate_age(medical.date_of_birth) if (medical and show_age) else None,
        gender=medical.gender if (medical and show_gender) else None,
        mobile_number=user.mobile_number if show_mobile else None,
        blood_group=medical.blood_group if (medical and show_blood) else None,
        address=medical.address if (medical and show_address) else None,
        city=medical.city if (medical and show_city_state) else None,
        state=medical.state if (medical and show_city_state) else None,
        allergies=medical.allergies if (medical and show_allergies) else None,
        medical_conditions=medical.medical_conditions if (medical and show_conditions) else None,
        medical_notes=medical.medical_notes if (medical and show_notes) else None,
        emergency_contacts=public_contacts,
        helplines=get_helplines(),
        last_updated=medical.updated_at if medical else user.updated_at,
    )
    return qr, response
