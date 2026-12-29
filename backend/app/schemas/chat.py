from datetime import datetime

from pydantic import BaseModel, Field


class ChatMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ChatMessageResponse(BaseModel):
    id: int
    sender_student_id: int
    message: str
    created_at: datetime
    read_at: datetime | None = None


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