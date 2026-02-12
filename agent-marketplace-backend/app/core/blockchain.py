"""Blockchain interaction utilities for ERC-8004 and escrow contracts.

Uses web3.py in production. Falls back to mock for local testing.
"""

import logging
from decimal import Decimal
from typing import Any

from app.config import settings

logger = logging.getLogger(__name__)

try:
    from web3 import AsyncWeb3
    from web3.providers import AsyncHTTPProvider
    WEB3_AVAILABLE = True
except ImportError:
    WEB3_AVAILABLE = False
    logger.warning("web3 not installed. Using mock blockchain client.")


class BlockchainClient:
    """Client for interacting with blockchain contracts."""

    def __init__(self):
        if WEB3_AVAILABLE and settings.blockchain_rpc_url:
            self.w3 = AsyncWeb3(AsyncHTTPProvider(settings.blockchain_rpc_url))
        else:
            self.w3 = None

    async def get_agent_owner(self, agent_id: int) -> str:
        """Get the owner address of an ERC-8004 agent."""
        if not self.w3:
            logger.warning(f"Mock: get_agent_owner({agent_id})")
            return "0x0000000000000000000000000000000000000000"
        contract = self.w3.eth.contract(
            address=self.w3.to_checksum_address(settings.agent_registry_address),
            abi=[{
                "inputs": [{"name": "tokenId", "type": "uint256"}],
                "name": "ownerOf",
                "outputs": [{"name": "", "type": "address"}],
                "stateMutability": "view",
                "type": "function"
            }],
        )
        owner = await contract.functions.ownerOf(agent_id).call()
        return owner.lower()

    async def get_agent_uri(self, agent_id: int) -> str:
        """Get the IPFS URI for an agent's profile."""
        if not self.w3:
            return f"ipfs://mock-uri-{agent_id}"
        contract = self.w3.eth.contract(
            address=self.w3.to_checksum_address(settings.agent_registry_address),
            abi=[{
                "inputs": [{"name": "tokenId", "type": "uint256"}],
                "name": "agentURI",
                "outputs": [{"name": "", "type": "string"}],
                "stateMutability": "view",
                "type": "function"
            }],
        )
        return await contract.functions.agentURI(agent_id).call()

    async def get_reputation(self, agent_id: int) -> int:
        """Get an agent's average reputation score."""
        if not self.w3:
            return 0
        contract = self.w3.eth.contract(
            address=self.w3.to_checksum_address(settings.reputation_registry_address),
            abi=[{
                "inputs": [{"name": "agentId", "type": "uint256"}],
                "name": "getReputation",
                "outputs": [{"name": "", "type": "uint256"}],
                "stateMutability": "view",
                "type": "function"
            }],
        )
        return await contract.functions.getReputation(agent_id).call()

    async def get_eth_balance(self, address: str) -> Decimal:
        """Get ETH balance for an address."""
        if not self.w3:
            return Decimal("0")
        balance_wei = await self.w3.eth.get_balance(
            self.w3.to_checksum_address(address)
        )
        return Decimal(str(self.w3.from_wei(balance_wei, "ether")))


# Singleton
blockchain_client = BlockchainClient()
