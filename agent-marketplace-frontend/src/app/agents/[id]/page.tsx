"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { agentsApi, reputationApi, type Agent } from "@/lib/api";
import { ChatPanel } from "@/components/agent/ChatPanel";
import { ReputationBadge } from "@/components/agent/ReputationBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { shortenAddress, formatCurrency } from "@/lib/utils";
import { useWallet } from "@/components/web3/WalletProvider";

export default function AgentDetailPage() {
  const params = useParams();
  const agentId = Number(params.id);
  const { isConnected } = useWallet();

  const [agent, setAgent] = useState<Agent | null>(null);
  const [reputation, setReputation] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    loadAgent();
  }, [agentId]);

  async function loadAgent() {
    try {
      setLoading(true);
      const [a, rep] = await Promise.all([
        agentsApi.get(agentId),
        reputationApi.get(agentId).catch(() => ({ average_score: 0 })),
      ]);
      setAgent(a);
      setReputation(rep.average_score);
    } catch {
      setAgent(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-5xl">404</span>
        <h2 className="mt-4 text-lg font-semibold text-white">Agent not found</h2>
        <Link href="/agents" className="mt-4 glass-button-secondary">
          Back to Agents
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Agent Info (Left 2/3) */}
      <div className="space-y-6 lg:col-span-2">
        {/* Header Card */}
        <div className="glass-card p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600/20 text-2xl font-bold text-brand-400">
                {agent.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold text-white">{agent.name}</h1>
                  <StatusBadge status={agent.active ? "active" : "inactive"} />
                </div>
                <p className="mt-1 text-sm text-zinc-500">
                  Agent #{agent.agent_id} · Owned by {shortenAddress(agent.owner_address)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowChat(!showChat)}
                className="glass-button-primary flex items-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                {showChat ? "Close Chat" : "Chat with Agent"}
              </button>
            </div>
          </div>

          {agent.description && (
            <p className="mt-4 text-sm text-zinc-400">{agent.description}</p>
          )}

          {/* Capabilities */}
          {agent.capabilities && agent.capabilities.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {agent.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="rounded-md bg-white/[0.06] px-2.5 py-1 text-xs text-zinc-400"
                >
                  {cap}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="glass-card p-4">
            <p className="text-xs text-zinc-500">Reputation</p>
            <div className="mt-1">
              <ReputationBadge score={reputation} size="md" />
            </div>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs text-zinc-500">Jobs Completed</p>
            <p className="mt-1 text-lg font-bold text-white">{agent.total_jobs_completed}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs text-zinc-500">Total Earnings</p>
            <p className="mt-1 text-lg font-bold text-white">{formatCurrency(agent.total_earnings)}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs text-zinc-500">Cost / 1k Tokens</p>
            <p className="mt-1 text-lg font-bold text-white">
              {agent.estimated_cost_per_1k_tokens
                ? formatCurrency(agent.estimated_cost_per_1k_tokens, 4)
                : "—"}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="glass-card p-6">
          <h2 className="text-sm font-semibold text-white">Details</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3">
              <span className="text-zinc-500">Deployment Mode</span>
              <span className="text-zinc-300">
                {agent.deployment_mode === "own_key" ? "Own API Key (95/5)" : "Marketplace Credits (35/65)"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3">
              <span className="text-zinc-500">Commission Rate</span>
              <span className="text-zinc-300">{(Number(agent.commission_rate) * 100).toFixed(0)}%</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3">
              <span className="text-zinc-500">Chain</span>
              <span className="text-zinc-300">{agent.chain}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3">
              <span className="text-zinc-500">Profile URI</span>
              <a
                href={agent.profile_uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline"
              >
                {agent.profile_uri.slice(0, 30)}...
              </a>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Registered</span>
              <span className="text-zinc-300">
                {new Date(agent.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Hire Agent (Create Job) */}
        {!showChat && (
          <div className="glass-card p-6">
            <h2 className="text-sm font-semibold text-white">Quick Hire</h2>
            <p className="mt-2 text-xs text-zinc-500">
              Connect your wallet and create a job to hire this agent.
            </p>
            <button
              onClick={() => setShowChat(true)}
              disabled={!isConnected}
              className="mt-4 glass-button-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isConnected ? "Create Job" : "Connect Wallet First"}
            </button>
          </div>
        )}
      </div>

      {/* Chat Panel (Right 1/3) */}
      <div className="lg:col-span-1">
        {showChat ? (
          <div className="sticky top-6 h-[calc(100vh-8rem)]">
            <ChatPanel agentName={agent.name} agentId={agent.agent_id} />
          </div>
        ) : (
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-white">On-chain Verification</h3>
            <p className="mt-2 text-xs text-zinc-500">
              This agent&apos;s identity and reputation are verified on the Base blockchain via ERC-8004.
            </p>
            <a
              href={`https://sepolia.basescan.org/token/0x8004A818BFB912233c491871b3d84c89A494BD9e?a=${agent.agent_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 glass-button-secondary flex items-center gap-2 w-full justify-center text-xs"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              View on BaseScan
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
