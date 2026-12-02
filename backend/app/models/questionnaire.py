
from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class QuestionnaireAnswer(Base):
    __tablename__ = "questionnaire_answers"

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "question_key",
            name="uq_questionnaire_student_question",
        ),
        Index(
            "ix_questionnaire_answers_question_key",
            "question_key",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Stable identifier, e.g. sleep_schedule
    question_key: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    # Selected answer, e.g. early_sleeper
    answer_value: Mapped[str] = mapped_column(
        String(100),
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

    student: Mapped["Student"] = relationship(
        back_populates="questionnaire_answers",
    )
