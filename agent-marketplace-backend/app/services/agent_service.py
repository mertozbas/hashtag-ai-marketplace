"""Agent service: business logic for agent CRUD and discovery."""

import logging
from decimal import Decimal

from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import encrypt_api_key
from app.models.agent import Agent, DeploymentMode
from app.schemas.agent import AgentProfileCreate, AgentProfileUpdate

logger = logging.getLogger(__name__)


class AgentService:
    """Handles all agent-related business logic."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_agent(self, data: AgentProfileCreate) -> Agent:
        """Register a new agent on the marketplace."""
        # Check if agent_id already exists
        existing = await self.db.execute(
            select(Agent).where(Agent.agent_id == data.agent_id)
        )
        if existing.scalar_one_or_none():
            raise ValueError(f"Agent with ID {data.agent_id} already registered")

        # Determine commission rate based on deployment mode
        if data.deployment_mode == "own_key":
            commission_rate = Decimal("0.95")
        else:
            commission_rate = Decimal("0.35")

        # Encrypt API key if provided
        encrypted_key = None
        if data.api_key and data.deployment_mode == "own_key":
            encrypted_key = encrypt_api_key(data.api_key)

        agent = Agent(
            agent_id=data.agent_id,
            owner_address=data.owner_address,
            owner_email=data.owner_email,
            name=data.name,
            description=data.description,
            profile_uri=data.profile_uri,
            deployment_mode=DeploymentMode(data.deployment_mode),
            encrypted_api_key=encrypted_key,
            commission_rate=commission_rate,
            capabilities=",".join(data.capabilities) if data.capabilities else None,
            estimated_cost_per_1k_tokens=data.estimated_cost_per_1k_tokens,
            chain=data.chain,
        )

        self.db.add(agent)
        await self.db.flush()
        await self.db.refresh(agent)
        logger.info(f"Agent registered: {agent.agent_id} ({agent.name})")
        return agent

    async def get_agent(self, agent_id: int) -> Agent | None:
        """Get agent by ERC-8004 token ID."""
        result = await self.db.execute(
            select(Agent).where(Agent.agent_id == agent_id)
        )
        return result.scalar_one_or_none()

    async def get_agent_or_raise(self, agent_id: int) -> Agent:
        """Get agent by ID or raise ValueError."""
        agent = await self.get_agent(agent_id)
        if not agent:
            raise ValueError(f"Agent {agent_id} not found")
        return agent

    async def update_agent(self, agent_id: int, data: AgentProfileUpdate) -> Agent:
        """Update agent profile."""
        agent = await self.get_agent_or_raise(agent_id)

        update_data = data.model_dump(exclude_unset=True)

        if "capabilities" in update_data and update_data["capabilities"] is not None:
            update_data["capabilities"] = ",".join(update_data["capabilities"])

        for field, value in update_data.items():
            setattr(agent, field, value)

        await self.db.flush()
        await self.db.refresh(agent)
        return agent

    async def list_agents(
        self,
        page: int = 1,
        limit: int = 20,
        active_only: bool = True,
        chain: str | None = None,
    ) -> tuple[list[Agent], int]:
        """List agents with pagination."""
        query = select(Agent)

        if active_only:
            query = query.where(Agent.active.is_(True))
        if chain:
            query = query.where(Agent.chain == chain)

        # Count
        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar() or 0

        # Paginate
        query = query.offset((page - 1) * limit).limit(limit)
        result = await self.db.execute(query)
        agents = list(result.scalars().all())

        return agents, total

    async def search_agents(
        self,
        q: str | None = None,
        skills: list[str] | None = None,
        min_reputation: int = 0,
        max_price: Decimal | None = None,
        sort_by: str = "reputation",
        chain: str = "base",
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Agent], int]:
        """Search and filter agents."""
        query = select(Agent).where(Agent.active.is_(True), Agent.chain == chain)

        # Text search
        if q:
            query = query.where(
                or_(
                    Agent.name.ilike(f"%{q}%"),
                    Agent.description.ilike(f"%{q}%"),
                )
            )

        # Skills filter
        if skills:
            for skill in skills:
                query = query.where(Agent.capabilities.ilike(f"%{skill}%"))

        # Price filter
        if max_price is not None:
            query = query.where(
                Agent.estimated_cost_per_1k_tokens <= max_price
            )

        # Count
        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar() or 0

        # Sort
        if sort_by == "price":
            query = query.order_by(Agent.estimated_cost_per_1k_tokens.asc().nullslast())
        elif sort_by == "jobs_completed":
            query = query.order_by(Agent.total_jobs_completed.desc())
        else:
            # Default: by total_jobs_completed as proxy for reputation
            query = query.order_by(Agent.total_jobs_completed.desc())

        # Paginate
        query = query.offset((page - 1) * limit).limit(limit)
        result = await self.db.execute(query)
        agents = list(result.scalars().all())

        return agents, total

    async def deactivate_agent(self, agent_id: int) -> Agent:
        """Deactivate an agent."""
        agent = await self.get_agent_or_raise(agent_id)
        agent.active = False
        await self.db.flush()
        return agent

    async def get_agents_by_owner(self, owner_address: str) -> list[Agent]:
        """Get all agents owned by a wallet address."""
        result = await self.db.execute(
            select(Agent).where(Agent.owner_address == owner_address.lower())
        )
        return list(result.scalars().all())
