"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

interface ChatPanelProps {
  agentName: string;
  agentId: number;
  onSendJob?: (prompt: string) => void;
}

export function ChatPanel({ agentName, agentId, onSendJob }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "sys-1",
      role: "system",
      content: `Connected to ${agentName} (Agent #${agentId}). Send a message to create a job.`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Simulate agent response (in production, this would stream from Strands SDK)
    setIsStreaming(true);
    const agentMsg: Message = {
      id: `agent-${Date.now()}`,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, agentMsg]);

    // Simulated streaming response
    const mockResponse = `I'll analyze your request. Creating a job for Agent #${agentId}...\n\nProcessing your task: "${input.trim()}"\n\nJob created successfully. You can track the progress in the Jobs section.`;
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < mockResponse.length) {
        const chunk = mockResponse.slice(idx, idx + 3);
        idx += 3;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === agentMsg.id ? { ...m, content: m.content + chunk } : m
          )
        );
      } else {
        clearInterval(interval);
        setIsStreaming(false);
      }
    }, 30);

    if (onSendJob) {
      onSendJob(input.trim());
    }
    setInput("");
  };

  return (
    <div className="flex h-full flex-col glass-card overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
        <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-sm font-medium text-white">{agentName}</span>
        <span className="text-xs text-zinc-500">Agent #{agentId}</span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-brand-600 text-white"
                  : msg.role === "system"
                  ? "bg-white/[0.03] text-zinc-500 italic text-xs"
                  : "bg-white/[0.06] text-zinc-300"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.role === "assistant" && isStreaming && msg.content.length > 0 && (
                <span className="inline-block w-1.5 h-4 ml-0.5 bg-brand-400 animate-pulse" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-white/[0.06] p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${agentName} anything...`}
            className="glass-input flex-1"
            disabled={isStreaming}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="glass-button-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isStreaming ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
