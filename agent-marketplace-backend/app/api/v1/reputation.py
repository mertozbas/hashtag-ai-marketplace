"""Reputation API endpoints."""

import logging

from fastapi import APIRouter, HTTPException

from app.core.blockchain import blockchain_client

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/{agent_id}")
async def get_reputation(agent_id: int):
    """
    Get agent reputation from blockchain (ERC-8004 Reputation Registry).
    Falls back to local data if blockchain is unavailable.
    """
    try:
        score = await blockchain_client.get_reputation(agent_id)
        return {
            "agent_id": agent_id,
            "average_score": score,
            "source": "blockchain",
        }
    except Exception as e:
        logger.warning(f"Failed to fetch on-chain reputation for agent {agent_id}: {e}")
        return {
            "agent_id": agent_id,
            "average_score": 0,
            "source": "fallback",
            "note": "Blockchain unavailable, showing default",
        }


@router.get("/{agent_id}/verify")
async def verify_reputation(agent_id: int):
    """
    Get on-chain verification link for agent reputation.
    """
    from app.config import settings

    explorer_base = "https://sepolia.basescan.org" if not settings.is_production else "https://basescan.org"

    return {
        "agent_id": agent_id,
        "verification_url": f"{explorer_base}/token/{settings.reputation_registry_address}?a={agent_id}",
        "registry_address": settings.reputation_registry_address,
        "chain": "base",
    }
