from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.qr_code import QRCode
from app.models.user import User
from app.schemas.qr import QRCodeResponse
from app.services.audit_service import record_audit_log
from app.services.qr_service import (
    build_emergency_qr_url,
    deactivate_qr_for_user,
    ensure_qr_image_file,
    generate_qr_for_user,
    get_active_qr,
    get_latest_qr,
    get_qr_image_base64,
)
from app.utils.rate_limiter import get_client_ip

router = APIRouter(prefix="/api/qr", tags=["QR Management"])


def _to_qr_response(qr: QRCode) -> QRCodeResponse:
    return QRCodeResponse(
        id=qr.id,
        token=qr.token,
        qr_url=build_emergency_qr_url(qr.token),
        status=qr.status,
        scan_count=qr.scan_count,
        last_scanned_at=qr.last_scanned_at,
        created_at=qr.created_at,
        deactivated_at=qr.deactivated_at,
        deactivated_reason=qr.deactivated_reason,
        download_endpoint="/api/qr/download",
        image_base64=get_qr_image_base64(qr) if qr.status == "active" else None,
    )


@router.post("/generate", response_model=QRCodeResponse)
def generate_qr(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    qr = generate_qr_for_user(db, current_user, regenerate=False)
    record_audit_log(
        db=db,
        action="QR_GENERATE",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="qr_code",
        resource_id=str(qr.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )
    return _to_qr_response(qr)


@router.get("/my-code", response_model=QRCodeResponse)
def get_my_qr_code(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    qr = get_latest_qr(db, current_user.id)
    if not qr:
        qr = generate_qr_for_user(db, current_user, regenerate=False)
    return _to_qr_response(qr)


@router.post("/regenerate", response_model=QRCodeResponse)
def regenerate_qr(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    qr = generate_qr_for_user(db, current_user, regenerate=True)
    record_audit_log(
        db=db,
        action="QR_REGENERATE",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="qr_code",
        resource_id=str(qr.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        details="Previous active QR codes revoked; new QR generated",
    )
    return _to_qr_response(qr)


@router.post("/deactivate", response_model=QRCodeResponse)
def deactivate_qr(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    qr = deactivate_qr_for_user(db, current_user.id, reason="Deactivated by user")
    if not qr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active QR code found to deactivate.",
        )
    record_audit_log(
        db=db,
        action="QR_DEACTIVATE",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="qr_code",
        resource_id=str(qr.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )
    return _to_qr_response(qr)


@router.get("/download")
def download_qr_png(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    qr = get_active_qr(db, current_user.id)
    if not qr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active QR code available for download. Please generate or reactivate your QR code.",
        )
    file_path = ensure_qr_image_file(qr)
    db.commit()
    return FileResponse(
        path=file_path,
        media_type="image/png",
        filename=f"emergency-qr-{current_user.id}.png",
    )
