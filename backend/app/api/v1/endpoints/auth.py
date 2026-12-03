import hashlib
import hmac
import logging
import secrets
import uuid

from datetime import datetime, timedelta, timezone

import jwt

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
    status,
)
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from app.api.dependencies import get_current_student
from app.core.config import settings
from app.db.session import get_db
from app.models.auth import AuthSession, OtpChallenge
from app.models.student import Student
from app.schemas.auth import (
    AuthMessageResponse,
    AuthStudentResponse,
    RequestOtpPayload,
    VerifyOtpPayload,
)
from app.services.email import send_otp_email


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])

ACCESS_COOKIE = "roomera_access"
REFRESH_COOKIE = "roomera_refresh"
CSRF_COOKIE = "roomera_csrf"


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def hash_secret(value: str) -> str:
    return hmac.new(
        settings.secret_key.encode("utf-8"),
        value.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


def create_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def create_refresh_token(session_id: str) -> tuple[str, str]:
    secret = secrets.token_urlsafe(48)
    token = f"{session_id}.{secret}"
    return token, hash_secret(secret)


def parse_refresh_token(token: str) -> tuple[str, str] | None:
    try:
        session_id, secret = token.split(".", 1)

        # Validate the session ID format before querying the database.
        uuid.UUID(session_id)

        if len(secret) < 40:
            return None

        return session_id, secret
    except (ValueError, AttributeError):
        return None


def create_csrf_token() -> tuple[str, str]:
    token = secrets.token_urlsafe(32)
    return token, hash_secret(token)


def create_access_token(student_id: int, session_id: str) -> str:
    now = utc_now()

    payload = {
        "sub": str(student_id),
        "sid": session_id,
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "iat": now,
        "exp": now + timedelta(
            minutes=settings.access_token_minutes
        ),
        "jti": str(uuid.uuid4()),
    }

    return jwt.encode(
        payload,
        settings.secret_key,
        algorithm="HS256",
    )


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    csrf_token: str,
) -> None:
    secure = settings.cookie_secure
    same_site = settings.cookie_samesite

    response.set_cookie(
        key=ACCESS_COOKIE,
        value=access_token,
        httponly=True,
        secure=secure,
        samesite=same_site,
        max_age=settings.access_token_minutes * 60,
        path="/",
    )

    response.set_cookie(
        key=REFRESH_COOKIE,
        value=refresh_token,
        httponly=True,
        secure=secure,
        samesite=same_site,
        max_age=settings.refresh_idle_days * 86400,
        path="/api/v1/auth",
    )

    # This cookie is readable by frontend JavaScript.
    # It is not an authentication token.
    response.set_cookie(
        key=CSRF_COOKIE,
        value=csrf_token,
        httponly=False,
        secure=secure,
        samesite=same_site,
        max_age=settings.refresh_idle_days * 86400,
        path="/",
    )


def clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(
        ACCESS_COOKIE,
        path="/",
        secure=settings.cookie_secure,
        httponly=True,
        samesite=settings.cookie_samesite,
    )

    response.delete_cookie(
        REFRESH_COOKIE,
        path="/api/v1/auth",
        secure=settings.cookie_secure,
        httponly=True,
        samesite=settings.cookie_samesite,
    )

    response.delete_cookie(
        CSRF_COOKIE,
        path="/",
        secure=settings.cookie_secure,
        httponly=False,
        samesite=settings.cookie_samesite,
    )


def get_request_ip_hash(request: Request) -> str:
    # Do not trust arbitrary X-Forwarded-For headers.
    ip = request.client.host if request.client else "unknown"
    return hash_secret(ip)


def verify_csrf(
    request: Request,
    session: AuthSession,
) -> None:
    cookie_value = request.cookies.get(CSRF_COOKIE)
    header_value = request.headers.get("X-CSRF-Token")

    if not cookie_value or not header_value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF verification failed.",
        )

    if not hmac.compare_digest(cookie_value, header_value):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF verification failed.",
        )

    if not hmac.compare_digest(
        hash_secret(cookie_value),
        session.csrf_token_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF verification failed.",
        )


@router.post(
    "/request-otp",
    response_model=AuthMessageResponse,
)
async def request_otp(
    payload: RequestOtpPayload,
    request: Request,
    db: Session = Depends(get_db),
):
    email = str(payload.email).strip().lower()
    now = utc_now()
    ip_hash = get_request_ip_hash(request)

    # Persistent rate limits: per email and per IP.
    window_start = now - timedelta(minutes=15)

    email_requests = db.scalar(
        select(func.count())
        .select_from(OtpChallenge)
        .where(
            OtpChallenge.email == email,
            OtpChallenge.created_at >= window_start,
        )
    )

    ip_requests = db.scalar(
        select(func.count())
        .select_from(OtpChallenge)
        .where(
            OtpChallenge.request_ip_hash == ip_hash,
            OtpChallenge.created_at >= window_start,
        )
    )

    latest_challenge = db.scalar(
        select(OtpChallenge)
        .where(OtpChallenge.email == email)
        .order_by(OtpChallenge.created_at.desc())
        .limit(1)
    )

    if latest_challenge and now < latest_challenge.resend_after:
        raise HTTPException(
            status_code=429,
            detail="Please wait before requesting another code.",
        )

    if (email_requests or 0) >= 3 or (ip_requests or 0) >= 10:
        raise HTTPException(
            status_code=429,
            detail="Too many OTP requests. Try again later.",
        )

    student = db.scalar(
        select(Student).where(
            func.lower(Student.institutional_email) == email,
            Student.is_active.is_(True),
        )
    )

    challenge_id = str(uuid.uuid4())
    otp = create_otp()

    challenge = OtpChallenge(
        id=challenge_id,
        email=email,
        student_id=student.id if student else None,
        code_hash=hash_secret(f"{challenge_id}:{otp}"),
        request_ip_hash=ip_hash,
        attempts=0,
        expires_at=now + timedelta(minutes=5),
        resend_after=now + timedelta(seconds=60),
    )

    db.add(challenge)

    # Unknown emails receive the same HTTP response.
    # No email is sent unless the roster contains the address.
    if student:
        try:
            await run_in_threadpool(send_otp_email, email, otp)
        except Exception:
            db.rollback()
            logger.exception("Roomera OTP email delivery failed.")
            raise HTTPException(
                status_code=503,
                detail="Email delivery is temporarily unavailable.",
            )

    db.commit()

    return AuthMessageResponse(
        message=(
            "If the email is registered and active, "
            "a verification code has been sent."
        ),
        challenge_id=challenge_id,
    )


@router.post(
    "/verify-otp",
    response_model=AuthStudentResponse,
)
def verify_otp(
    payload: VerifyOtpPayload,
    response: Response,
    request: Request,
    db: Session = Depends(get_db),
):
    challenge = db.scalar(
        select(OtpChallenge)
        .where(OtpChallenge.id == payload.challenge_id)
        .with_for_update()
    )

    now = utc_now()

    if (
        challenge is None
        or challenge.consumed_at is not None
        or challenge.expires_at <= now
        or challenge.attempts >= 5
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code.",
        )

    challenge.attempts += 1

    submitted_hash = hash_secret(
        f"{challenge.id}:{payload.otp}"
    )

    is_valid = hmac.compare_digest(
        submitted_hash,
        challenge.code_hash,
    )

    if not is_valid or challenge.student_id is None:
        if challenge.attempts >= 5:
            challenge.consumed_at = now

        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code.",
        )

    student = db.get(Student, challenge.student_id)

    if student is None or not student.is_active:
        challenge.consumed_at = now
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code.",
        )

    # The challenge is single-use.
    challenge.consumed_at = now

    session_id = str(uuid.uuid4())

    refresh_token, refresh_hash = create_refresh_token(session_id)
    csrf_token, csrf_hash = create_csrf_token()

    auth_session = AuthSession(
        id=session_id,
        student_id=student.id,
        refresh_token_hash=refresh_hash,
        csrf_token_hash=csrf_hash,
        expires_at=now + timedelta(
            days=settings.refresh_idle_days
        ),
        absolute_expires_at=now + timedelta(
            days=settings.refresh_absolute_days
        ),
        last_used_at=now,
        user_agent=request.headers.get("user-agent", "")[:500],
    )

    db.add(auth_session)
    db.commit()

    access_token = create_access_token(student.id, session_id)

    set_auth_cookies(
        response,
        access_token,
        refresh_token,
        csrf_token,
    )

    return AuthStudentResponse(
        student_code=student.student_code,
        full_name=student.full_name,
        institutional_email=student.institutional_email,
    )


@router.post("/refresh")
def refresh_session(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    raw_token = request.cookies.get(REFRESH_COOKIE)

    parsed = parse_refresh_token(raw_token or "")

    if parsed is None:
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please sign in again.",
        )

    session_id, secret = parsed

    auth_session = db.scalar(
        select(AuthSession)
        .where(AuthSession.id == session_id)
        .with_for_update()
    )

    now = utc_now()

    if (
        auth_session is None
        or auth_session.revoked_at is not None
        or auth_session.expires_at <= now
        or auth_session.absolute_expires_at <= now
    ):
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please sign in again.",
        )

    verify_csrf(request, auth_session)

    submitted_hash = hash_secret(secret)

    if not hmac.compare_digest(
        submitted_hash,
        auth_session.refresh_token_hash,
    ):
        # A previously rotated token has been reused.
        # Revoke the affected session.
        auth_session.revoked_at = now
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Session invalidated. Please sign in again.",
        )

    student = db.get(Student, auth_session.student_id)

    if student is None or not student.is_active:
        auth_session.revoked_at = now
        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Student account is inactive.",
        )

    new_refresh_token, new_refresh_hash = create_refresh_token(
        auth_session.id
    )
    new_csrf_token, new_csrf_hash = create_csrf_token()

    auth_session.refresh_token_hash = new_refresh_hash
    auth_session.csrf_token_hash = new_csrf_hash
    auth_session.expires_at = min(
        now + timedelta(days=settings.refresh_idle_days),
        auth_session.absolute_expires_at,
    )
    auth_session.last_used_at = now

    db.commit()

    access_token = create_access_token(
        student.id,
        auth_session.id,
    )

    set_auth_cookies(
        response,
        access_token,
        new_refresh_token,
        new_csrf_token,
    )

    return {"message": "Session refreshed."}


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    raw_token = request.cookies.get(REFRESH_COOKIE)
    parsed = parse_refresh_token(raw_token or "")

    if parsed:
        session_id, secret = parsed

        auth_session = db.scalar(
            select(AuthSession)
            .where(AuthSession.id == session_id)
            .with_for_update()
        )

        if auth_session and auth_session.revoked_at is None:
            verify_csrf(request, auth_session)

            submitted_hash = hash_secret(secret)

            if hmac.compare_digest(
                submitted_hash,
                auth_session.refresh_token_hash,
            ):
                auth_session.revoked_at = utc_now()
                db.commit()

    clear_auth_cookies(response)
    return response


@router.get("/me", response_model=AuthStudentResponse)
def get_authenticated_student(
    student: Student = Depends(get_current_student),
):
    return AuthStudentResponse(
        student_code=student.student_code,
        full_name=student.full_name,
        institutional_email=student.institutional_email,
    )
