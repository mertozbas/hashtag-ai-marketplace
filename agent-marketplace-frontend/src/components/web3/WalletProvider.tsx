"use client";

/**
 * Web3 Wallet provider using wagmi + RainbowKit.
 *
 * For MVP/demo mode, this wraps children and provides a mock wallet context.
 * In production, initialize with actual RainbowKit + wagmi config.
 */

import { createContext, useContext, useState, type ReactNode } from "react";

interface WalletState {
  address: string | null;
  isConnected: boolean;
  chain: string;
  balance: string;
  connect: () => void;
  disconnect: () => void;
}

const WalletContext = createContext<WalletState>({
  address: null,
  isConnected: false,
  chain: "base-sepolia",
  balance: "0",
  connect: () => {},
  disconnect: () => {},
});

export function useWallet() {
  return useContext(WalletContext);
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);

  const connect = () => {
    // Demo mode: simulate wallet connection
    setAddress("0x742d35Cc6634C0532925a3b844Bc9e7595f2bD0e");
  };

  const disconnect = () => {
    setAddress(null);
  };

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected: !!address,
        chain: "base-sepolia",
        balance: address ? "1.245" : "0",
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
