"""Credit system API endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.credits import credit_system
from app.db.session import get_db
from app.schemas.credit import (
    CreditBalanceResponse,
    CreditPurchaseRequest,
    CreditPurchaseResponse,
    CreditTransactionListResponse,
)
from app.services.payment_service import PaymentService

router = APIRouter()


@router.post("/purchase", response_model=CreditPurchaseResponse)
async def purchase_credits(
    data: CreditPurchaseRequest,
    db: AsyncSession = Depends(get_db),
):
    """Purchase credits with crypto payment."""
    try:
        service = PaymentService(db)
        result = await service.purchase_credits(data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/balance/{agent_id}", response_model=CreditBalanceResponse)
async def get_credit_balance(
    agent_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get agent's credit balance."""
    try:
        service = PaymentService(db)
        balance = await service.get_balance(agent_id)
        return CreditBalanceResponse(agent_id=agent_id, balance=balance)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/transactions/{agent_id}", response_model=CreditTransactionListResponse)
async def get_transaction_history(
    agent_id: int,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    type: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """Get credit transaction history for an agent."""
    try:
        service = PaymentService(db)
        transactions, total = await service.get_transaction_history(
            agent_id=agent_id, page=page, limit=limit, tx_type=type
        )
        return CreditTransactionListResponse(
            transactions=transactions,
            total=total,
            page=page,
            pages=(total + limit - 1) // limit if total > 0 else 0,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/earnings/{agent_id}")
async def get_earnings(
    agent_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get total earnings summary for an agent."""
    try:
        service = PaymentService(db)
        return await service.get_total_earnings(agent_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/pricing")
async def get_pricing():
    """Get API pricing information for all supported models."""
    return {
        "models": credit_system.get_pricing_info(),
        "note": "Prices are in USD per 1M tokens",
    }
