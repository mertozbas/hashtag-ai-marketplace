"""Application configuration."""

from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # App
    app_name: str = "AgentMarketplace"
    app_env: str = "development"
    debug: bool = True
    api_version: str = "v1"

    # Server
    host: str = "0.0.0.0"
    port: int = 8000

    # Database
    database_url: str = "sqlite+aiosqlite:///./agent_marketplace.db"

    # Redis
    redis_url: str = "redis://redis:6379/0"

    # Blockchain
    blockchain_rpc_url: str = "https://sepolia.base.org"
    chain_id: int = 84532
    marketplace_wallet_address: str = ""
    marketplace_private_key: str = ""

    # Contract Addresses
    agent_registry_address: str = ""
    reputation_registry_address: str = ""
    job_escrow_address: str = ""
    credit_purchase_address: str = ""

    # IPFS
    ipfs_api_url: str = "https://api.pinata.cloud"
    ipfs_api_key: str = ""
    ipfs_api_secret: str = ""
    ipfs_gateway_url: str = "https://gateway.pinata.cloud/ipfs"

    # Marketplace API Keys
    marketplace_openai_key: str = ""
    marketplace_anthropic_key: str = ""

    # Security
    secret_key: str = "change-me-in-production"
    api_key_encryption_key: str = "change-me-32-bytes-key-here!!!!"

    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:8000"]

    # Celery
    celery_broker_url: str = "redis://redis:6379/1"
    celery_result_backend: str = "redis://redis:6379/2"

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
