from datetime import datetime, timezone

import jwt

from fastapi import WebSocket

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.auth import AuthSession
from app.models.student import Student


ACCESS_COOKIE = "roomera_access"


def authenticate_websocket(
    websocket: WebSocket,
    db: Session,
) -> Student | None:

    token = websocket.cookies.get(ACCESS_COOKIE)

    if not token:
        return None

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
        return None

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
        return None

    return row[0]


def valid_websocket_origin(websocket: WebSocket) -> bool:
    origin = websocket.headers.get("origin")

    if not origin:
        return False

    allowed_origins = settings.cors_origins

    return origin.rstrip("/") in {
        item.rstrip("/") for item in allowed_origins
    }