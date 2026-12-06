
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.registration import RegistrationRequest
from app.models.student import Student
from app.schemas.registration import (
    RegistrationRequestPayload,
    RegistrationRequestResponse,
)

router = APIRouter(prefix="/registration", tags=["Registration"])


@router.post(
    "/request-access",
    response_model=RegistrationRequestResponse,
    status_code=status.HTTP_201_CREATED,
)
def request_access(
    payload: RegistrationRequestPayload,
    db: Session = Depends(get_db),
):
    email = str(payload.institutional_email).strip().lower()
    student_code = payload.student_code.strip()

    existing_student = db.scalar(
        select(Student.id).where(
            (func.lower(Student.institutional_email) == email)
            | (func.lower(Student.student_code) == student_code.lower())
        )
    )

    if existing_student:
        raise HTTPException(
            status_code=409,
            detail="These details are already associated with a student account. Try signing in instead.",
        )

    existing_request = db.scalar(
        select(RegistrationRequest).where(
            RegistrationRequest.institutional_email == email,
            RegistrationRequest.status == "pending",
        )
    )

    if existing_request:
        raise HTTPException(
            status_code=409,
            detail="A request with this email is already awaiting review.",
        )

    registration = RegistrationRequest(
        full_name=payload.full_name.strip(),
        institutional_email=email,
        student_code=student_code,
        course=payload.course.strip(),
        academic_year=payload.academic_year,
        message=payload.message.strip() if payload.message else None,
        status="pending",
    )

    db.add(registration)
    db.commit()

    return RegistrationRequestResponse(
        message="Your access request has been submitted successfully."
    )
