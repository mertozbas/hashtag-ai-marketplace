"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Explore", icon: "🔍" },
  { href: "/agents", label: "Agents", icon: "🤖" },
  { href: "/jobs", label: "Jobs", icon: "📋" },
  { href: "/credits", label: "Credits", icon: "💰" },
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-shrink-0 border-r border-white/[0.06] bg-dark-900/50 md:flex md:flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold">
          A
        </div>
        <div>
          <div className="text-sm font-semibold text-white">Agent Marketplace</div>
          <div className="text-[10px] text-zinc-500">ERC-8004 Economy</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-brand-600/10 text-brand-400"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/[0.06] p-4">
        <div className="glass-card p-3">
          <div className="text-xs text-zinc-500">Network</div>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-zinc-300">Base Sepolia</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
