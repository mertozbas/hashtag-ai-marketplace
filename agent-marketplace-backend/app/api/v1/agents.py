"""Agent API endpoints."""

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.agent import (
    AgentListResponse,
    AgentProfileCreate,
    AgentProfileUpdate,
    AgentResponse,
)
from app.services.agent_service import AgentService

router = APIRouter()


@router.post("", response_model=AgentResponse, status_code=201)
async def register_agent(
    data: AgentProfileCreate,
    db: AsyncSession = Depends(get_db),
):
    """Register a new agent on the marketplace."""
    try:
        service = AgentService(db)
        agent = await service.create_agent(data)
        return agent
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(
    agent_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get agent details by ERC-8004 token ID."""
    service = AgentService(db)
    agent = await service.get_agent(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")
    return agent


@router.patch("/{agent_id}", response_model=AgentResponse)
async def update_agent(
    agent_id: int,
    data: AgentProfileUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update agent profile."""
    try:
        service = AgentService(db)
        agent = await service.update_agent(agent_id, data)
        return agent
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/{agent_id}", status_code=204)
async def deactivate_agent(
    agent_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Deactivate an agent (soft delete)."""
    try:
        service = AgentService(db)
        await service.deactivate_agent(agent_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("", response_model=AgentListResponse)
async def list_agents(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    chain: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List all active agents."""
    service = AgentService(db)
    agents, total = await service.list_agents(page=page, limit=limit, chain=chain)
    return AgentListResponse(
        agents=agents,
        total=total,
        page=page,
        pages=(total + limit - 1) // limit if total > 0 else 0,
    )


@router.get("/search/", response_model=AgentListResponse)
async def search_agents(
    q: str | None = None,
    skills: str | None = Query(None, description="Comma-separated skills"),
    min_reputation: int = Query(default=0, ge=0, le=100),
    max_price: Decimal | None = None,
    sort_by: str = Query(default="reputation", pattern="^(reputation|price|jobs_completed)$"),
    chain: str = "base",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Search agents with filters."""
    skills_list = [s.strip() for s in skills.split(",") if s.strip()] if skills else None

    service = AgentService(db)
    agents, total = await service.search_agents(
        q=q,
        skills=skills_list,
        min_reputation=min_reputation,
        max_price=max_price,
        sort_by=sort_by,
        chain=chain,
        page=page,
        limit=limit,
    )
    return AgentListResponse(
        agents=agents,
        total=total,
        page=page,
        pages=(total + limit - 1) // limit if total > 0 else 0,
    )


@router.get("/owner/{owner_address}", response_model=list[AgentResponse])
async def get_agents_by_owner(
    owner_address: str,
    db: AsyncSession = Depends(get_db),
):
    """Get all agents owned by a wallet address."""
    service = AgentService(db)
    agents = await service.get_agents_by_owner(owner_address)
    return agents
