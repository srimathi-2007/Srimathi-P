from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.security import (
    create_access_token,
    get_current_user_required,
    hash_password,
    verify_password,
)
from backend.app.database.connection import get_db
from backend.app.database.models import ActivityLog, User
from backend.app.database.schemas import (
    AuthTokenResponse,
    UserLoginRequest,
    UserProfileUpdate,
    UserRegisterRequest,
    UserResponse,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.get("/status")
def auth_status(db: Session = Depends(get_db)):
    user_count = db.query(User).count()
    return {"has_users": user_count > 0, "user_count": user_count}


@router.post("/register", response_model=AuthTokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )
    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        role=payload.role.strip() or "ML Engineer",
        organization=payload.organization.strip() or "StrataML Labs",
    )
    db.add(user)
    db.flush()
    db.add(
        ActivityLog(
            user_id=user.id,
            action="User Registered",
            entity_type="user",
            entity_id=str(user.id),
            level="INFO",
            details=f"Registered account for {user.email}",
        )
    )
    db.commit()
    db.refresh(user)
    token = create_access_token(str(user.id), {"email": user.email, "role": user.role})
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.post("/login", response_model=AuthTokenResponse)
def login(payload: UserLoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    token = create_access_token(str(user.id), {"email": user.email, "role": user.role})
    db.add(
        ActivityLog(
            user_id=user.id,
            action="User Signed In",
            entity_type="user",
            entity_id=str(user.id),
            level="INFO",
            details=f"{user.email} signed in",
        )
    )
    db.commit()
    return AuthTokenResponse(access_token=token, user=UserResponse.model_validate(user))


@router.get("/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user_required)):
    return UserResponse.model_validate(current_user)


@router.put("/profile", response_model=UserResponse)
def update_profile(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user_required),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.role is not None:
        current_user.role = payload.role.strip()
    if payload.organization is not None:
        current_user.organization = payload.organization.strip()
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)
