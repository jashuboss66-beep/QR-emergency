from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models.audit_log import AuditLog
from app.models.qr_code import QRCode
from app.models.user import User
from app.schemas.user import AdminUserItem
from app.services.audit_service import record_audit_log
from app.services.qr_service import deactivate_qr_for_user, get_latest_qr
from app.utils.rate_limiter import get_client_ip

router = APIRouter(prefix="/api/admin", tags=["Administration"])


class AdminDeactivateQRRequest(BaseModel):
    reason: str = Field(
        default="Deactivated by administrator due to report/security review",
        min_length=3,
        max_length=255,
    )


@router.get("/stats")
def get_admin_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    active_users = db.query(func.count(User.id)).filter(User.is_active.is_(True)).scalar() or 0
    total_qrs = db.query(func.count(QRCode.id)).scalar() or 0
    active_qrs = db.query(func.count(QRCode.id)).filter(QRCode.status == "active").scalar() or 0
    deactivated_qrs = (
        db.query(func.count(QRCode.id)).filter(QRCode.status != "active").scalar() or 0
    )
    total_scans = db.query(func.coalesce(func.sum(QRCode.scan_count), 0)).scalar() or 0
    total_audit_events = db.query(func.count(AuditLog.id)).scalar() or 0

    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": total_users - active_users,
        "total_qr_codes": total_qrs,
        "active_qr_codes": active_qrs,
        "inactive_qr_codes": deactivated_qrs,
        "total_qr_scans": int(total_scans),
        "total_audit_events": total_audit_events,
        "system_health": "healthy",
    }


@router.get("/users", response_model=list[AdminUserItem])
def list_users_for_admin(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Return user account & QR status summaries only — never private medical data."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    items: list[AdminUserItem] = []
    for u in users:
        latest_qr = get_latest_qr(db, u.id)
        total_user_scans = (
            db.query(func.coalesce(func.sum(QRCode.scan_count), 0))
            .filter(QRCode.user_id == u.id)
            .scalar()
            or 0
        )
        items.append(
            AdminUserItem(
                id=u.id,
                full_name=u.full_name,
                email=u.email,
                mobile_number=u.mobile_number,
                role=u.role,
                is_active=u.is_active,
                created_at=u.created_at,
                qr_status=latest_qr.status if latest_qr else "none",
                qr_scan_count=int(total_user_scans),
            )
        )
    return items


@router.post("/users/{user_id}/toggle-active")
def toggle_user_active_status(
    user_id: int,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own account.",
        )
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    target.is_active = not target.is_active
    db.commit()
    db.refresh(target)

    record_audit_log(
        db=db,
        action="ADMIN_USER_TOGGLE",
        user_id=target.id,
        actor_user_id=admin.id,
        resource_type="user",
        resource_id=str(target.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        details=f"Account set to is_active={target.is_active}",
    )
    return {"id": target.id, "is_active": target.is_active}


@router.post("/qr/{user_id}/deactivate")
def admin_deactivate_user_qr(
    user_id: int,
    payload: AdminDeactivateQRRequest,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    qr = deactivate_qr_for_user(db, user_id, reason=payload.reason)
    if not qr:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User has no active QR code to deactivate.",
        )

    record_audit_log(
        db=db,
        action="ADMIN_QR_DEACTIVATE",
        user_id=user_id,
        actor_user_id=admin.id,
        resource_type="qr_code",
        resource_id=str(qr.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        details=payload.reason,
    )
    return {"message": "User QR code deactivated.", "qr_status": qr.status}


@router.get("/audit-logs")
def list_audit_logs(
    limit: int = 50,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    safe_limit = min(max(limit, 1), 200)
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(safe_limit).all()
    return [
        {
            "id": log.id,
            "user_id": log.user_id,
            "actor_user_id": log.actor_user_id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "ip_address": log.ip_address,
            "details": log.details,
            "created_at": log.created_at,
        }
        for log in logs
    ]
