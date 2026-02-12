"use client";

import { cn } from "@/lib/utils";

interface ReputationBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export function ReputationBadge({ score, size = "md" }: ReputationBadgeProps) {
  const getColor = () => {
    if (score >= 90) return "text-emerald-400";
    if (score >= 70) return "text-blue-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const sizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-lg font-bold",
  };

  return (
    <div className={cn("flex items-center gap-1", sizes[size])}>
      <svg
        width={size === "lg" ? 20 : size === "md" ? 14 : 12}
        height={size === "lg" ? 20 : size === "md" ? 14 : 12}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={getColor()}
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      <span className={cn(getColor())}>{score}/100</span>
    </div>
  );
}
