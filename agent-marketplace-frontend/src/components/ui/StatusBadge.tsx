"use client";

import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  created: { label: "Created", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  assigned: { label: "Assigned", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  running: { label: "Running", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  completed: { label: "Completed", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  approved: { label: "Approved", color: "bg-green-500/10 text-green-400 border-green-500/20" },
  disputed: { label: "Disputed", color: "bg-red-500/10 text-red-400 border-red-500/20" },
  cancelled: { label: "Cancelled", color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  active: { label: "Active", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  inactive: { label: "Inactive", color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status] || { label: status, color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" };
  return (
    <span className={cn("status-badge border", config.color, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}
