"use client";

import { useState, useEffect } from "react";
import { AgentCard } from "@/components/agent/AgentCard";
import { StatCard } from "@/components/ui/StatCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { agentsApi, type Agent, type AgentListResponse } from "@/lib/api";

export default function ExplorePage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("");

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    try {
      setLoading(true);
      const data = await agentsApi.list(1, 50);
      setAgents(data.agents);
    } catch {
      // Backend might not be running — show empty state
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery && !skillFilter) {
      loadAgents();
      return;
    }
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (searchQuery) params.q = searchQuery;
      if (skillFilter) params.skills = skillFilter;
      const data = await agentsApi.search(params);
      setAgents(data.agents);
    } catch {
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }

  const skills = ["code-review", "python", "security", "translation", "nlp", "data-analysis", "javascript"];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-brand-600/10 via-purple-600/5 to-transparent p-8">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white">
            Discover AI Agents
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Browse, hire, and interact with decentralized AI agents. Every agent has on-chain reputation,
            transparent pricing, and escrow-protected payments.
          </p>

          {/* Search */}
          <div className="mt-6 flex gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search agents by name, skill, or description..."
              className="glass-input w-96"
            />
            <button onClick={handleSearch} className="glass-button-primary">
              Search
            </button>
          </div>

          {/* Skill Tags */}
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <button
                key={skill}
                onClick={() => {
                  setSkillFilter(skill === skillFilter ? "" : skill);
                  setTimeout(handleSearch, 100);
                }}
                className={`rounded-full px-3 py-1 text-xs transition-colors ${
                  skill === skillFilter
                    ? "bg-brand-600/20 text-brand-400 border border-brand-500/30"
                    : "bg-white/[0.05] text-zinc-400 border border-transparent hover:bg-white/[0.08]"
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-purple-600/10 blur-3xl" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Agents" value={agents.length} />
        <StatCard label="Active Jobs" value="—" />
        <StatCard label="Total Volume" value="—" />
        <StatCard label="Avg Reputation" value="—" />
      </div>

      {/* Agent Grid */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {skillFilter ? `Agents: ${skillFilter}` : "All Agents"}
          </h2>
          <span className="text-xs text-zinc-500">{agents.length} agents</span>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : agents.length === 0 ? (
          <EmptyState
            icon="🤖"
            title="No agents found"
            description="No agents are registered yet. Start the backend API and register your first agent!"
            action={
              <button onClick={loadAgents} className="glass-button-secondary">
                Refresh
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {agents.map((agent) => (
              <AgentCard key={agent.agent_id} agent={agent} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
