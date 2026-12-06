from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.medical_info import MedicalInfo
from app.models.user import User
from app.schemas.user import AuthTokenResponse, UserLoginRequest, UserRegisterRequest, UserResponse
from app.services.audit_service import record_audit_log
from app.services.qr_service import generate_qr_for_user
from app.utils.rate_limiter import get_client_ip, rate_limit_auth
from app.utils.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit_auth)],
)
def register_user(
    payload: UserRegisterRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address is already registered.",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        mobile_number=payload.mobile_number,
        password_hash=hash_password(payload.password),
        role="user",
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create default empty medical profile and initial secure QR code
    medical = MedicalInfo(user_id=user.id)
    db.add(medical)
    db.commit()
    generate_qr_for_user(db, user, regenerate=False)

    record_audit_log(
        db=db,
        action="USER_REGISTER",
        user_id=user.id,
        actor_user_id=user.id,
        resource_type="user",
        resource_id=str(user.id),
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
        details="User registered and initial QR generated",
    )

    token = create_access_token(user_id=user.id, email=user.email, role=user.role)
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post(
    "/login",
    response_model=AuthTokenResponse,
    dependencies=[Depends(rate_limit_auth)],
)
def login_user(
    payload: UserLoginRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        record_audit_log(
            db=db,
            action="LOGIN_FAILED",
            user_id=user.id if user else None,
            resource_type="auth",
            ip_address=get_client_ip(request),
            user_agent=request.headers.get("User-Agent"),
            details=f"Failed login attempt for {payload.email}",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Contact an administrator.",
        )

    record_audit_log(
        db=db,
        action="USER_LOGIN",
        user_id=user.id,
        actor_user_id=user.id,
        resource_type="auth",
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )

    token = create_access_token(user_id=user.id, email=user.email, role=user.role)
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.post("/logout")
def logout_user(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record_audit_log(
        db=db,
        action="USER_LOGOUT",
        user_id=current_user.id,
        actor_user_id=current_user.id,
        resource_type="auth",
        ip_address=get_client_ip(request),
        user_agent=request.headers.get("User-Agent"),
    )
    return {"message": "Logged out successfully."}
