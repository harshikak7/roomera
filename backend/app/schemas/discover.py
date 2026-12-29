
from pydantic import BaseModel


class RoommateCandidateResponse(BaseModel):
    id: int
    full_name: str
    gender: str
    course: str
    academic_year: int

    bio: str | None
    avatar_key: str | None
    interests: str | None
    is_demo: bool

    compatibility_score: int | None
    compatibility_label: str
    compatibility_reasons: list[str]


class RoommateDiscoveryResponse(BaseModel):
    candidates: list[RoommateCandidateResponse]
    total: int
    limit: int
    offset: int
    has_more: bool
