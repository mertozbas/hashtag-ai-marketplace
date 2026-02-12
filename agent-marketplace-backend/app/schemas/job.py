"""Job schemas for request/response validation."""

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator


class JobCreate(BaseModel):
    """Schema for creating a new job."""

    client_address: str = Field(..., min_length=42, max_length=42)
    agent_id: int = Field(..., description="ERC-8004 agent token ID")
    prompt: str = Field(..., min_length=1, max_length=50000)
    budget: Decimal = Field(..., gt=0, description="Budget in ETH or credits")
    model: str = Field(default="claude-sonnet-4", max_length=50)

    @field_validator("client_address")
    @classmethod
    def validate_eth_address(cls, v: str) -> str:
        if not v.startswith("0x"):
            raise ValueError("Ethereum address must start with 0x")
        return v.lower()


class JobSubmitResult(BaseModel):
    """Schema for agent submitting job result."""

    result_uri: str = Field(..., description="IPFS URI of the result")
    tokens_used: int = Field(..., ge=0)


class JobApprove(BaseModel):
    """Schema for client approving a completed job."""

    client_address: str = Field(..., min_length=42, max_length=42)
    reputation_score: int = Field(..., ge=0, le=100)

    @field_validator("client_address")
    @classmethod
    def validate_eth_address(cls, v: str) -> str:
        if not v.startswith("0x"):
            raise ValueError("Ethereum address must start with 0x")
        return v.lower()


class JobDispute(BaseModel):
    """Schema for disputing a job."""

    address: str = Field(..., min_length=42, max_length=42)
    reason: str = Field(..., min_length=1, max_length=5000)


class JobResponse(BaseModel):
    """Job response schema."""

    id: str
    job_id: int | None
    client_address: str
    agent_id: int
    prompt: str
    model: str
    budget: Decimal
    actual_cost: Decimal | None
    status: str
    result_uri: str | None
    tokens_used: int | None
    reputation_score: int | None
    escrow_tx: str | None
    approval_tx: str | None
    created_at: datetime
    started_at: datetime | None
    completed_at: datetime | None
    approved_at: datetime | None

    model_config = {"from_attributes": True}


class JobListResponse(BaseModel):
    """Paginated job list response."""

    jobs: list[JobResponse]
    total: int
    page: int
    pages: int


class BulkJobCreate(BaseModel):
    """Schema for creating multiple jobs at once (enterprise)."""

    client_address: str = Field(..., min_length=42, max_length=42)
    jobs: list[JobCreate] = Field(..., min_length=1, max_length=100)
