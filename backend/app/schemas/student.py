
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


QuestionKey = Literal[
    "sleep_schedule",
    "cleanliness",
    "noise_tolerance",
    "study_environment",
    "personal_space",
    "guests",
    "social_style",
]


class StudentProfileUpdate(BaseModel):
    bio: str | None = Field(default=None, max_length=500)
    avatar_key: str | None = Field(default=None, max_length=100)
    interests: str | None = Field(default=None, max_length=500)

    @field_validator("bio", "avatar_key", "interests")
    @classmethod
    def clean_optional_text(cls, value):
        if value is not None:
            value = value.strip()
            return value or None
        return value


class StudentProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    bio: str | None
    avatar_key: str | None
    interests: str | None


class StudentPreferencesUpdate(BaseModel):
    ac_preference: Literal[
        "ac", "non_ac", "no_preference"
    ] = "no_preference"

    budget_max: Decimal | None = Field(default=None, ge=0, le=10000000)

    budget_period: Literal[
        "monthly", "semester", "yearly"
    ] | None = None

    sharing_preference: Literal[
        "single", "double", "triple", "any"
    ] = "any"

    laundry_preference: Literal[
        "required", "not_required", "no_preference"
    ] = "no_preference"

    mess_preference: Literal[
        "required", "not_required", "no_preference"
    ] = "no_preference"


class StudentPreferencesResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ac_preference: str
    budget_max: Decimal | None
    budget_period: str | None
    sharing_preference: str
    laundry_preference: str
    mess_preference: str


class QuestionnaireAnswerItem(BaseModel):
    question_key: QuestionKey
    answer_value: str = Field(min_length=1, max_length=100)

    @field_validator("answer_value")
    @classmethod
    def clean_answer(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Answer cannot be empty.")
        return value


class QuestionnaireAnswersUpdate(BaseModel):
    answers: list[QuestionnaireAnswerItem] = Field(
        min_length=1,
        max_length=7,
    )

    @field_validator("answers")
    @classmethod
    def prevent_duplicate_questions(cls, answers):
        keys = [answer.question_key for answer in answers]

        if len(keys) != len(set(keys)):
            raise ValueError("A question can only appear once per request.")

        return answers


class QuestionnaireAnswerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    question_key: str
    answer_value: str


class StudentMeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    student_code: str
    institutional_email: str
    full_name: str
    gender: str
    course: str
    academic_year: int
    is_active: bool
    eligible_for_hostel: bool

    profile: StudentProfileResponse | None
    preferences: StudentPreferencesResponse | None
    questionnaire_answers: list[QuestionnaireAnswerResponse]


class OnboardingStatusResponse(BaseModel):
    profile_complete: bool
    preferences_complete: bool
    answers_completed: int
    answers_required: int
    answers_complete: bool
    onboarding_complete: bool
