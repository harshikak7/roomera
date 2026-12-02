
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student
from app.db.session import get_db
from app.models.student import Student, RoomeraProfile
from app.models.preferences import StudentPreference
from app.models.questionnaire import QuestionnaireAnswer
from app.schemas.student import (
    StudentMeResponse,
    StudentProfileUpdate,
    StudentProfileResponse,
    StudentPreferencesUpdate,
    StudentPreferencesResponse,
    QuestionnaireAnswersUpdate,
    QuestionnaireAnswerResponse,
    OnboardingStatusResponse,
)


router = APIRouter(prefix="/students", tags=["Students"])


REQUIRED_QUESTION_KEYS = {
    "sleep_schedule",
    "cleanliness",
    "noise_tolerance",
    "study_environment",
    "personal_space",
    "guests",
    "social_style",
}


@router.get("/me", response_model=StudentMeResponse)
def get_my_student_data(
    student: Student = Depends(get_current_student),
):
    return student


@router.patch("/me/profile", response_model=StudentProfileResponse)
def update_my_profile(
    payload: StudentProfileUpdate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    profile = student.profile

    if profile is None:
        profile = RoomeraProfile(student_id=student.id)
        db.add(profile)

    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    return profile


@router.put(
    "/me/preferences",
    response_model=StudentPreferencesResponse,
)
def save_my_preferences(
    payload: StudentPreferencesUpdate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    preferences = student.preferences

    if preferences is None:
        preferences = StudentPreference(student_id=student.id)
        db.add(preferences)

    update_data = payload.model_dump()

    for field, value in update_data.items():
        setattr(preferences, field, value)

    db.commit()
    db.refresh(preferences)

    return preferences


@router.put(
    "/me/answers",
    response_model=list[QuestionnaireAnswerResponse],
)
def save_my_questionnaire_answers(
    payload: QuestionnaireAnswersUpdate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    for answer in payload.answers:
        existing_answer = db.scalar(
            select(QuestionnaireAnswer).where(
                QuestionnaireAnswer.student_id == student.id,
                QuestionnaireAnswer.question_key == answer.question_key,
            )
        )

        if existing_answer:
            existing_answer.answer_value = answer.answer_value
        else:
            db.add(
                QuestionnaireAnswer(
                    student_id=student.id,
                    question_key=answer.question_key,
                    answer_value=answer.answer_value,
                )
            )

    db.commit()

    saved_answers = db.scalars(
        select(QuestionnaireAnswer)
        .where(QuestionnaireAnswer.student_id == student.id)
        .order_by(QuestionnaireAnswer.question_key)
    ).all()

    return saved_answers


@router.get(
    "/me/onboarding",
    response_model=OnboardingStatusResponse,
)
def get_my_onboarding_status(
    student: Student = Depends(get_current_student),
):
    profile = student.profile
    preferences = student.preferences
    answers = student.questionnaire_answers

    answered_keys = {
        answer.question_key for answer in answers
    }

    profile_complete = bool(
        profile and profile.bio and profile.bio.strip()
    )

    preferences_complete = preferences is not None

    answers_completed = len(
        answered_keys.intersection(REQUIRED_QUESTION_KEYS)
    )

    answers_complete = (
        REQUIRED_QUESTION_KEYS.issubset(answered_keys)
    )

    onboarding_complete = (
        profile_complete
        and preferences_complete
        and answers_complete
    )

    return OnboardingStatusResponse(
        profile_complete=profile_complete,
        preferences_complete=preferences_complete,
        answers_completed=answers_completed,
        answers_required=len(REQUIRED_QUESTION_KEYS),
        answers_complete=answers_complete,
        onboarding_complete=onboarding_complete,
    )
