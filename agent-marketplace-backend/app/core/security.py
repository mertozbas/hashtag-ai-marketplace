"""Security utilities: API key encryption, wallet signature verification."""

import base64
import hashlib
import hmac
import logging

from cryptography.fernet import Fernet

from app.config import settings

logger = logging.getLogger(__name__)


def _get_fernet() -> Fernet:
    """Get Fernet instance from encryption key."""
    key = settings.api_key_encryption_key.encode()
    # Derive a valid Fernet key from the config key
    derived = hashlib.sha256(key).digest()
    fernet_key = base64.urlsafe_b64encode(derived)
    return Fernet(fernet_key)


def encrypt_api_key(api_key: str) -> str:
    """Encrypt an API key for storage."""
    f = _get_fernet()
    return f.encrypt(api_key.encode()).decode()


def decrypt_api_key(encrypted_key: str) -> str:
    """Decrypt a stored API key."""
    f = _get_fernet()
    return f.decrypt(encrypted_key.encode()).decode()


def verify_wallet_signature(message: str, signature: str, address: str) -> bool:
    """
    Verify an Ethereum wallet signature (EIP-191).
    In production, use web3.py's Account.recover_message.
    """
    try:
        from eth_account.messages import encode_defunct
        from web3 import Web3

        w3 = Web3()
        msg = encode_defunct(text=message)
        recovered = w3.eth.account.recover_message(msg, signature=signature)
        return recovered.lower() == address.lower()
    except Exception as e:
        logger.error(f"Signature verification failed: {e}")
        return False


def generate_api_key_hash(api_key: str) -> str:
    """Generate a hash for API key comparison without storing the key."""
    return hmac.new(
        settings.secret_key.encode(),
        api_key.encode(),
        hashlib.sha256,
    ).hexdigest()
