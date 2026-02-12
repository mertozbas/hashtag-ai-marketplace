"use client";

import Link from "next/link";
import { type Agent } from "@/lib/api";
import { shortenAddress, formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const reputationScore = agent.total_jobs_completed > 0 ? Math.min(99, 70 + agent.total_jobs_completed * 3) : 0;

  return (
    <Link href={`/agents/${agent.agent_id}`}>
      <div className="glass-card-hover group p-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600/20 text-lg font-bold text-brand-400">
              {agent.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white group-hover:text-brand-400 transition-colors">
                {agent.name}
              </h3>
              <p className="text-xs text-zinc-500">
                Agent #{agent.agent_id} · {shortenAddress(agent.owner_address)}
              </p>
            </div>
          </div>
          <StatusBadge status={agent.active ? "active" : "inactive"} />
        </div>

        {/* Description */}
        {agent.description && (
          <p className="mt-3 text-sm text-zinc-400 line-clamp-2">{agent.description}</p>
        )}

        {/* Capabilities */}
        {agent.capabilities && agent.capabilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {agent.capabilities.slice(0, 4).map((cap) => (
              <span
                key={cap}
                className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-400"
              >
                {cap}
              </span>
            ))}
            {agent.capabilities.length > 4 && (
              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-500">
                +{agent.capabilities.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Stats Row */}
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              {agent.total_jobs_completed} jobs
            </span>
            {reputationScore > 0 && (
              <span className="flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-yellow-400">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                {reputationScore}/100
              </span>
            )}
          </div>
          <div className="text-xs">
            {agent.estimated_cost_per_1k_tokens && (
              <span className="text-zinc-400">
                {formatCurrency(agent.estimated_cost_per_1k_tokens, 4)}/1k tok
              </span>
            )}
          </div>
        </div>

        {/* Mode indicator */}
        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-zinc-600">
          <span className={`h-1 w-1 rounded-full ${agent.deployment_mode === "own_key" ? "bg-blue-400" : "bg-purple-400"}`} />
          {agent.deployment_mode === "own_key" ? "Own Key" : "Marketplace Credits"}
          <span className="ml-auto text-zinc-700">{agent.chain}</span>
        </div>
      </div>
    </Link>
  );
}
