import base64
import hashlib
import hmac
import json
import os
import time
from typing import Optional

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, SystemSetting, User
from ..schemas import (
    ChangePasswordRequest,
    LoginRequest,
    LoginResponse,
    ProfileUpdateRequest,
    UserOut,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

_TOKEN_SECRET = os.environ.get("ADB_AUTH_SECRET", "asahimas-databank-dev-secret-2026").encode("utf-8")
_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


def hash_password(password: str, salt: Optional[bytes] = None) -> str:
    """Hash a password with PBKDF2-HMAC-SHA256 using a random 16-byte salt."""
    salt_bytes = salt or os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_bytes, 100_000)
    return f"{salt_bytes.hex()}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored salt$digest string."""
    try:
        salt_hex, digest_hex = stored_hash.split("$", 1)
        salt_bytes = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
    except (ValueError, TypeError):
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_bytes, 100_000)
    return hmac.compare_digest(actual, expected)


def _b64_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64_decode(val: str) -> bytes:
    padding = "=" * (-len(val) % 4)
    return base64.urlsafe_b64decode(val + padding)


def _create_token(user: User) -> str:
    payload = {
        "uid": user.id,
        "sub": user.username,
        "exp": int(time.time()) + _TOKEN_TTL_SECONDS,
    }
    payload_b64 = _b64_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = hmac.new(_TOKEN_SECRET, payload_b64.encode("ascii"), hashlib.sha256).digest()
    return f"{payload_b64}.{_b64_encode(sig)}"


def _decode_token(token: str) -> Optional[dict]:
    try:
        payload_b64, sig_b64 = token.split(".", 1)
        expected_sig = hmac.new(_TOKEN_SECRET, payload_b64.encode("ascii"), hashlib.sha256).digest()
        actual_sig = _b64_decode(sig_b64)
        if not hmac.compare_digest(actual_sig, expected_sig):
            return None
        payload = json.loads(_b64_decode(payload_b64).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def _resolve_user_from_header(authorization: Optional[str], db: Session) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header.",
        )
    token = authorization.split(" ", 1)[1].strip()
    claims = _decode_token(token)
    if not claims:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
        )
    user = db.query(User).filter(User.id == claims.get("uid")).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive.",
        )
    return user


def require_current_user(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    return _resolve_user_from_header(authorization, db)


def require_admin(user: User = Depends(require_current_user)) -> User:
    if (user.access_level or "").lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required.",
        )
    return user


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate a plant user and return a signed bearer token."""
    user = db.query(User).filter(User.username == payload.username.strip()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been suspended by an administrator.",
        )
    maint = db.query(SystemSetting).filter(SystemSetting.key == "maintenance_mode").first()
    if maint and maint.value.lower() == "true" and (user.access_level or "").lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="System is currently in Maintenance Mode. Only Administrators can sign in.",
        )
    user.last_login_at = datetime.now(timezone.utc)
    db.add(
        AuditLog(
            actor_username=user.username,
            actor_name=user.full_name,
            action="USER_LOGIN",
            target=user.username,
            details=f"Signed in ({user.access_level})",
        )
    )
    db.commit()
    db.refresh(user)
    token = _create_token(user)
    return LoginResponse(access_token=token, token_type="bearer", user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_current_user(user: User = Depends(require_current_user)):
    """Return the authenticated user from the Authorization Bearer token."""
    return user


@router.put("/profile", response_model=UserOut)
def update_own_profile(
    payload: ProfileUpdateRequest,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
):
    """Allow any signed-in user to update their own display name, email, or phone."""
    if payload.full_name is not None:
        user.full_name = payload.full_name.strip()
    if payload.email is not None:
        user.email = payload.email.strip()
    if payload.phone is not None:
        user.phone = payload.phone.strip()
    db.commit()
    db.refresh(user)
    return user


@router.post("/change-password")
def change_own_password(
    payload: ChangePasswordRequest,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
):
    """Allow any signed-in user to change their own password."""
    if not verify_password(payload.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    user.password_hash = hash_password(payload.new_password)
    db.add(
        AuditLog(
            actor_username=user.username,
            actor_name=user.full_name,
            action="PASSWORD_CHANGED",
            target=user.username,
            details="User updated their own password.",
        )
    )
    db.commit()
    return {"status": "ok", "message": "Password updated successfully."}
