
from datetime import datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    WebSocket,
    WebSocketDisconnect,
)
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.db.session import get_db, SessionLocal

from app.models.student import Student
from app.models.roommate_interaction import RoommateMatch
from app.models.chat import (
    ChatConversation,
    ChatMessage,
    ChatMessageReport,
    ChatModerationLog,
)

from app.schemas.chat import (
    ChatListResponse,
    ChatMessageReportCreate,
    ChatReportReview,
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
        self.active_connections.setdefault(student_id, set()).add(websocket)

    def disconnect(self, student_id: int, websocket: WebSocket):
        connections = self.active_connections.get(student_id)

        if connections:
            connections.discard(websocket)

            if not connections:
                self.active_connections.pop(student_id, None)

    async def send_to_student(self, student_id: int, data: dict):
        connections = list(self.active_connections.get(student_id, set()))

        for connection in connections:
            try:
                await connection.send_json(data)
            except Exception:
                self.disconnect(student_id, connection)

    async def send_to_both(self, student_ids: list[int], data: dict):
        for student_id in set(student_ids):
            await self.send_to_student(student_id, data)


manager = ConnectionManager()


# --------------------------------------------------
# COMMON HELPERS
# --------------------------------------------------

def utc_now():
    return datetime.now(timezone.utc)


def require_admin(current_student: Student):
    if current_student.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required.",
        )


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


def get_match_student_ids(match: RoommateMatch):
    return [match.student_low_id, match.student_high_id]


def get_or_create_conversation(db: Session, match_id: int):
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


def get_conversation_for_match(db: Session, match_id: int):
    return db.scalar(
        select(ChatConversation).where(
            ChatConversation.match_id == match_id
        )
    )


def get_message_in_conversation(
    db: Session,
    conversation_id: int,
    message_id: int,
):
    message = db.scalar(
        select(ChatMessage).where(
            ChatMessage.id == message_id,
            ChatMessage.conversation_id == conversation_id,
        )
    )

    if not message:
        raise HTTPException(404, "Message not found.")

    return message


def get_message_payload(message: ChatMessage, include_deleted=False):
    reply_preview = None

    if message.reply_to_message_id:
        # The reply preview is fetched separately by the caller when needed.
        pass

    message_text = message.message

    if message.deleted_at and not include_deleted:
        message_text = "This message was deleted."

    return {
        "id": message.id,
        "sender_student_id": message.sender_student_id,
        "message": message_text,
        "created_at": message.created_at.isoformat(),
        "read_at": (
            message.read_at.isoformat()
            if message.read_at else None
        ),
        "reply_to_message_id": message.reply_to_message_id,
        "edited_at": (
            message.edited_at.isoformat()
            if message.edited_at else None
        ),
        "deleted_at": (
            message.deleted_at.isoformat()
            if message.deleted_at else None
        ),
        "reply_to_message": reply_preview,
    }


def get_message_with_reply(db: Session, message: ChatMessage):
    payload = get_message_payload(message)

    if message.reply_to_message_id:
        original = db.get(ChatMessage, message.reply_to_message_id)

        if original:
            payload["reply_to_message"] = (
                "This message was deleted."
                if original.deleted_at
                else original.message
            )

    return payload


def create_moderation_log(
    db: Session,
    admin_student_id: int,
    action: str,
    details: str | None = None,
    conversation_id: int | None = None,
    message_id: int | None = None,
    report_id: int | None = None,
):
    log = ChatModerationLog(
        admin_student_id=admin_student_id,
        conversation_id=conversation_id,
        message_id=message_id,
        report_id=report_id,
        action=action,
        details=details,
    )

    db.add(log)
    return log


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

    match = get_active_match(db, current_student.id, student_id)
    conversation = get_or_create_conversation(db, match.id)

    return {
        "conversation_id": conversation.id,
        "student_id": student_id,
        "current_student_id": current_student.id,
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
    match = get_active_match(db, current_student.id, student_id)
    conversation = get_conversation_for_match(db, match.id)

    if not conversation:
        return {
            "current_student_id": current_student.id,
            "conversation_id": None,
            "messages": [],
        }

    messages = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation.id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()

    now = utc_now()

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
        "current_student_id": current_student.id,
        "conversation_id": conversation.id,
        "messages": [
            get_message_with_reply(db, item)
            for item in messages
        ],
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
            or_(
                RoommateMatch.student_low_id == current_student.id,
                RoommateMatch.student_high_id == current_student.id,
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

        # Create a conversation if this match doesn't have one yet.
        # This ensures every mutual match appears in the Chats inbox.
        conversation = get_or_create_conversation(db, match.id)

        last_message = db.scalar(
            select(ChatMessage)
            .where(ChatMessage.conversation_id == conversation.id)
            .order_by(
                ChatMessage.created_at.desc(),
                ChatMessage.id.desc(),
            )
            .limit(1)
        )

        unread_count = db.scalar(
            select(func.count(ChatMessage.id)).where(
                ChatMessage.conversation_id == conversation.id,
                ChatMessage.sender_student_id != current_student.id,
                ChatMessage.read_at.is_(None),
            )
        ) or 0

        last_message_text = None

        if last_message:
            last_message_text = (
                "This message was deleted."
                if last_message.deleted_at
                else last_message.message
            )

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
            "last_message": last_message_text,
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
# REPORT A MESSAGE
# --------------------------------------------------

@router.post("/messages/{message_id}/report")
def report_message(
    message_id: int,
    payload: ChatMessageReportCreate,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    message = db.get(ChatMessage, message_id)

    if not message:
        raise HTTPException(404, "Message not found.")

    conversation = db.get(ChatConversation, message.conversation_id)

    if not conversation:
        raise HTTPException(404, "Conversation not found.")

    match = db.get(RoommateMatch, conversation.match_id)

    if not match or match.status != "active":
        raise HTTPException(403, "This conversation is not active.")

    participants = get_match_student_ids(match)

    if current_student.id not in participants:
        raise HTTPException(
            403,
            "You can only report messages in your own conversations.",
        )

    if message.sender_student_id == current_student.id:
        raise HTTPException(400, "You cannot report your own message.")

    existing_report = db.scalar(
        select(ChatMessageReport).where(
            ChatMessageReport.message_id == message_id,
            ChatMessageReport.reporter_student_id == current_student.id,
            ChatMessageReport.status == "open",
        )
    )

    if existing_report:
        raise HTTPException(
            409,
            "You have already reported this message.",
        )

    report = ChatMessageReport(
        message_id=message_id,
        reporter_student_id=current_student.id,
        reason=payload.reason.strip(),
        details=payload.details.strip() if payload.details else None,
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "message": "Report submitted successfully.",
        "report_id": report.id,
        "status": report.status,
    }


# --------------------------------------------------
# ADMIN: LIST ALL CONVERSATIONS
# --------------------------------------------------

@router.get("/admin/conversations")
def admin_get_conversations(
    limit: int = 50,
    offset: int = 0,
    search: str | None = None,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    require_admin(current_student)

    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    statement = (
        select(ChatConversation, RoommateMatch)
        .join(
            RoommateMatch,
            RoommateMatch.id == ChatConversation.match_id,
        )
        .order_by(ChatConversation.updated_at.desc())
    )

    rows = db.execute(statement).all()
    results = []

    for conversation, match in rows:
        student_one = db.get(Student, match.student_low_id)
        student_two = db.get(Student, match.student_high_id)

        if not student_one or not student_two:
            continue

        if search:
            term = search.strip().lower()

            names = (
                student_one.full_name.lower(),
                student_two.full_name.lower(),
            )

            if not any(term in name for name in names):
                continue

        last_message = db.scalar(
            select(ChatMessage)
            .where(ChatMessage.conversation_id == conversation.id)
            .order_by(
                ChatMessage.created_at.desc(),
                ChatMessage.id.desc(),
            )
            .limit(1)
        )

        results.append({
            "conversation_id": conversation.id,
            "match_id": match.id,
            "match_status": match.status,
            "student_one": {
                "id": student_one.id,
                "full_name": student_one.full_name,
            },
            "student_two": {
                "id": student_two.id,
                "full_name": student_two.full_name,
            },
            "last_message": (
                "This message was deleted."
                if last_message and last_message.deleted_at
                else last_message.message if last_message else None
            ),
            "last_message_at": (
                last_message.created_at if last_message else None
            ),
            "updated_at": conversation.updated_at,
        })

    total = len(results)

    return {
        "conversations": results[offset:offset + limit],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


# --------------------------------------------------
# ADMIN: VIEW CONVERSATION MESSAGES
# --------------------------------------------------

@router.get("/admin/conversations/{conversation_id}/messages")
def admin_get_conversation_messages(
    conversation_id: int,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    require_admin(current_student)

    conversation = db.get(ChatConversation, conversation_id)

    if not conversation:
        raise HTTPException(404, "Conversation not found.")

    match = db.get(RoommateMatch, conversation.match_id)

    if not match:
        raise HTTPException(404, "Match not found.")

    create_moderation_log(
        db,
        admin_student_id=current_student.id,
        action="view_conversation",
        conversation_id=conversation.id,
        details="Administrator viewed conversation history.",
    )
    db.commit()

    messages = db.scalars(
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation.id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()

    student_one = db.get(Student, match.student_low_id)
    student_two = db.get(Student, match.student_high_id)

    return {
        "conversation_id": conversation.id,
        "participants": [
            {
                "id": student_one.id,
                "full_name": student_one.full_name,
            },
            {
                "id": student_two.id,
                "full_name": student_two.full_name,
            },
        ],
        "messages": [
            {
                **get_message_with_reply(db, message),
                # Admins can inspect the retained original message.
                "original_message": message.message,
            }
            for message in messages
        ],
    }


# --------------------------------------------------
# ADMIN: LIST REPORTS
# --------------------------------------------------

@router.get("/admin/reports")
def admin_get_reports(
    status_filter: str = "all",
    limit: int = 50,
    offset: int = 0,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    require_admin(current_student)

    allowed_statuses = {
        "all",
        "open",
        "reviewed",
        "dismissed",
        "action_taken",
    }

    if status_filter not in allowed_statuses:
        raise HTTPException(400, "Invalid report status filter.")

    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    statement = select(ChatMessageReport).order_by(
        ChatMessageReport.created_at.desc()
    )

    if status_filter != "all":
        statement = statement.where(
            ChatMessageReport.status == status_filter
        )

    reports = db.scalars(statement).all()
    results = []

    for report in reports:
        message = db.get(ChatMessage, report.message_id)
        reporter = db.get(Student, report.reporter_student_id)

        if not message or not reporter:
            continue

        conversation = db.get(
            ChatConversation,
            message.conversation_id,
        )

        sender = db.get(Student, message.sender_student_id)

        results.append({
            "id": report.id,
            "reason": report.reason,
            "details": report.details,
            "status": report.status,
            "created_at": report.created_at,
            "reviewed_at": report.reviewed_at,
            "reporter": {
                "id": reporter.id,
                "full_name": reporter.full_name,
            },
            "reported_student": (
                {
                    "id": sender.id,
                    "full_name": sender.full_name,
                }
                if sender else None
            ),
            "message": (
                "This message was deleted."
                if message.deleted_at
                else message.message
            ),
            "message_id": message.id,
            "conversation_id": (
                conversation.id if conversation else None
            ),
        })

    total = len(results)

    return {
        "reports": results[offset:offset + limit],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


# --------------------------------------------------
# ADMIN: REVIEW REPORT / TAKE MODERATION ACTION
# --------------------------------------------------

@router.patch("/admin/reports/{report_id}")
async def admin_review_report(
    report_id: int,
    payload: ChatReportReview,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    require_admin(current_student)

    report = db.get(ChatMessageReport, report_id)

    if not report:
        raise HTTPException(404, "Report not found.")

    message = db.get(ChatMessage, report.message_id)

    if not message:
        raise HTTPException(404, "Reported message not found.")

    conversation = db.get(
        ChatConversation,
        message.conversation_id,
    )

    if not conversation:
        raise HTTPException(404, "Conversation not found.")

    match = db.get(RoommateMatch, conversation.match_id)

    if not match:
        raise HTTPException(404, "Match not found.")

    now = utc_now()

    report.status = payload.status
    report.reviewed_by_student_id = current_student.id
    report.reviewed_at = now

    action_details = payload.details.strip() if payload.details else None

    if payload.action == "delete_message":
        if not message.deleted_at:
            message.deleted_at = now
            message.deleted_by_student_id = None

        action_name = "admin_deleted_reported_message"

    elif payload.action == "warning":
        action_name = "admin_issued_warning"

    elif payload.action == "other":
        action_name = "admin_other_moderation_action"

    else:
        action_name = "admin_reviewed_report"

    create_moderation_log(
        db,
        admin_student_id=current_student.id,
        action=action_name,
        details=action_details,
        conversation_id=conversation.id,
        message_id=message.id,
        report_id=report.id,
    )

    db.commit()

    if payload.action == "delete_message":
        await manager.send_to_both(
            get_match_student_ids(match),
            {
                "type": "message_deleted",
                "data": {
                    "id": message.id,
                    "conversation_id": conversation.id,
                    "deleted_at": message.deleted_at.isoformat(),
                },
            },
        )

    return {
        "message": "Report reviewed successfully.",
        "report_id": report.id,
        "status": report.status,
        "action": payload.action,
    }


# --------------------------------------------------
# ADMIN: AUDIT LOG
# --------------------------------------------------

@router.get("/admin/logs")
def admin_get_moderation_logs(
    limit: int = 100,
    offset: int = 0,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    require_admin(current_student)

    limit = max(1, min(limit, 200))
    offset = max(0, offset)

    total = db.scalar(
        select(func.count(ChatModerationLog.id))
    ) or 0

    logs = db.scalars(
        select(ChatModerationLog)
        .order_by(ChatModerationLog.created_at.desc())
        .offset(offset)
        .limit(limit)
    ).all()

    results = []

    for log in logs:
        admin = (
            db.get(Student, log.admin_student_id)
            if log.admin_student_id else None
        )

        results.append({
            "id": log.id,
            "admin": (
                {
                    "id": admin.id,
                    "full_name": admin.full_name,
                }
                if admin else None
            ),
            "action": log.action,
            "details": log.details,
            "conversation_id": log.conversation_id,
            "message_id": log.message_id,
            "report_id": log.report_id,
            "created_at": log.created_at,
        })

    return {
        "logs": results,
        "total": total,
        "limit": limit,
        "offset": offset,
    }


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

    current_student = authenticate_websocket(websocket, db)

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

        conversation = get_or_create_conversation(db, match.id)
        conversation_id = conversation.id

    except HTTPException:
        db.close()
        await websocket.close(code=1008)
        return

    await manager.connect(current_student.id, websocket)

    try:
        await websocket.send_json({
            "type": "connected",
            "conversation_id": conversation_id,
            "current_student_id": current_student.id,
        })

        while True:
            data = await websocket.receive_json()

            command = data.get("type", "message")

            # Confirm the match is still active before every action.
            current_match = get_active_match(
                db,
                current_student.id,
                student_id,
            )

            if current_match.id != match.id:
                await websocket.close(code=1008)
                break

            # ------------------------------------------
            # SEND MESSAGE / REPLY
            # ------------------------------------------

            if command in {"message", "reply"}:
                message_text = str(data.get("message", "")).strip()

                if not message_text:
                    continue

                if len(message_text) > 2000:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Message cannot exceed 2000 characters.",
                    })
                    continue

                reply_to_id = data.get("reply_to_message_id")

                if reply_to_id is not None:
                    try:
                        reply_to_id = int(reply_to_id)
                    except (TypeError, ValueError):
                        await websocket.send_json({
                            "type": "error",
                            "message": "Invalid reply message.",
                        })
                        continue

                    original = get_message_in_conversation(
                        db,
                        conversation_id,
                        reply_to_id,
                    )

                    if original.deleted_at:
                        await websocket.send_json({
                            "type": "error",
                            "message": "You cannot reply to a deleted message.",
                        })
                        continue

                new_message = ChatMessage(
                    conversation_id=conversation_id,
                    sender_student_id=current_student.id,
                    message=message_text,
                    reply_to_message_id=reply_to_id,
                )

                db.add(new_message)
                conversation.updated_at = utc_now()

                db.commit()
                db.refresh(new_message)

                await manager.send_to_both(
                    [current_student.id, student_id],
                    {
                        "type": "message",
                        "data": get_message_with_reply(db, new_message),
                    },
                )

            # ------------------------------------------
            # EDIT OWN MESSAGE
            # ------------------------------------------

            elif command == "edit":
                try:
                    message_id = int(data.get("message_id"))
                except (TypeError, ValueError):
                    await websocket.send_json({
                        "type": "error",
                        "message": "Invalid message ID.",
                    })
                    continue

                message = get_message_in_conversation(
                    db,
                    conversation_id,
                    message_id,
                )

                if message.sender_student_id != current_student.id:
                    await websocket.send_json({
                        "type": "error",
                        "message": "You can only edit your own messages.",
                    })
                    continue

                if message.deleted_at:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Deleted messages cannot be edited.",
                    })
                    continue

                new_text = str(data.get("message", "")).strip()

                if not new_text:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Message cannot be empty.",
                    })
                    continue

                if len(new_text) > 2000:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Message cannot exceed 2000 characters.",
                    })
                    continue

                message.message = new_text
                message.edited_at = utc_now()
                conversation.updated_at = utc_now()

                db.commit()
                db.refresh(message)

                await manager.send_to_both(
                    [current_student.id, student_id],
                    {
                        "type": "message_edited",
                        "data": get_message_with_reply(db, message),
                    },
                )

            # ------------------------------------------
            # DELETE OWN MESSAGE
            # ------------------------------------------

            elif command == "delete":
                try:
                    message_id = int(data.get("message_id"))
                except (TypeError, ValueError):
                    await websocket.send_json({
                        "type": "error",
                        "message": "Invalid message ID.",
                    })
                    continue

                message = get_message_in_conversation(
                    db,
                    conversation_id,
                    message_id,
                )

                if message.sender_student_id != current_student.id:
                    await websocket.send_json({
                        "type": "error",
                        "message": "You can only delete your own messages.",
                    })
                    continue

                if message.deleted_at:
                    continue

                now = utc_now()

                message.deleted_at = now
                message.deleted_by_student_id = current_student.id
                conversation.updated_at = now

                db.commit()

                await manager.send_to_both(
                    [current_student.id, student_id],
                    {
                        "type": "message_deleted",
                        "data": {
                            "id": message.id,
                            "conversation_id": conversation_id,
                            "deleted_at": now.isoformat(),
                        },
                    },
                )

            else:
                await websocket.send_json({
                    "type": "error",
                    "message": "Unsupported chat action.",
                })

    except WebSocketDisconnect:
        pass

    except HTTPException:
        await websocket.close(code=1008)

    except Exception:
        await websocket.close(code=1011)

    finally:
        manager.disconnect(current_student.id, websocket)
        db.close()
