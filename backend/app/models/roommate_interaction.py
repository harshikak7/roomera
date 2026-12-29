from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class RoommateInteraction(Base):
    __tablename__ = "roommate_interactions"

    __table_args__ = (
        UniqueConstraint(
            "actor_student_id",
            "target_student_id",
            name="uq_roommate_interaction_pair",
        ),
        CheckConstraint(
            "actor_student_id != target_student_id",
            name="ck_roommate_interaction_not_self",
        ),
        CheckConstraint(
            "action IN ('like', 'pass')",
            name="ck_roommate_interaction_action",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    actor_student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    target_student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    action: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class RoommateMatch(Base):
    __tablename__ = "roommate_matches"

    __table_args__ = (
        UniqueConstraint(
            "student_low_id",
            "student_high_id",
            name="uq_roommate_match_pair",
        ),
        CheckConstraint(
            "student_low_id < student_high_id",
            name="ck_roommate_match_order",
        ),
        CheckConstraint(
            "status IN ('active', 'unmatched', 'confirmed')",
            name="ck_roommate_match_status",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    student_low_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    student_high_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="active",
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )