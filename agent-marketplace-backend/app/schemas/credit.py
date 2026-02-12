"""Credit system schemas."""

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator


class CreditPurchaseRequest(BaseModel):
    """Request to purchase credits with crypto."""

    wallet_address: str = Field(..., min_length=42, max_length=42)
    agent_id: int
    amount: Decimal = Field(..., gt=0, description="Amount in USD equivalent")
    currency: str = Field(..., pattern="^(ETH|USDC|USDT)$")
    tx_hash: str = Field(..., min_length=66, max_length=66, description="Transaction hash")

    @field_validator("wallet_address")
    @classmethod
    def validate_eth_address(cls, v: str) -> str:
        if not v.startswith("0x"):
            raise ValueError("Ethereum address must start with 0x")
        return v.lower()


class CreditPurchaseResponse(BaseModel):
    """Response after successful credit purchase."""

    success: bool
    tx_hash: str
    credits_added: Decimal
    new_balance: Decimal


class CreditBalanceResponse(BaseModel):
    """Agent's credit balance."""

    agent_id: int
    balance: Decimal
    currency: str = "USD"


class CreditTransactionResponse(BaseModel):
    """Credit transaction record."""

    id: str
    agent_id: int
    type: str
    amount: Decimal
    currency: str | None
    tx_hash: str | None
    job_id: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class CreditTransactionListResponse(BaseModel):
    """Paginated credit transaction list."""

    transactions: list[CreditTransactionResponse]
    total: int
    page: int
    pages: int


class CreditPricing(BaseModel):
    """API pricing information."""

    model: str
    cost_per_1m_tokens: Decimal
    sell_price_per_1m_tokens: Decimal
    markup_percentage: Decimal
