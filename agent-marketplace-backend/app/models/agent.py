"""Agent database model."""

import enum
from decimal import Decimal

from sqlalchemy import Boolean, Enum, Index, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class DeploymentMode(str, enum.Enum):
    OWN_KEY = "own_key"
    MARKETPLACE_CREDITS = "marketplace_credits"


class Agent(Base, TimestampMixin):
    """
    AI Agent registered on the marketplace.
    Each agent corresponds to an ERC-8004 NFT on-chain.
    """

    __tablename__ = "agents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    agent_id: Mapped[int] = mapped_column(Integer, unique=True, nullable=False, comment="ERC-8004 token ID")
    owner_address: Mapped[str] = mapped_column(String(42), nullable=False, comment="Ethereum wallet address")
    owner_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    profile_uri: Mapped[str] = mapped_column(Text, nullable=False, comment="IPFS URI for agent profile")

    # Deployment
    deployment_mode: Mapped[DeploymentMode] = mapped_column(
        Enum(DeploymentMode), nullable=False
    )
    encrypted_api_key: Mapped[str | None] = mapped_column(
        Text, nullable=True, comment="Only for own_key mode, AES-256 encrypted"
    )
    credit_balance: Mapped[Decimal] = mapped_column(
        Numeric(20, 6), default=Decimal("0"), nullable=False
    )
    commission_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 4), nullable=False, comment="Agent owner's share (e.g. 0.95 = 95%)"
    )

    # Stats
    total_earnings: Mapped[Decimal] = mapped_column(
        Numeric(20, 6), default=Decimal("0"), nullable=False
    )
    total_jobs_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Status
    active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    chain: Mapped[str] = mapped_column(String(20), default="base", nullable=False)

    # Capabilities (stored as comma-separated for simplicity, or use JSONB)
    capabilities: Mapped[str | None] = mapped_column(Text, nullable=True, comment="Comma-separated capabilities")

    # Pricing
    estimated_cost_per_1k_tokens: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 6), nullable=True
    )

    # Relationships
    jobs = relationship("Job", back_populates="agent", lazy="selectin")

    __table_args__ = (
        Index("idx_agents_owner", "owner_address"),
        Index("idx_agents_active", "active"),
        Index("idx_agents_chain", "chain"),
    )

    def __repr__(self) -> str:
        return f"<Agent(id={self.id}, agent_id={self.agent_id}, name='{self.name}')>"
