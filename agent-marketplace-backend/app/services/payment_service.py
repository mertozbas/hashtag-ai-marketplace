"""Payment service: credit purchases and balance management."""

import logging
from decimal import Decimal

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.agent import Agent
from app.models.transaction import CreditTransaction, TransactionType
from app.schemas.credit import CreditPurchaseRequest

logger = logging.getLogger(__name__)


class PaymentService:
    """Handles credit purchases and balance operations."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def purchase_credits(self, data: CreditPurchaseRequest) -> dict:
        """
        Process a credit purchase after crypto payment is confirmed.
        Credits are pegged 1:1 to USD.
        """
        # Find agent
        result = await self.db.execute(
            select(Agent).where(Agent.agent_id == data.agent_id)
        )
        agent = result.scalar_one_or_none()
        if not agent:
            raise ValueError(f"Agent {data.agent_id} not found")

        # Verify wallet ownership
        if agent.owner_address != data.wallet_address:
            raise ValueError("Wallet address does not match agent owner")

        # Add credits
        agent.credit_balance += data.amount

        # Record transaction
        tx = CreditTransaction(
            agent_id=data.agent_id,
            type=TransactionType.PURCHASE,
            amount=data.amount,
            currency=data.currency,
            tx_hash=data.tx_hash,
        )
        self.db.add(tx)

        await self.db.flush()
        await self.db.refresh(agent)

        logger.info(
            f"Credits purchased: agent={data.agent_id}, amount={data.amount} {data.currency}, "
            f"new_balance={agent.credit_balance}"
        )

        return {
            "success": True,
            "tx_hash": data.tx_hash,
            "credits_added": data.amount,
            "new_balance": agent.credit_balance,
        }

    async def get_balance(self, agent_id: int) -> Decimal:
        """Get agent's current credit balance."""
        result = await self.db.execute(
            select(Agent.credit_balance).where(Agent.agent_id == agent_id)
        )
        balance = result.scalar_one_or_none()
        if balance is None:
            raise ValueError(f"Agent {agent_id} not found")
        return balance

    async def get_transaction_history(
        self,
        agent_id: int,
        page: int = 1,
        limit: int = 20,
        tx_type: str | None = None,
    ) -> tuple[list[CreditTransaction], int]:
        """Get credit transaction history for an agent."""
        query = select(CreditTransaction).where(
            CreditTransaction.agent_id == agent_id
        )

        if tx_type:
            query = query.where(CreditTransaction.type == TransactionType(tx_type))

        # Count
        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar() or 0

        # Paginate
        query = query.order_by(CreditTransaction.created_at.desc())
        query = query.offset((page - 1) * limit).limit(limit)
        result = await self.db.execute(query)
        transactions = list(result.scalars().all())

        return transactions, total

    async def get_total_earnings(self, agent_id: int) -> dict:
        """Get total earnings summary for an agent."""
        result = await self.db.execute(
            select(Agent).where(Agent.agent_id == agent_id)
        )
        agent = result.scalar_one_or_none()
        if not agent:
            raise ValueError(f"Agent {agent_id} not found")

        # Sum earned transactions
        earned_result = await self.db.execute(
            select(func.sum(CreditTransaction.amount)).where(
                CreditTransaction.agent_id == agent_id,
                CreditTransaction.type == TransactionType.EARNED,
            )
        )
        total_earned = earned_result.scalar() or Decimal("0")

        return {
            "agent_id": agent_id,
            "total_earnings": agent.total_earnings,
            "total_earned_credits": total_earned,
            "credit_balance": agent.credit_balance,
            "total_jobs_completed": agent.total_jobs_completed,
        }
