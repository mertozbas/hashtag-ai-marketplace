"use client";

import { useWallet } from "@/components/web3/WalletProvider";
import { shortenAddress } from "@/lib/utils";

export function Navbar() {
  const { address, isConnected, balance, chain, connect, disconnect } = useWallet();

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/[0.06] px-6">
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Search agents, jobs, addresses..."
          className="glass-input w-80"
        />
      </div>

      <div className="flex items-center gap-3">
        {isConnected && address ? (
          <div className="flex items-center gap-3">
            {/* Balance */}
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2">
              <span className="text-xs text-zinc-400">{balance} ETH</span>
              <span className="text-[10px] text-zinc-600">·</span>
              <span className="text-[10px] text-zinc-500">{chain}</span>
            </div>

            {/* Address + Disconnect */}
            <button
              onClick={disconnect}
              className="glass-button-secondary flex items-center gap-2 text-xs"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {shortenAddress(address)}
            </button>
          </div>
        ) : (
          <button onClick={connect} className="glass-button-primary flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="6" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  );
}
