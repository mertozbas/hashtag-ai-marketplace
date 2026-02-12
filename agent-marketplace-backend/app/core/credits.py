"""Credit system: pricing, cost calculation, balance management."""

import logging
from decimal import Decimal
from typing import Any

logger = logging.getLogger(__name__)


class CreditSystem:
    """
    Manages the credit-based payment system for marketplace_credits mode agents.
    Credits are pegged 1:1 to USD.
    """

    # Actual API costs (USD per 1M tokens)
    COST_PRICES: dict[str, Decimal] = {
        "gpt-4o": Decimal("2.50"),
        "gpt-4-turbo": Decimal("10.00"),
        "gpt-4o-mini": Decimal("0.15"),
        "claude-sonnet-4": Decimal("3.00"),
        "claude-opus-4": Decimal("15.00"),
        "claude-haiku-4": Decimal("0.25"),
    }

    # Sell prices to customers (50% markup)
    SELL_PRICES: dict[str, Decimal] = {
        "gpt-4o": Decimal("3.75"),
        "gpt-4-turbo": Decimal("15.00"),
        "gpt-4o-mini": Decimal("0.225"),
        "claude-sonnet-4": Decimal("4.50"),
        "claude-opus-4": Decimal("22.50"),
        "claude-haiku-4": Decimal("0.375"),
    }

    # Commission splits
    OWN_KEY_AGENT_SHARE = Decimal("0.95")
    OWN_KEY_MARKETPLACE_SHARE = Decimal("0.05")
    CREDITS_AGENT_SHARE = Decimal("0.35")
    CREDITS_MARKETPLACE_SHARE = Decimal("0.65")

    def estimate_cost(self, model: str, estimated_tokens: int) -> Decimal:
        """Estimate the credit cost for a job."""
        sell_price = self.SELL_PRICES.get(model)
        if not sell_price:
            raise ValueError(f"Unknown model: {model}. Supported: {list(self.SELL_PRICES.keys())}")
        return (Decimal(str(estimated_tokens)) / Decimal("1000000")) * sell_price

    def calculate_actual_cost(self, model: str, actual_tokens: int) -> dict[str, Decimal]:
        """
        Calculate actual cost breakdown after job completion.

        Returns:
            Dict with sell_cost, api_cost, and marketplace_profit.
        """
        sell_price = self.SELL_PRICES.get(model, Decimal("5.00"))
        cost_price = self.COST_PRICES.get(model, Decimal("3.00"))
        tokens_m = Decimal(str(actual_tokens)) / Decimal("1000000")

        sell_cost = tokens_m * sell_price
        api_cost = tokens_m * cost_price
        marketplace_profit = sell_cost - api_cost

        return {
            "sell_cost": sell_cost,
            "api_cost": api_cost,
            "marketplace_profit": marketplace_profit,
        }

    def calculate_payment_split(
        self,
        amount: Decimal,
        deployment_mode: str,
    ) -> dict[str, Decimal]:
        """
        Calculate payment distribution between agent owner and marketplace.

        Args:
            amount: Total payment amount.
            deployment_mode: 'own_key' or 'marketplace_credits'.

        Returns:
            Dict with agent_amount and marketplace_amount.
        """
        if deployment_mode == "own_key":
            agent_amount = amount * self.OWN_KEY_AGENT_SHARE
            marketplace_amount = amount * self.OWN_KEY_MARKETPLACE_SHARE
        else:
            agent_amount = amount * self.CREDITS_AGENT_SHARE
            marketplace_amount = amount * self.CREDITS_MARKETPLACE_SHARE

        return {
            "agent_amount": agent_amount,
            "marketplace_amount": marketplace_amount,
        }

    def get_pricing_info(self) -> list[dict[str, Any]]:
        """Get pricing information for all supported models."""
        pricing = []
        for model in self.SELL_PRICES:
            pricing.append({
                "model": model,
                "cost_per_1m_tokens": float(self.COST_PRICES[model]),
                "sell_price_per_1m_tokens": float(self.SELL_PRICES[model]),
                "markup_percentage": float(
                    ((self.SELL_PRICES[model] - self.COST_PRICES[model]) / self.COST_PRICES[model]) * 100
                ),
            })
        return pricing

    @staticmethod
    def estimate_tokens(prompt: str) -> int:
        """Rough token estimation (4 chars ≈ 1 token)."""
        return len(prompt) // 4


# Singleton
credit_system = CreditSystem()
