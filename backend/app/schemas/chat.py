
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ChatMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    reply_to_message_id: int | None = Field(default=None, gt=0)


class ChatMessageEdit(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ChatMessageReportCreate(BaseModel):
    reason: str = Field(min_length=3, max_length=100)
    details: str | None = Field(default=None, max_length=2000)


class ChatReportReview(BaseModel):
    status: Literal["reviewed", "dismissed", "action_taken"]
    action: Literal[
        "none",
        "delete_message",
        "warning",
        "other",
    ] = "none"
    details: str | None = Field(default=None, max_length=2000)


class ChatMessageResponse(BaseModel):
    id: int
    sender_student_id: int
    message: str
    created_at: datetime
    read_at: datetime | None = None
    reply_to_message_id: int | None = None
    reply_to_message: str | None = None
    edited_at: datetime | None = None
    deleted_at: datetime | None = None


class ChatStudentResponse(BaseModel):
    id: int
    full_name: str
    course: str
    academic_year: int
    bio: str | None = None
    avatar_key: str | None = None


class ChatConversationResponse(BaseModel):
    conversation_id: int
    student: ChatStudentResponse
    last_message: str | None = None
    last_message_at: datetime | None = None
    unread_count: int = 0


class ChatListResponse(BaseModel):
    conversations: list[ChatConversationResponse]
