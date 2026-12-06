from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.medical import HelplineItem, PublicEmergencyProfileResponse
from app.services.audit_service import record_audit_log
from app.services.emergency_service import get_helplines, resolve_emergency_profile
from app.utils.rate_limiter import get_client_ip, rate_limit_public

router = APIRouter(prefix="/api/emergency", tags=["Public Emergency Profile"])


@router.get("/helplines", response_model=list[HelplineItem])
def list_emergency_helplines():
    return get_helplines()


@router.get(
    "/{token}",
    response_model=PublicEmergencyProfileResponse,
    dependencies=[Depends(rate_limit_public)],
)
def get_public_emergency_profile(
    token: str,
    request: Request,
    db: Session = Depends(get_db),
):
    qr, profile = resolve_emergency_profile(db, token)
    record_audit_log(
        db=db,
        action="EMERGENCY_PROFILE_VIEW",
        user_id=qr.user_id,
        actor_user_id=None,
        resource_type="qr_code",
        resource_id=str(qr.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        details="Public emergency profile accessed via QR token",
    )
    return profile
