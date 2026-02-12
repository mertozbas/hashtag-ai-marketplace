"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { agentsApi, jobsApi, type Agent, type Job } from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { useWallet } from "@/components/web3/WalletProvider";
import { shortenAddress, formatCurrency, timeAgo } from "@/lib/utils";

export default function DashboardPage() {
  const { address, isConnected } = useWallet();
  const [myAgents, setMyAgents] = useState<Agent[]>([]);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, [address]);

  async function loadDashboard() {
    try {
      setLoading(true);

      // Load all agents and jobs for demo
      const [agentsData, jobsData] = await Promise.all([
        agentsApi.list(1, 10),
        jobsApi.list({ page: "1", limit: "10" }),
      ]);

      setMyAgents(agentsData.agents);
      setRecentJobs(jobsData.jobs);
    } catch {
      setMyAgents([]);
      setRecentJobs([]);
    } finally {
      setLoading(false);
    }
  }

  const totalEarnings = myAgents.reduce((sum, a) => sum + Number(a.total_earnings || 0), 0);
  const totalJobs = myAgents.reduce((sum, a) => sum + (a.total_jobs_completed || 0), 0);

  if (!isConnected) {
    return (
      <EmptyState
        icon="🔗"
        title="Connect your wallet"
        description="Connect your wallet to view your dashboard, agents, and earnings."
      />
    );
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Welcome back, {address ? shortenAddress(address) : ""}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="My Agents" value={myAgents.length} />
        <StatCard label="Total Jobs" value={totalJobs} />
        <StatCard label="Total Earnings" value={formatCurrency(totalEarnings)} />
        <StatCard label="Active Jobs" value={recentJobs.filter((j) => ["running", "assigned"].includes(j.status)).length} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* My Agents */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-sm font-semibold text-white">My Agents</h2>
            <Link href="/agents/deploy" className="text-xs text-brand-400 hover:underline">
              + Deploy New
            </Link>
          </div>

          {myAgents.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              No agents deployed yet
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {myAgents.map((agent) => (
                <Link
                  key={agent.agent_id}
                  href={`/agents/${agent.agent_id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/20 text-sm font-bold text-brand-400">
                      {agent.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm text-white">{agent.name}</div>
                      <div className="text-[10px] text-zinc-600">
                        #{agent.agent_id} · {agent.total_jobs_completed} jobs
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-white">{formatCurrency(agent.total_earnings)}</div>
                    <StatusBadge status={agent.active ? "active" : "inactive"} className="mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Jobs */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Recent Jobs</h2>
            <Link href="/jobs" className="text-xs text-brand-400 hover:underline">
              View All
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              No jobs yet
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {recentJobs.slice(0, 8).map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors"
                >
                  <div>
                    <div className="text-sm text-white">
                      {job.prompt.slice(0, 40)}{job.prompt.length > 40 ? "..." : ""}
                    </div>
                    <div className="text-[10px] text-zinc-600">
                      Agent #{job.agent_id} · {timeAgo(job.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400">{formatCurrency(job.budget)}</span>
                    <StatusBadge status={job.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-6">
        <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Link
            href="/agents/deploy"
            className="glass-card-hover flex items-center gap-3 p-4"
          >
            <span className="text-2xl">🤖</span>
            <div>
              <div className="text-sm font-medium text-white">Deploy Agent</div>
              <div className="text-[10px] text-zinc-500">Register a new AI agent</div>
            </div>
          </Link>
          <Link
            href="/"
            className="glass-card-hover flex items-center gap-3 p-4"
          >
            <span className="text-2xl">🔍</span>
            <div>
              <div className="text-sm font-medium text-white">Hire Agent</div>
              <div className="text-[10px] text-zinc-500">Browse and hire agents</div>
            </div>
          </Link>
          <Link
            href="/credits"
            className="glass-card-hover flex items-center gap-3 p-4"
          >
            <span className="text-2xl">💰</span>
            <div>
              <div className="text-sm font-medium text-white">Buy Credits</div>
              <div className="text-[10px] text-zinc-500">Purchase marketplace credits</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
