
import hmac
from datetime import datetime, timezone

import jwt

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.auth import AuthSession
from app.models.student import Student


ACCESS_COOKIE = "roomera_access"
CSRF_COOKIE = "roomera_csrf"


def get_current_student(
    request: Request,
    db: Session = Depends(get_db),
) -> Student:
    token = request.cookies.get(ACCESS_COOKIE)

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=["HS256"],
            issuer=settings.jwt_issuer,
            audience=settings.jwt_audience,
        )

        student_id = int(payload["sub"])
        session_id = payload["sid"]

    except (
        jwt.InvalidTokenError,
        KeyError,
        TypeError,
        ValueError,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session.",
        )

    # Fetch the student and active session in one database query.
    now = datetime.now(timezone.utc)

    row = db.execute(
        select(Student, AuthSession)
        .join(
            AuthSession,
            AuthSession.student_id == Student.id,
        )
        .where(
            AuthSession.id == session_id,
            AuthSession.student_id == student_id,
            AuthSession.revoked_at.is_(None),
            AuthSession.expires_at > now,
            AuthSession.absolute_expires_at > now,
            Student.is_active.is_(True),
        )
    ).first()

    if row is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired, revoked or inactive.",
        )

    student, auth_session = row

    # Verify CSRF protection for state-changing requests.
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        csrf_cookie = request.cookies.get(CSRF_COOKIE)
        csrf_header = request.headers.get("X-CSRF-Token")

        if not csrf_cookie or not csrf_header:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF verification failed.",
            )

        if not hmac.compare_digest(csrf_cookie, csrf_header):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF verification failed.",
            )

        expected_hash = hmac.new(
            settings.secret_key.encode("utf-8"),
            csrf_cookie.encode("utf-8"),
            "sha256",
        ).hexdigest()

        if not hmac.compare_digest(
            expected_hash,
            auth_session.csrf_token_hash,
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF verification failed.",
            )

    return student
