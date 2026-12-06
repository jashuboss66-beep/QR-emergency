from io import BytesIO
from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from fastapi.responses import FileResponse
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import get_current_user
from app.models.emergency_contact import EmergencyContact
from app.models.medical_info import MedicalInfo
from app.models.user import User
from app.schemas.medical import ProfileResponse, ProfileUpdateRequest
from app.services.audit_service import record_audit_log
from app.services.emergency_service import build_profile_response
from app.utils.rate_limiter import get_client_ip

router = APIRouter(prefix="/api/users", tags=["User Profile"])

ALLOWED_PHOTO_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def _get_or_create_medical(db: Session, user_id: int) -> MedicalInfo:
    medical = db.query(MedicalInfo).filter(MedicalInfo.user_id == user_id).first()
    if not medical:
        medical = MedicalInfo(user_id=user_id)
        db.add(medical)
        db.commit()
        db.refresh(medical)
    return medical


@router.get("/profile", response_model=ProfileResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medical = _get_or_create_medical(db, current_user.id)
    contacts_count = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == current_user.id)
        .count()
    )
    return build_profile_response(current_user, medical, contacts_count)


@router.put("/profile", response_model=ProfileResponse)
def update_my_profile(
    payload: ProfileUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.mobile_number is not None:
        current_user.mobile_number = payload.mobile_number

    medical = _get_or_create_medical(db, current_user.id)
    medical.date_of_birth = payload.date_of_birth
    medical.gender = payload.gender.strip() if payload.gender else None
    medical.blood_group = payload.blood_group
    medical.address = payload.address.strip() if payload.address else None
    medical.city = payload.city.strip() if payload.city else None
    medical.state = payload.state.strip() if payload.state else None
    medical.allergies = payload.allergies.strip() if payload.allergies else None
    medical.medical_conditions = (
        payload.medical_conditions.strip() if payload.medical_conditions else None
    )
    medical.medical_notes = payload.medical_notes.strip() if payload.medical_notes else None

    medical.consent_show_photo = payload.consent_show_photo
    medical.consent_show_age = payload.consent_show_age
    medical.consent_show_gender = payload.consent_show_gender
    medical.consent_show_mobile = payload.consent_show_mobile
    medical.consent_show_blood_group = payload.consent_show_blood_group
    medical.consent_show_address = payload.consent_show_address
    medical.consent_show_city_state = payload.consent_show_city_state
    medical.consent_show_allergies = payload.consent_show_allergies
    medical.consent_show_conditions = payload.consent_show_conditions
    medical.consent_show_notes = payload.consent_show_notes
    medical.consent_show_contacts = payload.consent_show_contacts

    db.commit()
    db.refresh(current_user)
    db.refresh(medical)

    record_audit_log(
        db=db,
        action="PROFILE_UPDATE",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="medical_info",
        resource_id=str(medical.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )

    contacts_count = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == current_user.id)
        .count()
    )
    return build_profile_response(current_user, medical, contacts_count)


@router.post("/profile/photo", response_model=ProfileResponse)
async def upload_profile_photo(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    settings = get_settings()

    if file.content_type not in ALLOWED_PHOTO_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG, and WebP images are allowed.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(raw_bytes) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds the maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    # Verify image integrity and re-save safely (strips EXIF metadata)
    try:
        with Image.open(BytesIO(raw_bytes)) as img:
            img.verify()
        with Image.open(BytesIO(raw_bytes)) as img_clean:
            rgb_img = img_clean.convert("RGB")
            rgb_img.thumbnail((600, 600))
            filename = f"user_{current_user.id}_{uuid.uuid4().hex}.jpg"
            target_path = settings.UPLOAD_DIR / filename
            rgb_img.save(target_path, format="JPEG", quality=88)
    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or corrupted image file.",
        )

    medical = _get_or_create_medical(db, current_user.id)
    old_filename = medical.profile_photo_path
    medical.profile_photo_path = filename
    db.commit()
    db.refresh(medical)

    if old_filename:
        old_path = settings.UPLOAD_DIR / Path(old_filename).name
        if old_path.exists() and old_path.is_file():
            try:
                old_path.unlink()
            except OSError:
                pass

    record_audit_log(
        db=db,
        action="PROFILE_PHOTO_UPLOAD",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="medical_info",
        resource_id=str(medical.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )

    contacts_count = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == current_user.id)
        .count()
    )
    return build_profile_response(current_user, medical, contacts_count)


@router.get("/photo/{filename}")
def get_profile_photo(filename: str):
    settings = get_settings()
    safe_name = Path(filename).name
    if safe_name != filename or ".." in filename or "/" in filename or "\\" in filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename.")
    file_path = settings.UPLOAD_DIR / safe_name
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Photo not found.")
    return FileResponse(file_path, media_type="image/jpeg")
