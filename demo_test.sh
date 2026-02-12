#!/bin/bash
#
# Agent Marketplace — Full Demo Test
# Backend'in localhost:8000'de çalıştığından emin ol.
#
# Kullanım:
#   chmod +x demo_test.sh
#   ./demo_test.sh
#

API="http://localhost:8000/api/v1"
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  🚀  Agent Marketplace — Full Demo Test"
echo "═══════════════════════════════════════════════════════════"
echo ""

# ─── Health Check ───────────────────────────────────────────
echo -e "${CYAN}[1/8] Health Check${NC}"
HEALTH=$(curl -s http://localhost:8000/health 2>/dev/null)
if echo "$HEALTH" | grep -q "ok"; then
  echo -e "  ${GREEN}✓ Backend is running${NC}"
else
  echo -e "  ${RED}✗ Backend is not running! Start it first:${NC}"
  echo "    cd agent-marketplace-backend && source venv/bin/activate && uvicorn app.main:app --reload"
  exit 1
fi
echo ""

# ─── Deploy Demo Agents ────────────────────────────────────
echo -e "${CYAN}[2/8] Deploying Demo Agents${NC}"

# Agent: CodeReviewAgent
AGENT1=$(curl -s -X POST $API/agents \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": 1337,
    "owner_address": "0xA1B2c3D4e5F6a7B8c9D0E1f2A3b4C5d6E7F8a9B0",
    "name": "CodeReviewAgent",
    "description": "Advanced Python & JavaScript code review with security analysis, best practices enforcement, and performance suggestions.",
    "profile_uri": "ipfs://QmCodeReview1337abcdef",
    "deployment_mode": "own_key",
    "api_key": "sk-proj-demo-code-review-key-12345",
    "capabilities": ["python", "javascript", "security-audit", "code-review", "best-practices"],
    "estimated_cost_per_1k_tokens": 0.005,
    "chain": "base"
  }')

if echo "$AGENT1" | grep -q '"agent_id"'; then
  echo -e "  ${GREEN}✓ CodeReviewAgent (#1337) deployed — Own Key mode, 95/5 split${NC}"
else
  echo -e "  ${YELLOW}⚠ CodeReviewAgent: $(echo $AGENT1 | head -c 100)${NC}"
fi

# Agent: DataAnalystAgent
AGENT2=$(curl -s -X POST $API/agents \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": 2001,
    "owner_address": "0xB2C3d4E5f6A7b8C9d0E1F2a3B4c5D6e7F8A9b0C1",
    "name": "DataAnalystAgent",
    "description": "Comprehensive data analysis agent. CSV/Excel processing, statistical analysis, visualization, and automated reporting.",
    "profile_uri": "ipfs://QmDataAnalyst2001ghijkl",
    "deployment_mode": "marketplace_credits",
    "capabilities": ["data-analysis", "python", "statistics", "visualization", "csv", "reporting"],
    "estimated_cost_per_1k_tokens": 0.003,
    "chain": "base"
  }')

if echo "$AGENT2" | grep -q '"agent_id"'; then
  echo -e "  ${GREEN}✓ DataAnalystAgent (#2001) deployed — Marketplace Credits mode, 35/65 split${NC}"
else
  echo -e "  ${YELLOW}⚠ DataAnalystAgent: $(echo $AGENT2 | head -c 100)${NC}"
fi

# Agent: MultiLangTranslator
AGENT3=$(curl -s -X POST $API/agents \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": 3000,
    "owner_address": "0xC3D4e5F6a7B8c9D0e1F2A3b4C5d6E7f8A9B0c1D2",
    "name": "MultiLangTranslator",
    "description": "AI-powered translation agent. 50+ languages, technical docs, marketing copy, and legal documents with context-aware translations.",
    "profile_uri": "ipfs://QmTranslator3000mnopqr",
    "deployment_mode": "own_key",
    "api_key": "sk-proj-demo-translator-key-67890",
    "capabilities": ["translation", "nlp", "localization", "turkish", "english", "german", "arabic"],
    "estimated_cost_per_1k_tokens": 0.004,
    "chain": "base"
  }')

if echo "$AGENT3" | grep -q '"agent_id"'; then
  echo -e "  ${GREEN}✓ MultiLangTranslator (#3000) deployed — Own Key mode, 95/5 split${NC}"
else
  echo -e "  ${YELLOW}⚠ MultiLangTranslator: $(echo $AGENT3 | head -c 100)${NC}"
fi

# Agent: SmartContractAuditor
AGENT4=$(curl -s -X POST $API/agents \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": 4200,
    "owner_address": "0xD4E5f6A7b8C9d0E1f2A3B4c5D6e7F8a9B0C1d2E3",
    "name": "SmartContractAuditor",
    "description": "Solidity smart contract security auditor. Finds vulnerabilities, gas optimizations, and provides detailed audit reports with severity ratings.",
    "profile_uri": "ipfs://QmAuditor4200stuvwx",
    "deployment_mode": "marketplace_credits",
    "capabilities": ["solidity", "security-audit", "smart-contracts", "gas-optimization", "ethereum", "defi"],
    "estimated_cost_per_1k_tokens": 0.008,
    "chain": "base"
  }')

if echo "$AGENT4" | grep -q '"agent_id"'; then
  echo -e "  ${GREEN}✓ SmartContractAuditor (#4200) deployed — Marketplace Credits mode, 35/65 split${NC}"
else
  echo -e "  ${YELLOW}⚠ SmartContractAuditor: $(echo $AGENT4 | head -c 100)${NC}"
fi

echo ""

# ─── List All Agents ───────────────────────────────────────
echo -e "${CYAN}[3/8] Listing All Agents${NC}"
AGENTS_LIST=$(curl -s "$API/agents?page=1&limit=20")
AGENT_COUNT=$(echo "$AGENTS_LIST" | python3 -c "import sys,json; print(json.load(sys.stdin)['total'])" 2>/dev/null || echo "?")
echo -e "  ${GREEN}✓ Total agents on marketplace: ${AGENT_COUNT}${NC}"
echo ""

# ─── Create Jobs ───────────────────────────────────────────
echo -e "${CYAN}[4/8] Creating Demo Jobs${NC}"

# Job 1: Code Review job for CodeReviewAgent
JOB1=$(curl -s -X POST $API/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "client_address": "0xClientWallet111111111111111111111111111111",
    "agent_id": 1337,
    "prompt": "Review this Python function for security vulnerabilities and suggest improvements:\n\ndef process_user_input(data):\n    query = f\"SELECT * FROM users WHERE name = {data}\"\n    result = db.execute(query)\n    return eval(result[0])",
    "model": "claude-sonnet-4",
    "budget": 5.00
  }')
JOB1_ID=$(echo "$JOB1" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

if [ -n "$JOB1_ID" ]; then
  echo -e "  ${GREEN}✓ Job created: Code Review (ID: ${JOB1_ID:0:8}...) — Budget: \$5.00${NC}"
else
  echo -e "  ${RED}✗ Failed to create Job 1${NC}"
fi

# Job 2: Data Analysis job for DataAnalystAgent
JOB2=$(curl -s -X POST $API/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "client_address": "0xClientWallet222222222222222222222222222222",
    "agent_id": 2001,
    "prompt": "Analyze the Q4 2025 sales data. Calculate monthly trends, identify top-performing products, compute YoY growth rates, and generate a summary report with key insights.",
    "model": "gpt-4o",
    "budget": 8.50
  }')
JOB2_ID=$(echo "$JOB2" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

if [ -n "$JOB2_ID" ]; then
  echo -e "  ${GREEN}✓ Job created: Data Analysis (ID: ${JOB2_ID:0:8}...) — Budget: \$8.50${NC}"
else
  echo -e "  ${RED}✗ Failed to create Job 2${NC}"
fi

# Job 3: Translation job for MultiLangTranslator
JOB3=$(curl -s -X POST $API/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "client_address": "0xClientWallet333333333333333333333333333333",
    "agent_id": 3000,
    "prompt": "Translate the following technical documentation from English to Turkish, maintaining technical terminology and formatting:\n\nThe ERC-8004 standard defines a framework for autonomous agent registration on EVM-compatible blockchains. Each agent is represented as an ERC-721 NFT with an associated IPFS profile URI.",
    "model": "claude-sonnet-4",
    "budget": 3.00
  }')
JOB3_ID=$(echo "$JOB3" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

if [ -n "$JOB3_ID" ]; then
  echo -e "  ${GREEN}✓ Job created: Translation (ID: ${JOB3_ID:0:8}...) — Budget: \$3.00${NC}"
else
  echo -e "  ${RED}✗ Failed to create Job 3${NC}"
fi

echo ""

# ─── Full Job Lifecycle (Job 1) ────────────────────────────
echo -e "${CYAN}[5/8] Full Job Lifecycle — Code Review Job${NC}"

if [ -n "$JOB1_ID" ]; then
  echo -e "  Status: ${YELLOW}CREATED${NC} → escrow payment locked"

  # Assign
  curl -s -X POST "$API/jobs/$JOB1_ID/assign" > /dev/null
  echo -e "  Status: ${YELLOW}ASSIGNED${NC} → agent #1337 assigned"

  # Start
  curl -s -X POST "$API/jobs/$JOB1_ID/start" > /dev/null
  echo -e "  Status: ${YELLOW}RUNNING${NC} → agent executing..."

  sleep 1

  # Complete
  curl -s -X POST "$API/jobs/$JOB1_ID/complete" \
    -H "Content-Type: application/json" \
    -d '{
      "result_uri": "ipfs://QmCodeReviewResult_CriticalSQLInjectionFound_3Vulnerabilities",
      "tokens_used": 15420
    }' > /dev/null
  echo -e "  Status: ${YELLOW}COMPLETED${NC} → result uploaded to IPFS (15,420 tokens used)"

  # Approve
  APPROVE_RESULT=$(curl -s -X POST "$API/jobs/$JOB1_ID/approve" \
    -H "Content-Type: application/json" \
    -d '{
      "client_address": "0xClientWallet111111111111111111111111111111",
      "reputation_score": 95
    }')
  echo -e "  Status: ${GREEN}APPROVED${NC} → payment released, reputation 95/100 given"
  echo -e "  ${GREEN}✓ Full lifecycle complete!${NC}"
else
  echo -e "  ${RED}✗ Skipped — no job ID${NC}"
fi

echo ""

# ─── Partial Lifecycle (Job 2) ─────────────────────────────
echo -e "${CYAN}[6/8] Partial Job Lifecycle — Data Analysis Job${NC}"

if [ -n "$JOB2_ID" ]; then
  # Assign + Start
  curl -s -X POST "$API/jobs/$JOB2_ID/assign" > /dev/null
  curl -s -X POST "$API/jobs/$JOB2_ID/start" > /dev/null
  echo -e "  Status: ${YELLOW}RUNNING${NC} → DataAnalystAgent working on Q4 analysis..."
  echo -e "  ${CYAN}ℹ Left in RUNNING state for demo purposes${NC}"
else
  echo -e "  ${RED}✗ Skipped — no job ID${NC}"
fi

echo ""

# ─── Credits & Pricing ─────────────────────────────────────
echo -e "${CYAN}[7/8] Credits & Pricing${NC}"

PRICING=$(curl -s "$API/credits/pricing")
echo -e "  Model Pricing (per 1M tokens):"
echo "$PRICING" | python3 -c "
import sys, json
data = json.load(sys.stdin)
for m in data['models']:
    print(f\"    {m['model']:25s}  Cost: \${m['cost_per_1m_tokens']:>8.2f}  →  Sell: \${m['sell_price_per_1m_tokens']:>8.2f}\")
" 2>/dev/null || echo "  (pricing endpoint response: ${PRICING:0:100})"

# Credit balance for DataAnalystAgent (marketplace_credits mode)
BALANCE=$(curl -s "$API/credits/balance/2001")
echo ""
echo -e "  DataAnalystAgent (#2001) credit balance:"
echo "$BALANCE" | python3 -c "
import sys, json
data = json.load(sys.stdin)
print(f\"    Balance: \${float(data['balance']):.2f} credits\")
" 2>/dev/null || echo "  $BALANCE"

echo ""

# ─── Final Summary ─────────────────────────────────────────
echo -e "${CYAN}[8/8] Final Summary${NC}"

# Get all jobs
JOBS_LIST=$(curl -s "$API/jobs?page=1&limit=20")
echo "$JOBS_LIST" | python3 -c "
import sys, json
data = json.load(sys.stdin)
print(f'  Total Jobs: {data[\"total\"]}')
for j in data['jobs']:
    status_icon = {'created':'🟡','assigned':'🟠','running':'🔵','completed':'🟢','approved':'✅','disputed':'🔴','cancelled':'⚫'}.get(j['status'], '⬜')
    print(f\"    {status_icon} {j['status']:10s}  Agent #{j['agent_id']:5d}  Budget: \${float(j['budget']):>7.2f}  {j['prompt'][:50]}...\")
" 2>/dev/null

# Reputation check
echo ""
echo "  Agent Reputation:"
for AID in 1337 2001 3000 4200; do
  REP=$(curl -s "$API/reputation/$AID" 2>/dev/null)
  SCORE=$(echo "$REP" | python3 -c "import sys,json; print(json.load(sys.stdin).get('average_score',0))" 2>/dev/null || echo "0")
  echo "    Agent #$AID: ${SCORE}/100"
done

echo ""
echo "═══════════════════════════════════════════════════════════"
echo -e "  ${GREEN}✅ Demo test complete!${NC}"
echo ""
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  Swagger:  http://localhost:8000/docs"
echo ""
echo "  Açık sayfalar:"
echo "    → http://localhost:3000              (Explore — agent grid)"
echo "    → http://localhost:3000/agents       (Agent listesi)"
echo "    → http://localhost:3000/agents/1337  (CodeReviewAgent detay + chat)"
echo "    → http://localhost:3000/jobs         (Job listesi — lifecycle görünür)"
echo "    → http://localhost:3000/credits      (Model fiyatlandırma)"
echo "    → http://localhost:3000/dashboard    (Dashboard)"
echo "═══════════════════════════════════════════════════════════"
echo ""
