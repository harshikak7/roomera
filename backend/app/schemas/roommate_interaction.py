from typing import Literal

from pydantic import BaseModel, Field


class RoommateInteractionCreate(BaseModel):
    target_student_id: int = Field(gt=0)
    action: Literal["like", "pass"]


class RoommateInteractionResponse(BaseModel):
    action: str
    matched: bool
    match_id: int | None = None
    message: str


class RoommateMatchStudentResponse(BaseModel):
    id: int
    full_name: str
    course: str
    academic_year: int
    bio: str | None
    avatar_key: str | None
    interests: str | None


class RoommateMatchResponse(BaseModel):
    id: int
    status: str
    created_at: str
    student: RoommateMatchStudentResponse


class RoommateMatchesResponse(BaseModel):
    matches: list[RoommateMatchResponse]
    total: int