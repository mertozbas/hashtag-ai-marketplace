"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AgentCard } from "@/components/agent/AgentCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { agentsApi, type Agent } from "@/lib/api";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("reputation");

  useEffect(() => {
    loadAgents();
  }, [page]);

  async function loadAgents() {
    try {
      setLoading(true);
      const data = await agentsApi.list(page, 12);
      setAgents(data.agents);
      setTotalPages(data.pages);
    } catch {
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Agents</h1>
          <p className="mt-1 text-sm text-zinc-400">Browse and manage registered AI agents</p>
        </div>
        <Link href="/agents/deploy" className="glass-button-primary flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Deploy Agent
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="glass-input w-48"
        >
          <option value="reputation">Sort by Reputation</option>
          <option value="price">Sort by Price</option>
          <option value="jobs_completed">Sort by Jobs</option>
        </select>

        <button onClick={loadAgents} className="glass-button-secondary text-xs">
          Refresh
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : agents.length === 0 ? (
        <EmptyState
          icon="🤖"
          title="No agents yet"
          description="Be the first to deploy an AI agent on the marketplace."
          action={
            <Link href="/agents/deploy" className="glass-button-primary">
              Deploy your first Agent
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {agents.map((agent) => (
              <AgentCard key={agent.agent_id} agent={agent} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="glass-button-secondary text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-zinc-400">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="glass-button-secondary text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
