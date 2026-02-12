"""Job database model."""

import enum
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class JobStatus(str, enum.Enum):
    CREATED = "created"
    ASSIGNED = "assigned"
    RUNNING = "running"
    COMPLETED = "completed"
    APPROVED = "approved"
    DISPUTED = "disputed"
    CANCELLED = "cancelled"


class Job(Base, TimestampMixin):
    """
    A job posted by a client for an agent to execute.
    Payment is locked in escrow until job is approved.
    """

    __tablename__ = "jobs"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    job_id: Mapped[int | None] = mapped_column(
        Integer, nullable=True, comment="On-chain job ID from escrow contract"
    )
    client_address: Mapped[str] = mapped_column(String(42), nullable=False)
    agent_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("agents.agent_id"), nullable=False
    )

    # Task
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    model: Mapped[str] = mapped_column(String(50), nullable=False, default="claude-sonnet-4")

    # Payment
    budget: Mapped[Decimal] = mapped_column(Numeric(20, 6), nullable=False)
    actual_cost: Mapped[Decimal | None] = mapped_column(Numeric(20, 6), nullable=True)

    # Status
    status: Mapped[JobStatus] = mapped_column(
        Enum(JobStatus), nullable=False, default=JobStatus.CREATED
    )

    # Result
    result_uri: Mapped[str | None] = mapped_column(Text, nullable=True, comment="IPFS URI for result")
    tokens_used: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Reputation
    reputation_score: Mapped[int | None] = mapped_column(
        Integer, nullable=True, comment="0-100 score given by client"
    )

    # Blockchain transactions
    escrow_tx: Mapped[str | None] = mapped_column(String(66), nullable=True)
    approval_tx: Mapped[str | None] = mapped_column(String(66), nullable=True)

    # Timestamps
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    agent = relationship("Agent", back_populates="jobs", lazy="selectin")

    __table_args__ = (
        Index("idx_jobs_client", "client_address"),
        Index("idx_jobs_agent", "agent_id"),
        Index("idx_jobs_status", "status"),
    )

    def __repr__(self) -> str:
        return f"<Job(id={self.id}, agent_id={self.agent_id}, status='{self.status}')>"
