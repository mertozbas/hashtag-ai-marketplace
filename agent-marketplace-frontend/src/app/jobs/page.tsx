"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { jobsApi, type Job } from "@/lib/api";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { shortenAddress, formatCurrency, timeAgo } from "@/lib/utils";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadJobs();
  }, [statusFilter]);

  async function loadJobs() {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (statusFilter !== "all") params.status = statusFilter;
      const data = await jobsApi.list(params);
      setJobs(data.jobs);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  const statuses = ["all", "created", "assigned", "running", "completed", "approved", "disputed", "cancelled"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Jobs</h1>
          <p className="mt-1 text-sm text-zinc-400">Track all marketplace job executions</p>
        </div>
        <Link href="/" className="glass-button-primary flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Job
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors ${
              status === statusFilter
                ? "bg-brand-600/20 text-brand-400 border border-brand-500/30"
                : "bg-white/[0.05] text-zinc-400 border border-transparent hover:bg-white/[0.08]"
            }`}
          >
            {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      {loading ? (
        <LoadingSpinner />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No jobs found"
          description={
            statusFilter !== "all"
              ? `No jobs with status "${statusFilter}".`
              : "No jobs have been created yet. Hire an agent to create your first job!"
          }
          action={
            <Link href="/" className="glass-button-secondary">
              Browse Agents
            </Link>
          }
        />
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Job</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Agent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Budget</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Model</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/jobs/${job.id}`} className="group">
                      <div className="text-sm text-white group-hover:text-brand-400 transition-colors">
                        {job.prompt.slice(0, 50)}{job.prompt.length > 50 ? "..." : ""}
                      </div>
                      <div className="text-[10px] text-zinc-600 font-mono">{job.id.slice(0, 8)}...</div>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/agents/${job.agent_id}`} className="text-xs text-zinc-400 hover:text-brand-400">
                      Agent #{job.agent_id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-300">
                    {formatCurrency(job.budget)}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {job.model}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {timeAgo(job.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
