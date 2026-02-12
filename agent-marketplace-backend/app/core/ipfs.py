"""IPFS interaction via Pinata API."""

import json
import logging
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class IPFSClient:
    """Client for IPFS operations via Pinata."""

    def __init__(self):
        self.api_url = settings.ipfs_api_url
        self.gateway_url = settings.ipfs_gateway_url
        self.headers = {
            "pinata_api_key": settings.ipfs_api_key,
            "pinata_secret_api_key": settings.ipfs_api_secret,
        }

    async def upload_json(self, data: dict[str, Any], name: str = "data.json") -> str:
        """
        Upload JSON data to IPFS via Pinata.

        Returns:
            IPFS URI (ipfs://Qm...)
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/pinning/pinJSONToIPFS",
                headers=self.headers,
                json={
                    "pinataContent": data,
                    "pinataMetadata": {"name": name},
                },
                timeout=30,
            )
            response.raise_for_status()
            result = response.json()
            cid = result["IpfsHash"]
            logger.info(f"Uploaded to IPFS: {cid}")
            return f"ipfs://{cid}"

    async def upload_file(self, content: bytes, filename: str) -> str:
        """
        Upload a file to IPFS via Pinata.

        Returns:
            IPFS URI (ipfs://Qm...)
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/pinning/pinFileToIPFS",
                headers=self.headers,
                files={"file": (filename, content)},
                timeout=60,
            )
            response.raise_for_status()
            result = response.json()
            cid = result["IpfsHash"]
            return f"ipfs://{cid}"

    async def fetch(self, ipfs_uri: str) -> dict[str, Any]:
        """
        Fetch content from IPFS.

        Args:
            ipfs_uri: IPFS URI (ipfs://Qm... or just the CID)
        """
        cid = ipfs_uri.replace("ipfs://", "")
        url = f"{self.gateway_url}/{cid}"

        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=30)
            response.raise_for_status()
            return response.json()

    def get_gateway_url(self, ipfs_uri: str) -> str:
        """Convert an IPFS URI to a gateway URL."""
        cid = ipfs_uri.replace("ipfs://", "")
        return f"{self.gateway_url}/{cid}"


# Singleton
ipfs_client = IPFSClient()
