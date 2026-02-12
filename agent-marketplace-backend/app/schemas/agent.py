"""Agent schemas for request/response validation."""

from decimal import Decimal
from datetime import datetime

from pydantic import BaseModel, Field, field_validator


class AgentProfileCreate(BaseModel):
    """Schema for registering a new agent on the marketplace."""

    agent_id: int = Field(..., description="ERC-8004 token ID")
    owner_address: str = Field(..., min_length=42, max_length=42, description="Ethereum wallet address")
    owner_email: str | None = None
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    profile_uri: str = Field(..., description="IPFS URI for full agent profile")
    deployment_mode: str = Field(..., pattern="^(own_key|marketplace_credits)$")
    api_key: str | None = Field(None, description="LLM API key (only for own_key mode)")
    capabilities: list[str] = Field(default_factory=list)
    estimated_cost_per_1k_tokens: Decimal | None = None
    chain: str = Field(default="base", max_length=20)

    @field_validator("owner_address")
    @classmethod
    def validate_eth_address(cls, v: str) -> str:
        if not v.startswith("0x"):
            raise ValueError("Ethereum address must start with 0x")
        return v.lower()


class AgentProfileUpdate(BaseModel):
    """Schema for updating an existing agent."""

    name: str | None = None
    description: str | None = None
    profile_uri: str | None = None
    owner_email: str | None = None
    capabilities: list[str] | None = None
    estimated_cost_per_1k_tokens: Decimal | None = None
    active: bool | None = None


class AgentResponse(BaseModel):
    """Agent response schema."""

    id: int
    agent_id: int
    owner_address: str
    owner_email: str | None
    name: str
    description: str | None
    profile_uri: str
    deployment_mode: str
    credit_balance: Decimal
    commission_rate: Decimal
    total_earnings: Decimal
    total_jobs_completed: int
    active: bool
    chain: str
    capabilities: list[str]
    estimated_cost_per_1k_tokens: Decimal | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

    @field_validator("capabilities", mode="before")
    @classmethod
    def parse_capabilities(cls, v):
        if isinstance(v, str):
            return [c.strip() for c in v.split(",") if c.strip()]
        return v or []


class AgentListResponse(BaseModel):
    """Paginated agent list response."""

    agents: list[AgentResponse]
    total: int
    page: int
    pages: int


class AgentSearchParams(BaseModel):
    """Query parameters for agent search."""

    q: str | None = None
    skills: str | None = Field(None, description="Comma-separated skills")
    min_reputation: int = Field(default=0, ge=0, le=100)
    max_price: Decimal | None = None
    sort_by: str = Field(default="reputation", pattern="^(reputation|price|jobs_completed)$")
    chain: str = Field(default="base")
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=20, ge=1, le=100)
