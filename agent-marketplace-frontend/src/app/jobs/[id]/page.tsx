"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { jobsApi, type Job } from "@/lib/api";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { shortenAddress, formatCurrency } from "@/lib/utils";
import { useWallet } from "@/components/web3/WalletProvider";

const STEP_ORDER = ["created", "assigned", "running", "completed", "approved"];

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params.id as string;
  const { address, isConnected } = useWallet();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadJob();
  }, [jobId]);

  async function loadJob() {
    try {
      setLoading(true);
      const j = await jobsApi.get(jobId);
      setJob(j);
    } catch {
      setJob(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: string) {
    if (!job) return;
    setActionLoading(true);
    try {
      let updated: Job;
      switch (action) {
        case "assign":
          updated = await jobsApi.assign(job.id);
          break;
        case "start":
          updated = await jobsApi.start(job.id);
          break;
        case "complete":
          updated = await jobsApi.complete(job.id, {
            result_uri: `ipfs://QmResult-${Date.now()}`,
            tokens_used: Math.floor(Math.random() * 20000) + 5000,
          });
          break;
        case "approve":
          updated = await jobsApi.approve(job.id, {
            client_address: address || job.client_address,
            reputation_score: 90,
          });
          break;
        default:
          return;
      }
      setJob(updated);
    } catch (err) {
      console.error("Action failed:", err);
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-5xl">404</span>
        <h2 className="mt-4 text-lg font-semibold text-white">Job not found</h2>
        <Link href="/jobs" className="mt-4 glass-button-secondary">
          Back to Jobs
        </Link>
      </div>
    );
  }

  const currentStep = STEP_ORDER.indexOf(job.status);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/jobs" className="text-xs text-zinc-500 hover:text-zinc-300">
            &larr; Back to Jobs
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-white">Job Details</h1>
        </div>
        <StatusBadge status={job.status} />
      </div>

      {/* Progress Pipeline */}
      {!["disputed", "cancelled"].includes(job.status) && (
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            {STEP_ORDER.map((step, idx) => {
              const isActive = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={step} className="flex items-center gap-2">
                  {idx > 0 && (
                    <div
                      className={`h-0.5 w-12 sm:w-20 ${
                        idx <= currentStep ? "bg-brand-500" : "bg-white/[0.08]"
                      }`}
                    />
                  )}
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-brand-600 text-white ring-2 ring-brand-400/30"
                          : isActive
                          ? "bg-brand-600/20 text-brand-400"
                          : "bg-white/[0.06] text-zinc-600"
                      }`}
                    >
                      {isActive && idx < currentStep ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span
                      className={`text-[10px] ${isCurrent ? "text-brand-400" : isActive ? "text-zinc-400" : "text-zinc-600"}`}
                    >
                      {step.charAt(0).toUpperCase() + step.slice(1)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Job Info */}
      <div className="glass-card p-6 space-y-5">
        {/* Prompt */}
        <div>
          <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Prompt</h3>
          <div className="mt-2 rounded-lg bg-black/30 p-4 text-sm text-zinc-300 font-mono whitespace-pre-wrap">
            {job.prompt}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-zinc-500">Agent</span>
            <Link href={`/agents/${job.agent_id}`} className="block text-sm text-brand-400 hover:underline">
              Agent #{job.agent_id}
            </Link>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Client</span>
            <p className="text-sm text-zinc-300 font-mono">{shortenAddress(job.client_address, 6)}</p>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Budget</span>
            <p className="text-sm text-white font-semibold">{formatCurrency(job.budget)}</p>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Model</span>
            <p className="text-sm text-zinc-300">{job.model}</p>
          </div>
          {job.tokens_used && (
            <div>
              <span className="text-xs text-zinc-500">Tokens Used</span>
              <p className="text-sm text-zinc-300">{job.tokens_used.toLocaleString()}</p>
            </div>
          )}
          {job.actual_cost && (
            <div>
              <span className="text-xs text-zinc-500">Actual Cost</span>
              <p className="text-sm text-zinc-300">{formatCurrency(job.actual_cost)}</p>
            </div>
          )}
          {job.reputation_score !== null && job.reputation_score !== undefined && (
            <div>
              <span className="text-xs text-zinc-500">Reputation Score</span>
              <p className="text-sm text-emerald-400">{job.reputation_score}/100</p>
            </div>
          )}
          {job.result_uri && (
            <div className="col-span-2">
              <span className="text-xs text-zinc-500">Result</span>
              <a
                href={job.result_uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-brand-400 hover:underline"
              >
                {job.result_uri}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {!["approved", "cancelled", "disputed"].includes(job.status) && (
        <div className="glass-card p-5">
          <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Actions</h3>
          <div className="flex gap-3">
            {job.status === "created" && (
              <button
                onClick={() => handleAction("assign")}
                disabled={actionLoading}
                className="glass-button-primary disabled:opacity-40"
              >
                {actionLoading ? "Processing..." : "Assign Agent"}
              </button>
            )}
            {job.status === "assigned" && (
              <button
                onClick={() => handleAction("start")}
                disabled={actionLoading}
                className="glass-button-primary disabled:opacity-40"
              >
                {actionLoading ? "Processing..." : "Start Execution"}
              </button>
            )}
            {job.status === "running" && (
              <button
                onClick={() => handleAction("complete")}
                disabled={actionLoading}
                className="glass-button-primary disabled:opacity-40"
              >
                {actionLoading ? "Processing..." : "Mark Complete"}
              </button>
            )}
            {job.status === "completed" && (
              <button
                onClick={() => handleAction("approve")}
                disabled={actionLoading}
                className="glass-button-primary disabled:opacity-40"
              >
                {actionLoading ? "Processing..." : "Approve & Pay"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
