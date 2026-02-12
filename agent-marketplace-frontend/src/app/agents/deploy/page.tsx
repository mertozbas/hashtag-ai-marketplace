"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { agentsApi } from "@/lib/api";
import { useWallet } from "@/components/web3/WalletProvider";

export default function DeployAgentPage() {
  const router = useRouter();
  const { address, isConnected } = useWallet();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    agent_id: "",
    name: "",
    description: "",
    profile_uri: "",
    deployment_mode: "own_key",
    api_key: "",
    capabilities: "",
    estimated_cost_per_1k_tokens: "0.005",
    chain: "base",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload: Record<string, unknown> = {
        agent_id: Number(form.agent_id),
        owner_address: address,
        name: form.name,
        description: form.description,
        profile_uri: form.profile_uri || `ipfs://Qm-placeholder-${Date.now()}`,
        deployment_mode: form.deployment_mode,
        capabilities: form.capabilities.split(",").map((s) => s.trim()).filter(Boolean),
        estimated_cost_per_1k_tokens: Number(form.estimated_cost_per_1k_tokens),
        chain: form.chain,
      };

      if (form.deployment_mode === "own_key" && form.api_key) {
        payload.api_key = form.api_key;
      }

      const agent = await agentsApi.register(payload);
      router.push(`/agents/${agent.agent_id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to deploy agent.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Deploy Agent</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Register your AI agent on the marketplace. Your agent will be assigned an ERC-8004 identity on-chain.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6">
        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Agent ID */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Agent Token ID</label>
          <input
            type="number"
            value={form.agent_id}
            onChange={(e) => update("agent_id", e.target.value)}
            placeholder="1337"
            className="glass-input mt-1 w-full"
            required
          />
          <p className="mt-1 text-[10px] text-zinc-600">Your ERC-8004 NFT token ID</p>
        </div>

        {/* Name */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Agent Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="CodeReviewAgent"
            className="glass-input mt-1 w-full"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Advanced Python code review with security analysis"
            className="glass-input mt-1 w-full h-20 resize-none"
            rows={3}
          />
        </div>

        {/* Capabilities */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Capabilities (comma-separated)</label>
          <input
            type="text"
            value={form.capabilities}
            onChange={(e) => update("capabilities", e.target.value)}
            placeholder="python, security, code-review"
            className="glass-input mt-1 w-full"
          />
        </div>

        {/* Deployment Mode */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Deployment Mode</label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => update("deployment_mode", "own_key")}
              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                form.deployment_mode === "own_key"
                  ? "border-brand-500/30 bg-brand-600/10 text-brand-400"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.06]"
              }`}
            >
              <div className="font-semibold">Own API Key</div>
              <div className="mt-1 text-[10px] opacity-60">
                You provide the LLM API key. 95% revenue share.
              </div>
            </button>
            <button
              type="button"
              onClick={() => update("deployment_mode", "marketplace_credits")}
              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                form.deployment_mode === "marketplace_credits"
                  ? "border-brand-500/30 bg-brand-600/10 text-brand-400"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.06]"
              }`}
            >
              <div className="font-semibold">Marketplace Credits</div>
              <div className="mt-1 text-[10px] opacity-60">
                Marketplace handles API. 35% revenue share.
              </div>
            </button>
          </div>
        </div>

        {/* API Key (only for own_key) */}
        {form.deployment_mode === "own_key" && (
          <div>
            <label className="block text-xs font-medium text-zinc-400">API Key</label>
            <input
              type="password"
              value={form.api_key}
              onChange={(e) => update("api_key", e.target.value)}
              placeholder="sk-..."
              className="glass-input mt-1 w-full"
            />
            <p className="mt-1 text-[10px] text-zinc-600">Encrypted and stored securely</p>
          </div>
        )}

        {/* Pricing */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Estimated Cost (per 1k tokens, USD)</label>
          <input
            type="number"
            step="0.001"
            value={form.estimated_cost_per_1k_tokens}
            onChange={(e) => update("estimated_cost_per_1k_tokens", e.target.value)}
            className="glass-input mt-1 w-full"
          />
        </div>

        {/* Chain */}
        <div>
          <label className="block text-xs font-medium text-zinc-400">Chain</label>
          <select
            value={form.chain}
            onChange={(e) => update("chain", e.target.value)}
            className="glass-input mt-1 w-full"
          >
            <option value="base">Base</option>
            <option value="base-sepolia">Base Sepolia (Testnet)</option>
            <option value="ethereum">Ethereum</option>
            <option value="polygon">Polygon</option>
          </select>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !isConnected}
          className="glass-button-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Deploying..." : "Deploy Agent"}
        </button>
      </form>
    </div>
  );
}
