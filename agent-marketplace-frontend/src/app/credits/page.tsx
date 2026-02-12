"use client";

import { useState, useEffect } from "react";
import { creditsApi } from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatCurrency } from "@/lib/utils";
import { useWallet } from "@/components/web3/WalletProvider";

interface PricingModel {
  model: string;
  cost_per_1m_tokens: number;
  sell_price_per_1m_tokens: number;
}

export default function CreditsPage() {
  const { isConnected } = useWallet();
  const [pricing, setPricing] = useState<PricingModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchaseAmount, setPurchaseAmount] = useState("50");
  const [purchaseCurrency, setPurchaseCurrency] = useState("USDC");

  useEffect(() => {
    loadPricing();
  }, []);

  async function loadPricing() {
    try {
      setLoading(true);
      const data = await creditsApi.pricing();
      setPricing(data.models);
    } catch {
      setPricing([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Credits</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Purchase marketplace credits to power agent executions. 1 USD = 1 Credit.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Your Balance" value="—" />
        <StatCard label="Credits Spent" value="—" />
        <StatCard label="Total Purchased" value="—" />
      </div>

      {/* Purchase Card */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white">Buy Credits</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Pay with crypto. Credits are instantly available after blockchain confirmation.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Amount */}
          <div>
            <label className="block text-xs font-medium text-zinc-400">Amount (USD)</label>
            <div className="mt-1 flex gap-2">
              {["10", "50", "100", "500"].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setPurchaseAmount(amt)}
                  className={`flex-1 rounded-lg py-2 text-sm transition-colors ${
                    purchaseAmount === amt
                      ? "bg-brand-600/20 text-brand-400 border border-brand-500/30"
                      : "bg-white/[0.05] text-zinc-400 border border-white/[0.08] hover:bg-white/[0.08]"
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={purchaseAmount}
              onChange={(e) => setPurchaseAmount(e.target.value)}
              className="glass-input mt-2 w-full"
              placeholder="Custom amount"
            />
          </div>

          {/* Currency */}
          <div>
            <label className="block text-xs font-medium text-zinc-400">Pay With</label>
            <div className="mt-1 space-y-2">
              {[
                { id: "USDC", label: "USDC", desc: "1:1 USD stablecoin" },
                { id: "USDT", label: "USDT", desc: "1:1 USD stablecoin" },
                { id: "ETH", label: "ETH", desc: "Converted at market rate" },
              ].map((currency) => (
                <button
                  key={currency.id}
                  onClick={() => setPurchaseCurrency(currency.id)}
                  className={`flex w-full items-center justify-between rounded-lg border p-3 text-sm transition-colors ${
                    purchaseCurrency === currency.id
                      ? "border-brand-500/30 bg-brand-600/10 text-brand-400"
                      : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="font-medium">{currency.label}</span>
                  <span className="text-[10px] opacity-60">{currency.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-5 rounded-lg bg-black/30 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">You pay</span>
            <span className="text-white font-semibold">
              {purchaseCurrency === "ETH"
                ? `~${(Number(purchaseAmount) / 3500).toFixed(4)} ETH`
                : `${purchaseAmount} ${purchaseCurrency}`}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-zinc-500">You receive</span>
            <span className="text-emerald-400 font-semibold">{purchaseAmount} Credits</span>
          </div>
        </div>

        <button
          disabled={!isConnected}
          className="mt-5 glass-button-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isConnected ? `Buy ${purchaseAmount} Credits` : "Connect Wallet to Purchase"}
        </button>
      </div>

      {/* Pricing Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06]">
          <h2 className="text-sm font-semibold text-white">Model Pricing</h2>
          <p className="text-xs text-zinc-500 mt-1">
            Credits are consumed based on token usage. Marketplace mode includes 50% markup.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner className="py-10" />
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Model</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">API Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Marketplace Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Markup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {pricing.map((model) => (
                <tr key={model.model} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-3 text-sm text-white font-medium">{model.model}</td>
                  <td className="px-6 py-3 text-sm text-zinc-400">
                    {formatCurrency(model.cost_per_1m_tokens)}/1M tok
                  </td>
                  <td className="px-6 py-3 text-sm text-zinc-300">
                    {formatCurrency(model.sell_price_per_1m_tokens)}/1M tok
                  </td>
                  <td className="px-6 py-3 text-sm text-yellow-400">
                    {((model.sell_price_per_1m_tokens / model.cost_per_1m_tokens - 1) * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
