/**
 * Backend API client for Agent Marketplace.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "API error");
  }
  return res.json();
}

// ─── Agents ─────────────────────────────────────────────
export interface Agent {
  id: number;
  agent_id: number;
  owner_address: string;
  name: string;
  description: string | null;
  profile_uri: string;
  deployment_mode: string;
  credit_balance: string;
  commission_rate: string;
  total_earnings: string;
  total_jobs_completed: number;
  active: boolean;
  chain: string;
  capabilities: string[];
  estimated_cost_per_1k_tokens: string | null;
  created_at: string;
}

export interface AgentListResponse {
  agents: Agent[];
  total: number;
  page: number;
  pages: number;
}

export const agentsApi = {
  list: (page = 1, limit = 20) =>
    request<AgentListResponse>(`/agents?page=${page}&limit=${limit}`),

  get: (agentId: number) =>
    request<Agent>(`/agents/${agentId}`),

  search: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return request<AgentListResponse>(`/agents/search/?${qs}`);
  },

  register: (data: Record<string, unknown>) =>
    request<Agent>("/agents", { method: "POST", body: JSON.stringify(data) }),

  update: (agentId: number, data: Record<string, unknown>) =>
    request<Agent>(`/agents/${agentId}`, { method: "PATCH", body: JSON.stringify(data) }),
};

// ─── Jobs ───────────────────────────────────────────────
export interface Job {
  id: string;
  job_id: number | null;
  client_address: string;
  agent_id: number;
  prompt: string;
  model: string;
  budget: string;
  actual_cost: string | null;
  status: string;
  result_uri: string | null;
  tokens_used: number | null;
  reputation_score: number | null;
  created_at: string;
  completed_at: string | null;
}

export interface JobListResponse {
  jobs: Job[];
  total: number;
  page: number;
  pages: number;
}

export const jobsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params)}` : "";
    return request<JobListResponse>(`/jobs${qs}`);
  },

  get: (jobId: string) =>
    request<Job>(`/jobs/${jobId}`),

  create: (data: Record<string, unknown>) =>
    request<Job>("/jobs", { method: "POST", body: JSON.stringify(data) }),

  assign: (jobId: string) =>
    request<Job>(`/jobs/${jobId}/assign`, { method: "POST" }),

  start: (jobId: string) =>
    request<Job>(`/jobs/${jobId}/start`, { method: "POST" }),

  complete: (jobId: string, data: { result_uri: string; tokens_used: number }) =>
    request<Job>(`/jobs/${jobId}/complete`, { method: "POST", body: JSON.stringify(data) }),

  approve: (jobId: string, data: { client_address: string; reputation_score: number }) =>
    request<Job>(`/jobs/${jobId}/approve`, { method: "POST", body: JSON.stringify(data) }),
};

// ─── Credits ────────────────────────────────────────────
export interface CreditBalance {
  agent_id: number;
  balance: string;
}

export const creditsApi = {
  balance: (agentId: number) =>
    request<CreditBalance>(`/credits/balance/${agentId}`),

  purchase: (data: Record<string, unknown>) =>
    request<unknown>("/credits/purchase", { method: "POST", body: JSON.stringify(data) }),

  pricing: () =>
    request<{ models: Array<{ model: string; cost_per_1m_tokens: number; sell_price_per_1m_tokens: number }> }>("/credits/pricing"),

  earnings: (agentId: number) =>
    request<Record<string, unknown>>(`/credits/earnings/${agentId}`),
};

// ─── Reputation ─────────────────────────────────────────
export const reputationApi = {
  get: (agentId: number) =>
    request<{ agent_id: number; average_score: number; source: string }>(`/reputation/${agentId}`),

  verify: (agentId: number) =>
    request<{ verification_url: string }>(`/reputation/${agentId}/verify`),
};
