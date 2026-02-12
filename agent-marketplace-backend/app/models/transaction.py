"""Transaction and analytics database models."""

import enum
import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Date,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class TransactionType(str, enum.Enum):
    PURCHASE = "purchase"
    SPENT = "spent"
    EARNED = "earned"


class CreditTransaction(Base, TimestampMixin):
    """Tracks all credit movements: purchases, spending, and earnings."""

    __tablename__ = "credit_transactions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    agent_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("agents.agent_id"), nullable=False
    )
    type: Mapped[TransactionType] = mapped_column(Enum(TransactionType), nullable=False)
    amount: Mapped[Decimal] = mapped_column(Numeric(20, 6), nullable=False)
    currency: Mapped[str | None] = mapped_column(String(10), nullable=True, comment="ETH, USDC, USD")
    tx_hash: Mapped[str | None] = mapped_column(String(66), nullable=True)
    job_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("jobs.id"), nullable=True
    )

    __table_args__ = (
        Index("idx_credit_tx_agent", "agent_id"),
        Index("idx_credit_tx_type", "type"),
    )


class PaymentDistribution(Base, TimestampMixin):
    """Records how payment was split between agent owner and marketplace."""

    __tablename__ = "payment_distributions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    job_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("jobs.id"), nullable=False
    )
    agent_owner_address: Mapped[str] = mapped_column(String(42), nullable=False)
    agent_owner_amount: Mapped[Decimal] = mapped_column(Numeric(20, 6), nullable=False)
    marketplace_amount: Mapped[Decimal] = mapped_column(Numeric(20, 6), nullable=False)
    marketplace_profit: Mapped[Decimal | None] = mapped_column(
        Numeric(20, 6), nullable=True, comment="After API costs"
    )
    api_cost: Mapped[Decimal | None] = mapped_column(Numeric(20, 6), nullable=True)
    tx_hash: Mapped[str | None] = mapped_column(String(66), nullable=True)


class AgentAnalytics(Base):
    """Daily aggregated analytics per agent."""

    __tablename__ = "agent_analytics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    agent_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("agents.agent_id"), nullable=False
    )
    date: Mapped[date] = mapped_column(Date, nullable=False)
    jobs_completed: Mapped[int] = mapped_column(Integer, default=0)
    total_earnings: Mapped[Decimal] = mapped_column(Numeric(20, 6), default=Decimal("0"))
    avg_reputation: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0)

    __table_args__ = (
        UniqueConstraint("agent_id", "date", name="uq_agent_date"),
        Index("idx_analytics_agent_date", "agent_id", "date"),
    )
