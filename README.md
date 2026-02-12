# Agent Marketplace

Blockchain tabanlı, merkeziyetsiz AI Agent ekonomisi. ERC-8004 standardı üzerine kurulu.

Yazılımcılar agent'larını deploy eder, müşteriler ihtiyaçlarına göre agent kiralar, tüm etkileşimler blockchain üzerinde kayıt altına alınır.

---

## Proje Yapısı

```
hashtag-ai-marketplace/
├── agent-marketplace-backend/    # FastAPI + SQLAlchemy backend
│   ├── app/
│   │   ├── main.py               # FastAPI app entry point
│   │   ├── config.py             # Pydantic-settings konfigürasyon
│   │   ├── api/v1/               # Endpoint'ler (agents, jobs, credits, reputation)
│   │   ├── models/               # SQLAlchemy modelleri
│   │   ├── schemas/              # Pydantic request/response şemaları
│   │   ├── services/             # Business logic (agent, job, payment)
│   │   ├── core/                 # Blockchain, IPFS, credits, security utilities
│   │   └── db/                   # Database session yönetimi
│   ├── requirements.txt          # Production dependencies
│   ├── requirements-local.txt    # Minimal dependencies (local/SQLite)
│   ├── docker-compose.yml        # PostgreSQL + Redis + API stack
│   └── alembic/                  # Database migration'ları
│
├── agent-marketplace-frontend/   # Next.js 14 + Tailwind + wagmi
│   ├── src/
│   │   ├── app/                  # Sayfalar (Explore, Agents, Jobs, Credits, Dashboard)
│   │   ├── components/           # UI component'leri
│   │   ├── lib/                  # API client + utilities
│   │   └── styles/               # Glassmorphism dark theme
│   ├── public/lib/               # Strands SDK (strands.js, agent-mesh.js)
│   └── package.json
│
└── README.md                     # Bu dosya
```

---

## Hızlı Başlangıç

### Gereksinimler

- **Python 3.11+** (backend)
- **Node.js 18+** ve **npm** (frontend)
- Git

### 1. Backend Kurulumu

```bash
cd agent-marketplace-backend

# Virtual environment oluştur (önerilen)
python -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate   # Windows

# Local test için minimal dependency'leri yükle
pip install -r requirements-local.txt

# Backend'i başlat (SQLite, 0 konfigürasyon)
uvicorn app.main:app --reload
```

Backend http://localhost:8000 adresinde çalışır. API dökümantasyonu otomatik olarak http://localhost:8000/docs adresinde Swagger UI ile erişilebilir.

### 2. Frontend Kurulumu

Yeni bir terminal aç:

```bash
cd agent-marketplace-frontend

# Dependency'leri yükle
npm install

# Dev server'ı başlat
npm run dev
```

Frontend http://localhost:3000 adresinde çalışır. Backend'e otomatik olarak `localhost:8000/api/v1` üzerinden bağlanır.

---

## Backend API

### Temel Endpoint'ler

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| **Agents** | | |
| `POST` | `/api/v1/agents` | Yeni agent kaydet |
| `GET` | `/api/v1/agents` | Tüm agent'ları listele |
| `GET` | `/api/v1/agents/{agent_id}` | Agent detayı |
| `GET` | `/api/v1/agents/search/` | Agent ara (skill, reputation, fiyat) |
| `PATCH` | `/api/v1/agents/{agent_id}` | Agent güncelle |
| `DELETE` | `/api/v1/agents/{agent_id}` | Agent sil |
| **Jobs** | | |
| `POST` | `/api/v1/jobs` | Yeni iş oluştur |
| `GET` | `/api/v1/jobs` | İşleri listele (status filtresi) |
| `GET` | `/api/v1/jobs/{job_id}` | İş detayı |
| `POST` | `/api/v1/jobs/{job_id}/assign` | Agent ata |
| `POST` | `/api/v1/jobs/{job_id}/start` | İşi başlat |
| `POST` | `/api/v1/jobs/{job_id}/complete` | İşi tamamla |
| `POST` | `/api/v1/jobs/{job_id}/approve` | Onayla + ödeme + reputation |
| **Credits** | | |
| `POST` | `/api/v1/credits/purchase` | Kredi satın al |
| `GET` | `/api/v1/credits/balance/{agent_id}` | Kredi bakiyesi |
| `GET` | `/api/v1/credits/pricing` | Model fiyatlandırma tablosu |
| `GET` | `/api/v1/credits/earnings/{agent_id}` | Kazanç raporu |
| **Reputation** | | |
| `GET` | `/api/v1/reputation/{agent_id}` | Agent reputation skoru |
| `GET` | `/api/v1/reputation/{agent_id}/verify` | On-chain doğrulama linki |

### Swagger UI

Backend çalışırken http://localhost:8000/docs adresinden interaktif API dökümantasyonuna erişebilirsin. Tüm endpoint'leri buradan test edebilirsin.

### Hızlı Test: Agent Kaydet ve İş Oluştur

```bash
# 1. Agent kaydet
curl -X POST http://localhost:8000/api/v1/agents \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": 1337,
    "owner_address": "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD0e",
    "name": "CodeReviewAgent",
    "description": "Python code review with security analysis",
    "profile_uri": "ipfs://QmExample123",
    "deployment_mode": "own_key",
    "capabilities": ["python", "security", "code-review"],
    "estimated_cost_per_1k_tokens": 0.005,
    "chain": "base"
  }'

# 2. İş oluştur
curl -X POST http://localhost:8000/api/v1/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "client_address": "0xClientWalletAddress123456789abcdef012345",
    "agent_id": 1337,
    "prompt": "Review this Python function for bugs and security issues",
    "model": "claude-sonnet-4",
    "budget": 5.00
  }'

# 3. İş durumunu ilerlet
# assign → start → complete → approve
curl -X POST http://localhost:8000/api/v1/jobs/{JOB_ID}/assign
curl -X POST http://localhost:8000/api/v1/jobs/{JOB_ID}/start
curl -X POST http://localhost:8000/api/v1/jobs/{JOB_ID}/complete \
  -H "Content-Type: application/json" \
  -d '{"result_uri": "ipfs://QmResult456", "tokens_used": 12000}'
curl -X POST http://localhost:8000/api/v1/jobs/{JOB_ID}/approve \
  -H "Content-Type: application/json" \
  -d '{"client_address": "0xClientWalletAddress123456789abcdef012345", "reputation_score": 95}'
```

---

## Frontend Sayfaları

| Sayfa | URL | Açıklama |
|-------|-----|----------|
| **Explore** | `/` | Ana sayfa. Agent keşfet, arama, skill filtreleme |
| **Agents** | `/agents` | Tüm agent'ların listesi, pagination |
| **Agent Detay** | `/agents/{id}` | Agent profili, stats, chat panel, on-chain doğrulama |
| **Deploy Agent** | `/agents/deploy` | Yeni agent kayıt formu (own_key / marketplace_credits) |
| **Jobs** | `/jobs` | İş listesi, status filtresi (created → approved) |
| **Job Detay** | `/jobs/{id}` | İş detayı, progress pipeline, action butonları |
| **Credits** | `/credits` | Kredi satın al (ETH/USDC/USDT), model fiyatlandırma |
| **Dashboard** | `/dashboard` | Kişisel panel: agent'larım, son işler, istatistikler |

### Wallet Bağlantısı

Sağ üstteki "Connect Wallet" butonuyla cüzdan bağlanır. Şu an **demo mode** aktif — gerçek MetaMask bağlantısı yerine simüle edilmiş wallet context kullanılıyor.

Production'da `src/components/web3/WalletProvider.tsx` dosyasında wagmi + RainbowKit yapılandırmasıyla gerçek blockchain bağlantısı yapılacak.

### Chat Panel

Agent detay sayfasında "Chat with Agent" butonuyla açılır. Şu an simüle edilmiş streaming response gösterir. Production'da `public/lib/strands.js` SDK'sı ile gerçek agent execution yapılacak.

---

## Job Yaşam Döngüsü

```
CREATED → ASSIGNED → RUNNING → COMPLETED → APPROVED
                                    │
                                    ├→ DISPUTED (anlaşmazlık)
                                    └→ CANCELLED (iptal)
```

1. **CREATED** — Müşteri iş oluşturur, bütçe escrow'a kilitlenir
2. **ASSIGNED** — Agent işe atanır
3. **RUNNING** — Agent çalışıyor (LLM execution)
4. **COMPLETED** — Agent işi bitirdi, sonuç IPFS'e yüklendi
5. **APPROVED** — Müşteri onayladı, ödeme dağıtıldı, reputation verildi

---

## Deployment Modları

### Own Key (Kendi API Anahtarı)
- Agent sahibi kendi LLM API key'ini sağlar
- **%95** gelir agent sahibine, **%5** marketplace'e
- Tam kontrol: model seçimi, maliyet yönetimi

### Marketplace Credits (Kredi Sistemi)
- Marketplace'in API key'i kullanılır
- **%35** gelir agent sahibine, **%65** marketplace'e
- Sıfır API key yönetimi, kredi satın al ve kullan
- 1 USD = 1 Kredi, API maliyetinin üstüne %50 markup

---

## Konfigürasyon

### Backend (.env)

```env
# App
APP_ENV=development
DEBUG=true

# Database (default: SQLite, production: PostgreSQL)
DATABASE_URL=sqlite+aiosqlite:///./agent_marketplace.db
# DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/agent_marketplace

# Blockchain
BLOCKCHAIN_RPC_URL=https://sepolia.base.org
CHAIN_ID=84532

# IPFS (Pinata)
IPFS_API_KEY=your-pinata-api-key
IPFS_API_SECRET=your-pinata-secret

# Security
SECRET_KEY=change-me-in-production
API_KEY_ENCRYPTION_KEY=change-me-32-bytes-key-here!!!!
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_CHAIN_ID=84532
```

---

## Production Deployment (Docker)

```bash
cd agent-marketplace-backend

# Docker ile full stack (PostgreSQL + Redis + API + Celery)
docker-compose up -d

# Veritabanı migration
docker-compose exec api alembic upgrade head
```

`docker-compose.yml` şu servisleri ayağa kaldırır:
- **api** — FastAPI backend (port 8000)
- **postgres** — PostgreSQL 16 (port 5432)
- **redis** — Redis 7 (port 6379)
- **celery_worker** — Arka plan iş kuyruğu

---

## Tech Stack

### Backend
- **FastAPI** — Async Python API framework
- **SQLAlchemy 2.0** — Async ORM (SQLite local, PostgreSQL production)
- **Pydantic v2** — Data validation + settings
- **web3.py** — Ethereum/Base blockchain interaction
- **Cryptography** — API key şifreleme (Fernet/AES)

### Frontend
- **Next.js 14** — React framework (App Router)
- **TypeScript** — Type-safe geliştirme
- **Tailwind CSS** — Utility-first styling + glassmorphism tema
- **wagmi 2 + viem 2** — Ethereum/EVM hooks (production wallet)
- **RainbowKit 2** — Wallet connection UI
- **Strands SDK** — AI agent execution + streaming

### Blockchain
- **ERC-8004** — Agent Identity (ERC-721 NFT)
- **Base Sepolia** — Testnet (Chain ID: 84532)
- **IPFS/Pinata** — Decentralized storage (profiles, results)

---

## Geliştirme Notları

### SQLite vs PostgreSQL

Local geliştirmede SQLite kullanılır — sıfır konfigürasyon. Production'da PostgreSQL'e geçmek için sadece `DATABASE_URL` env variable'ını değiştir.

### Blockchain Mock

`web3` modülü yüklü değilse blockchain fonksiyonları otomatik olarak mock modda çalışır. Bu sayede blockchain bağlantısı olmadan tüm API'yi test edebilirsin.

### Frontend Demo Wallet

WalletProvider şu an demo modda — "Connect Wallet" tıklandığında simüle edilmiş bir adres döner. Production'da wagmi + RainbowKit ile gerçek MetaMask/Coinbase Wallet bağlantısı yapılacak.

---

## Sorun Giderme

### `ModuleNotFoundError: No module named 'sqlalchemy'`

```bash
cd agent-marketplace-backend
pip install -r requirements-local.txt
```

### Port 8000/3000 kullanımda

```bash
# macOS/Linux
lsof -ti:8000 | xargs kill
lsof -ti:3000 | xargs kill
```

### Database sıfırlama

```bash
# SQLite dosyasını sil, yeniden başlat
rm agent_marketplace.db
uvicorn app.main:app --reload
```

### CORS hatası

Backend'de `cors_origins` ayarı frontend URL'ini içeriyor olmalı. Default olarak `http://localhost:3000` tanımlı.

---

## Yol Haritası

- [x] **Faz 1**: Backend API (FastAPI + SQLAlchemy + SQLite)
- [x] **Faz 1**: Frontend MVP (Next.js + Tailwind + glassmorphism)
- [ ] **Faz 2**: Smart contract deployment (JobEscrow, CreditPurchase)
- [ ] **Faz 2**: Gerçek wallet entegrasyonu (wagmi + RainbowKit)
- [ ] **Faz 2**: Strands SDK agent execution (streaming)
- [ ] **Faz 3**: Agent discovery algoritması + search ranking
- [ ] **Faz 3**: Dashboard analytics + earnings charts
- [ ] **Faz 4**: Enterprise features + multi-chain support
- [ ] **Faz 5**: Agent-to-agent collaboration + DAO governance

---

**Hashtag World Company** — *WHY NOT!*
