# System Architecture - Quick Reference Card

## 🎯 The 30-Second Overview

```
GitHub Issue Created
    ↓ (Webhook)
  n8n Detects Event
    ↓ (Calls)
  MCP Server
    ├─ Notion API Call
    └─ Creates Award Page
    ↓
Notion Database Updated ✅
```

---

## 🏗️ System Architecture Layer by Layer

### Layer 1: Your Computer
```
┌─────────────────────────────────────┐
│ Your Machine                        │
│                                     │
│ • Docker installed                  │
│ • docker-compose.yml running        │
│ • .env with credentials             │
│                                     │
│ Exposed Ports:                      │
│ • 5678 → n8n dashboard              │
│ • 3001 → MCP server API             │
└─────────────────────────────────────┘
```

### Layer 2: Docker Containers
```
┌──────────────────────────────────────────┐
│ Docker Engine                            │
│                                          │
│ ┌────────────────┐  ┌──────────────────┐│
│ │ n8n Container  │  │ MCP Container    ││
│ │ (Port 5678)    │◄─►│ (Port 3001)      ││
│ │ 300MB          │  │ 200MB            ││
│ └────────────────┘  └──────────────────┘│
│                                          │
│ Shared Network: award-network            │
└──────────────────────────────────────────┘
```

### Layer 3: External Services
```
┌──────────────────┐         ┌──────────────┐
│     GitHub       │         │    Notion    │
│   (REST API)     │         │  (REST API)  │
│                  │         │              │
│ • Issues         │         │ • Database   │
│ • Labels         │         │ • Pages      │
│ • Comments       │         │ • Properties │
│ • Webhooks       │         │              │
└──────────────────┘         └──────────────┘
```

---

## 🔄 Data Flow Patterns

### Pattern 1: GitHub → Notion (Push)
```
GitHub Event (Issue/Label)
        ↓ webhook
    n8n Triggered
        ↓ HTTP request
    MCP Server
        ↓ API call
    Notion Database
        ↓ updated
    You see it in Notion ✅
```

### Pattern 2: Notion → GitHub (Pull)
```
You change Notion
        ↓ webhook
    n8n Triggered
        ↓ API call
    GitHub Issue
        ↓ labeled/commented
    Linked back ✅
```

### Pattern 3: Scheduled Check (Cron)
```
Time = 08:00 AM
        ↓ trigger
    n8n Checks Deadlines
        ↓ query
    MCP Lists Awards
        ↓ process
    Add Urgent Labels
        ↓ + Notion Updates
    Team Alerted ✅
```

---

## 📊 Service Communication Matrix

```
               n8n      MCP      GitHub   Notion
              ────────────────────────────────
n8n            ─       HTTP      API      API
              (calls)  (REST)  (Webhooks)
                        ↓
MCP            ─       ──       API      API
              (receives)       (calls)  (calls)
                        ↓
GitHub        Webhook  API      ──      Webhook
              (listens) calls   (events)
                        ↓
Notion        Webhook  API    Webhook   ──
              (listens) calls  (events)
```

---

## 🔧 MCP Server - Core Operations

```
MCP Server = Translation Layer

Input              MCP Operation         Output
─────────────────────────────────────────────────
Issue #42      → create_award()     → Notion Page
GitHub Label   → update_award()     → Notion Status
List Command   → list_awards()      → Award Array
Sync Request   → sync_github_issues()→ New Pages
Health Check   → health()           → Status OK
```

---

## 📝 Key File Relationships

```
.env
 ├─ NOTION_API_KEY ──► mcp.json ──► servers/awards-db-server.js
 ├─ GITHUB_TOKEN ──────────────────────────────────────────────►
 ├─ DATABASE_ID ───────────────────────────────────────────────►
 └─ GITHUB_REPO ───────────────────────────────────────────────►

docker-compose.yml
 ├─ n8n service ──────► Uses .env ──► Connects to MCP
 └─ mcp service ──────► Uses .env ──► Calls GitHub & Notion APIs

n8n-workflows/workflow-*.json
 ├─ Workflow 1,2 ─► GitHub Triggers ──► Call MCP
 ├─ Workflow 3,5 ─► Scheduled ───────► Call MCP + GitHub
 └─ Workflow 4   ─► Notion Trigger ──► Call GitHub API
```

---

## 🚀 Startup Sequence

```
1️⃣  docker compose up -d
    │
    ├─ Docker reads docker-compose.yml
    ├─ Loads .env variables
    ├─ Starts n8n container
    ├─ Builds & starts MCP container
    └─ Creates award-network

2️⃣  n8n initializes (takes ~30s)
    │
    ├─ Loads database
    ├─ Reads workflows
    ├─ Establishes connections
    └─ Ready at http://localhost:5678

3️⃣  MCP Server initializes
    │
    ├─ Initializes Notion client
    ├─ Initializes GitHub client
    ├─ Starts HTTP server
    └─ Ready at http://localhost:3001

4️⃣  Health checks pass
    │
    ├─ n8n: /healthz → 200 OK ✅
    └─ MCP: /health → 200 OK ✅

System Ready! 🎉
```

---

## 🔐 Credential Flow

```
.env (Your Machine)
  │
  ├─ docker compose reads it
  │
  ├─ Sets env vars ──► n8n Container
  │                   └─ Used by workflows
  │                      └─ To call Notion API
  │
  └─ Sets env vars ──► MCP Container
                      ├─ NOTION_API_KEY
                      └─ GITHUB_TOKEN
                      └─ Used for API calls

⚠️  .env is NOT committed to Git (.gitignore)
⚠️  Each developer has their own .env
⚠️  Secrets never appear in logs/code
```

---

## 📊 What Each Service Does

### n8n (Orchestration)
```
✅ Listens for webhooks from GitHub
✅ Listens for webhooks from Notion
✅ Fetches data via MCP API
✅ Executes scheduled workflows (cron)
✅ Transforms data between formats
✅ Handles errors & retries
❌ Does NOT directly call GitHub API (uses MCP)
❌ Does NOT directly call Notion API (uses MCP)
```

### MCP Server (API Gateway)
```
✅ Calls Notion API
✅ Calls GitHub API
✅ Validates inputs
✅ Handles errors gracefully
✅ Returns JSON-RPC responses
✅ Health check endpoint
❌ Does NOT manage webhooks
❌ Does NOT schedule tasks
```

### Docker Compose (Infrastructure)
```
✅ Manages container lifecycle
✅ Handles networking
✅ Manages volumes (persistence)
✅ Sets environment variables
✅ Runs health checks
✅ Auto-restarts failed containers
❌ Cannot be accessed from outside network
❌ Cannot run workflows directly
```

---

## 🎮 Command Reference

```
STARTUP
  make start              # Start all containers
  docker compose up -d    # (same, verbose)

MONITORING
  make health             # Check both services
  make logs               # View all logs
  make mcp-logs           # Just MCP logs
  make n8n-logs           # Just n8n logs

DEVELOPMENT
  make shell-mcp          # SSH into MCP container
  make shell-n8n          # SSH into n8n container
  docker compose exec     # Run command in container

SHUTDOWN
  make stop               # Stop all
  docker compose down     # Remove, keep volumes
  make clean              # Remove everything

TESTING
  curl http://localhost:5678/healthz     # n8n health
  curl -X POST http://localhost:3001 \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"health","params":{},"id":1}'
    # MCP health
```

---

## ⚠️ Common Issues & Fixes

```
Issue: "Port 5678 already in use"
Fix:   lsof -i :5678
       kill <PID>

Issue: "MCP won't start"
Fix:   Check .env has correct NOTION_API_KEY
       Check GITHUB_TOKEN is valid
       See logs: docker compose logs mcp-server

Issue: "Webhooks not triggering"
Fix:   Check GitHub webhook settings
       Check n8n webhook URL is correct
       Use ngrok if running locally

Issue: "Notion 401 Unauthorized"
Fix:   Verify NOTION_API_KEY is correct
       Check database is shared with integration
```

---

## 🎯 Success Criteria

```
✅ Docker containers started
✅ n8n at http://localhost:5678
✅ MCP at http://localhost:3001
✅ Credentials working (no 401 errors)
✅ Workflows loaded in n8n
✅ GitHub webhooks configured
✅ Created GitHub issue syncs to Notion
✅ Updated Notion status syncs to GitHub
✅ Daily deadline check runs at 8 AM
✅ Logs show no errors
```

---

## 📚 For More Details

- [WORKFLOW-EXPLAINED.md](./WORKFLOW-EXPLAINED.md) - Full step-by-step explanation
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design deep dive
- [DOCKER-SETUP.md](./DOCKER-SETUP.md) - Container configuration
- [QUICKSTART.md](./QUICKSTART.md) - Getting started guide
