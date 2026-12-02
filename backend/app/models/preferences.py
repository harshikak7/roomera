
from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class StudentPreference(Base):
    __tablename__ = "student_preferences"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    student_id: Mapped[int] = mapped_column(
        ForeignKey("students.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    # AC, non_ac or no_preference
    ac_preference: Mapped[str] = mapped_column(
        String(20),
        default="no_preference",
        nullable=False,
    )

    # Maximum accommodation budget
    budget_max: Mapped[float | None] = mapped_column(
        Numeric(10, 2),
        nullable=True,
    )

    # monthly, semester or yearly
    budget_period: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    # single, double, triple or any
    sharing_preference: Mapped[str] = mapped_column(
        String(20),
        default="any",
        nullable=False,
    )

    # required, not_required or no_preference
    laundry_preference: Mapped[str] = mapped_column(
        String(20),
        default="no_preference",
        nullable=False,
    )

    # required, not_required or no_preference
    mess_preference: Mapped[str] = mapped_column(
        String(20),
        default="no_preference",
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
        back_populates="preferences",
    )
