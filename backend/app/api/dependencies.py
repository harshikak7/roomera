
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models.student import Student


def get_current_student(
    x_demo_student_code: str | None = Header(
        default=None,
        alias="X-Demo-Student-Code",
    ),
    db: Session = Depends(get_db),
) -> Student:
    # This temporary authentication method must never run in production.
    if (
        settings.environment.lower() != "development"
        or not settings.otp_dev_mode
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Development authentication is disabled.",
        )

    if not x_demo_student_code:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing X-Demo-Student-Code header.",
        )

    student = db.scalar(
        select(Student).where(
            Student.student_code == x_demo_student_code.strip().upper()
        )
    )

    if student is None or not student.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Student not found or inactive.",
        )

    return student
