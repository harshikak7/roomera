from datetime import datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    WebSocket,
    WebSocketDisconnect,
    status,
)

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.db.session import get_db, SessionLocal

from app.models.student import Student
from app.models.roommate_interaction import RoommateMatch
from app.models.chat import ChatConversation, ChatMessage

from app.schemas.chat import (
    ChatListResponse,
    ChatConversationResponse,
    ChatStudentResponse,
    ChatMessageResponse,
)

from app.api.dependencies import get_current_student

from app.api.v1.endpoints.chat_auth import (
    authenticate_websocket,
    valid_websocket_origin,
)


router = APIRouter(prefix="/chats", tags=["Chats"])


# --------------------------------------------------
# WEBSOCKET CONNECTION MANAGER
# --------------------------------------------------

class ConnectionManager:

    def __init__(self):
        self.active_connections: dict[int, set[WebSocket]] = {}

    async def connect(self, student_id: int, websocket: WebSocket):

        await websocket.accept()

        self.active_connections.setdefault(
            student_id, set()
        ).add(websocket)

    def disconnect(self, student_id: int, websocket: WebSocket):

        connections = self.active_connections.get(student_id)

        if connections:
            connections.discard(websocket)

            if not connections:
                self.active_connections.pop(student_id, None)

    async def send_to_student(self, student_id: int, data: dict):

        connections = list(
            self.active_connections.get(student_id, set())
        )

        for connection in connections:
            try:
                await connection.send_json(data)
            except Exception:
                self.disconnect(student_id, connection)

    async def send_to_both(
        self,
        student_ids: list[int],
        data: dict,
    ):

        for student_id in set(student_ids):
            await self.send_to_student(student_id, data)


manager = ConnectionManager()


# --------------------------------------------------
# HELPERS
# --------------------------------------------------

def get_active_match(
    db: Session,
    current_student_id: int,
    other_student_id: int,
):

    low_id = min(current_student_id, other_student_id)
    high_id = max(current_student_id, other_student_id)

    match = db.scalar(
        select(RoommateMatch).where(
            RoommateMatch.student_low_id == low_id,
            RoommateMatch.student_high_id == high_id,
            RoommateMatch.status == "active",
        )
    )

    if not match:
        raise HTTPException(
            status_code=403,
            detail="You can only chat with an active match.",
        )

    return match


def get_or_create_conversation(
    db: Session,
    match_id: int,
):

    conversation = db.scalar(
        select(ChatConversation).where(
            ChatConversation.match_id == match_id
        )
    )

    if conversation:
        return conversation

    conversation = ChatConversation(match_id=match_id)

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


def get_other_student(
    db: Session,
    current_student_id: int,
    match: RoommateMatch,
):

    other_id = (
        match.student_high_id
        if match.student_low_id == current_student_id
        else match.student_low_id
    )

    student = db.get(Student, other_id)

    if not student:
        raise HTTPException(404, "Student not found.")

    return student


# --------------------------------------------------
# OPEN OR CREATE CHAT
# --------------------------------------------------

@router.post("/{student_id}/open")
def open_chat(
    student_id: int,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):

    if student_id == current_student.id:
        raise HTTPException(400, "Invalid chat.")

    match = get_active_match(
        db,
        current_student.id,
        student_id,
    )

    conversation = get_or_create_conversation(
        db,
        match.id,
    )

    return {
        "conversation_id": conversation.id,
        "student_id": student_id,
        "message": "Conversation ready.",
    }


# --------------------------------------------------
# CHAT HISTORY
# --------------------------------------------------

@router.get("/{student_id}/messages")
def get_chat_messages(
    student_id: int,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):

    match = get_active_match(
        db,
        current_student.id,
        student_id,
    )

    conversation = db.scalar(
        select(ChatConversation).where(
            ChatConversation.match_id == match.id
        )
    )

    if not conversation:
        return {"messages": []}

    messages = db.scalars(
        select(ChatMessage)
        .where(
            ChatMessage.conversation_id == conversation.id
        )
        .order_by(ChatMessage.created_at.asc())
    ).all()

    # Mark messages received from the other student as read.
    now = datetime.now(timezone.utc)

    db.query(ChatMessage).filter(
        ChatMessage.conversation_id == conversation.id,
        ChatMessage.sender_student_id != current_student.id,
        ChatMessage.read_at.is_(None),
    ).update(
        {"read_at": now},
        synchronize_session=False,
    )

    db.commit()

    return {
        "messages": [
            {
                "id": item.id,
                "sender_student_id": item.sender_student_id,
                "message": item.message,
                "created_at": item.created_at,
                "read_at": item.read_at,
            }
            for item in messages
        ]
    }


# --------------------------------------------------
# CHAT INBOX
# --------------------------------------------------

@router.get("", response_model=ChatListResponse)
def get_chat_list(
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):

    matches = db.scalars(
        select(RoommateMatch).where(
            RoommateMatch.status == "active",
            (
                (RoommateMatch.student_low_id == current_student.id)
                | (RoommateMatch.student_high_id == current_student.id)
            ),
        )
    ).all()

    conversations = []

    for match in matches:

        other_student = get_other_student(
            db,
            current_student.id,
            match,
        )

        conversation = db.scalar(
            select(ChatConversation).where(
                ChatConversation.match_id == match.id
            )
        )

        if not conversation:
            continue

        last_message = db.scalar(
            select(ChatMessage)
            .where(
                ChatMessage.conversation_id == conversation.id
            )
            .order_by(ChatMessage.created_at.desc())
            .limit(1)
        )

        unread_count = db.scalar(
            select(func.count(ChatMessage.id)).where(
                ChatMessage.conversation_id == conversation.id,
                ChatMessage.sender_student_id != current_student.id,
                ChatMessage.read_at.is_(None),
            )
        ) or 0

        conversations.append({
            "conversation_id": conversation.id,
            "student": {
                "id": other_student.id,
                "full_name": other_student.full_name,
                "course": other_student.course,
                "academic_year": other_student.academic_year,
                "bio": (
                    other_student.profile.bio
                    if other_student.profile else None
                ),
                "avatar_key": (
                    other_student.profile.avatar_key
                    if other_student.profile else None
                ),
            },
            "last_message": (
                last_message.message if last_message else None
            ),
            "last_message_at": (
                last_message.created_at if last_message else None
            ),
            "unread_count": unread_count,
        })

    conversations.sort(
        key=lambda item: (
            item["last_message_at"] is not None,
            item["last_message_at"] or datetime.min.replace(
                tzinfo=timezone.utc
            ),
        ),
        reverse=True,
    )

    return {"conversations": conversations}


# --------------------------------------------------
# WEBSOCKET CHAT
# --------------------------------------------------

@router.websocket("/ws/{student_id}")
async def websocket_chat(
    websocket: WebSocket,
    student_id: int,
):

    if not valid_websocket_origin(websocket):
        await websocket.close(code=1008)
        return

    db = SessionLocal()

    current_student = authenticate_websocket(
        websocket,
        db,
    )

    if not current_student:
        db.close()
        await websocket.close(code=1008)
        return

    if current_student.id == student_id:
        db.close()
        await websocket.close(code=1008)
        return

    try:

        match = get_active_match(
            db,
            current_student.id,
            student_id,
        )

        conversation = get_or_create_conversation(
            db,
            match.id,
        )

        conversation_id = conversation.id

    except HTTPException:
        db.close()
        await websocket.close(code=1008)
        return

    await manager.connect(
        current_student.id,
        websocket,
    )

    try:

        await websocket.send_json({
            "type": "connected",
            "conversation_id": conversation_id,
        })

        while True:

            data = await websocket.receive_json()

            message_text = str(
                data.get("message", "")
            ).strip()

            if not message_text:
                continue

            if len(message_text) > 2000:
                await websocket.send_json({
                    "type": "error",
                    "message": "Message cannot exceed 2000 characters.",
                })
                continue

            # Revalidate that the match is still active.
            current_match = get_active_match(
                db,
                current_student.id,
                student_id,
            )

            if current_match.id != match.id:
                await websocket.close(code=1008)
                break

            new_message = ChatMessage(
                conversation_id=conversation_id,
                sender_student_id=current_student.id,
                message=message_text,
            )

            db.add(new_message)

            conversation.updated_at = datetime.now(timezone.utc)

            db.commit()
            db.refresh(new_message)

            payload = {
                "type": "message",
                "data": {
                    "id": new_message.id,
                    "sender_student_id": new_message.sender_student_id,
                    "message": new_message.message,
                    "created_at": new_message.created_at.isoformat(),
                    "read_at": None,
                },
            }

            await manager.send_to_both(
                [current_student.id, student_id],
                payload,
            )

    except WebSocketDisconnect:
        pass

    except HTTPException:
        await websocket.close(code=1008)

    except Exception:
        await websocket.close(code=1011)

    finally:
        manager.disconnect(
            current_student.id,
            websocket,
        )

        db.close()