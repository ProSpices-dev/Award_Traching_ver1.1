# Complete System Diagram - ASCII Visual

## ┌─────────────────────────────────────────────────────────────────────────┐
## │                         AWARD TRACKING SYSTEM                          │
## │                      Complete Architecture Diagram                      │
## └─────────────────────────────────────────────────────────────────────────┘

## ===========================================================================
## INTERNET LAYER - External Services
## ===========================================================================

```
     ┌──────────────────────────────┐      ┌──────────────────────────────┐
     │      GITHUB.COM              │      │      NOTION.SO               │
     │   (REST JSON API)            │      │   (REST JSON API)            │
     │                              │      │                              │
     │  ✓ Issues                    │      │  ✓ Database                  │
     │  ✓ Labels                    │      │  ✓ Pages                     │
     │  ✓ Comments                  │      │  ✓ Properties                │
     │  ✓ Webhooks (HTTP POST)      │      │  ✓ Webhooks (HTTP POST)      │
     │                              │      │                              │
     │ Auth: GITHUB_TOKEN (PAT)     │      │ Auth: NOTION_API_KEY         │
     └──────┬───────────────────────┘      └──────┬───────────────────────┘
            │                                     │
            │ REST API Calls                      │ REST API Calls
            │                                     │
            │ Webhooks (auto)                     │ Webhooks (auto)
            │                                     │
            └──────────────────┬──────────────────┘
                               │
                    (Internet/Network)
                               │
                ┌──────────────┴──────────────┐
                │                             │
                ▼                             ▼
```

## ===========================================================================
## HOST LAYER - Your Computer
## ===========================================================================

```
    ┌────────────────────────────────────────────────────────────────────┐
    │                         YOUR COMPUTER                              │
    │                                                                    │
    │  .env file                                                         │
    │  ┌─────────────────────────────────────┐                          │
    │  │ NOTION_API_KEY=ntn_xxxxx            │ ← Your secrets           │
    │  │ GITHUB_TOKEN=ghp_xxxxx              │                          │
    │  │ NOTION_DATABASE_ID=xxxxx            │                          │
    │  │ GITHUB_REPO=owner/repo              │                          │
    │  └─────────────────────────────────────┘                          │
    │            │                                                       │
    │            │ Loaded by docker-compose.yml                         │
    │            │                                                       │
    │            ▼                                                       │
    │  ┌────────────────────────────────────────────────────────────┐   │
    │  │              DOCKER ENGINE                                 │   │
    │  │                                                            │   │
    │  │  Bridge Network: award-network                            │   │
    │  │  ┌──────────────────────────────────────────────────────┐ │   │
    │  │  │                                                      │ │   │
    │  │  │  Container 1: n8n Service                           │ │   │
    │  │  │  ┌────────────────────────────────────────────────┐ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Image: n8nio/n8n:latest                      │ │ │   │
    │  │  │  │  Port: 5678                                   │ │ │   │
    │  │  │  │  Memory: ~300MB                               │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Responsibilities:                            │ │ │   │
    │  │  │  │  • Listen for GitHub webhooks                 │ │ │   │
    │  │  │  │  • Listen for Notion webhooks                 │ │ │   │
    │  │  │  │  • Execute workflow logic                     │ │ │   │
    │  │  │  │  • Call MCP Server via HTTP                   │ │ │   │
    │  │  │  │  • Schedule cron jobs (daily, monthly)        │ │ │   │
    │  │  │  │  • Log all activity                           │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  ├─ Workflow 1: GitHub Issue → Notion        │ │ │   │
    │  │  │  │  ├─ Workflow 2: GitHub Label → Notion Status│ │ │   │
    │  │  │  │  ├─ Workflow 3: Daily @ 8AM - Deadline Check│ │ │   │
    │  │  │  │  ├─ Workflow 4: Notion → GitHub Update       │ │ │   │
    │  │  │  │  └─ Workflow 5: Monthly @ 1st - Report       │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Health Check: http://localhost:5678/healthz │ │ │   │
    │  │  │  └────────────────────────────────────────────────┘ │ │   │
    │  │  │               ▲                                     │ │   │
    │  │  │               │ HTTP (JSON-RPC)                    │ │   │
    │  │  │               │                                     │ │   │
    │  │  │  Container 2: MCP Server                          │ │   │
    │  │  │  ┌────────────────────────────────────────────────┐ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Image: award-tracking-mcp:latest (built)     │ │ │   │
    │  │  │  │  Port: 3001                                   │ │ │   │
    │  │  │  │  Memory: ~200MB                               │ │ │   │
    │  │  │  │  Base: Node.js 20 Alpine                      │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Dependencies:                                │ │ │   │
    │  │  │  │  • @notionhq/client (Notion API)             │ │ │   │
    │  │  │  │  • @octokit/rest (GitHub API)                │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Endpoints (JSON-RPC 2.0):                    │ │ │   │
    │  │  │  │  ├─ list_awards()        (Query all)         │ │ │   │
    │  │  │  │  ├─ get_award(id)        (Fetch one)         │ │ │   │
    │  │  │  │  ├─ create_award(...)    (Create new)        │ │ │   │
    │  │  │  │  ├─ update_award(...)    (Update existing)   │ │ │   │
    │  │  │  │  ├─ sync_github_issues() (Bulk sync)         │ │ │   │
    │  │  │  │  └─ health()             (Status check)      │ │ │   │
    │  │  │  │                                                │ │ │   │
    │  │  │  │  Health Check: http://localhost:3001/health  │ │ │   │
    │  │  │  └────────────────────────────────────────────────┘ │ │   │
    │  │  │                                                      │ │   │
    │  │  └──────────────────────────────────────────────────────┘ │   │
    │  │                                                            │   │
    │  └────────────────────────────────────────────────────────────┘   │
    │                                                                    │
    └────────────────────────────────────────────────────────────────────┘
           │
           │ (HTTP requests to external APIs)
           │
           ├────────────────────┬─────────────────────┤
           │                    │                     │
           ▼                    ▼                     ▼
       GitHub              Notion             (Optional)
```

## ===========================================================================
## DETAILED WORKFLOW - STEP BY STEP
## ===========================================================================

```
WORKFLOW 1: GitHub Issue Creation → Notion Update
══════════════════════════════════════════════════════════════════════════

     You create GitHub Issue #42
            │
            ├─ Title: "Apply for TechCrunch Disrupt"
            ├─ Body: "Award deadline: 2026-12-15"
            └─ Labels: [none initially]
            │
            ▼ (Webhook POST)
     GitHub sends to n8n
            │
            │ URL: http://localhost:5678/webhook/abc123
            │ Method: POST
            │ Body: { issue: {...}, action: "opened", ... }
            │
            ▼
     n8n Workflow 1 Triggered
            │ Node 1: GitHub Trigger
            │ Captures webhook payload
            │
            ├─ Node 2: Extract Fields
            │ issue.number → 42
            │ issue.title → "Apply for TechCrunch Disrupt"
            │ issue.body → "Award deadline: 2026-12-15"
            │
            ├─ Node 3: Check if exists
            │ HTTP POST to http://mcp-server:3001
            │ Method: list_awards
            │ Filter: { github_issue: "#42" }
            │
            ├─ Node 4: Decision
            │ If exists: STOP (already synced)
            │ If not: continue
            │
            ├─ Node 5: Create new award
            │ HTTP POST to http://mcp-server:3001
            │ Method: create_award
            │ Params: {
            │   title: "Apply for TechCrunch Disrupt",
            │   status: "research",
            │   deadline: "2026-12-15",
            │   github_issue: "#42"
            │ }
            │
            ▼
     MCP Server receives request
            │
            ├─ Validates input
            ├─ Calls Notion API
            │ POST https://api.notion.com/v1/pages
            │ Headers: { Authorization: Bearer NOTION_API_KEY }
            │ Body: {
            │   parent: { database_id: NOTION_DATABASE_ID },
            │   properties: {
            │     Name: { title: [...] },
            │     Status: { status: { name: "research" } },
            │     "Entry Deadline": { date: { start: "2026-12-15" } },
            │     "GitHub Issue #": { rich_text: [...] }
            │   }
            │ }
            │
            ├─ Notion creates new page
            └─ Returns: { id: "notion-page-uuid", ... }
            │
            ▼
     MCP returns response to n8n
            │
            ├─ Node 6: Success notification (optional)
            │ Send Slack message (if configured)
            └─ Workflow complete
            │
            ▼
     Notion Database Updated
            │
            ├─ New row in awards tracker
            ├─ Name: "Apply for TechCrunch Disrupt"
            ├─ Status: 🔍 Research
            ├─ Deadline: 2026-12-15
            └─ GitHub Issue #: #42
            │
            ▼ You see it!
     Award now in both GitHub AND Notion ✅


WORKFLOW 3: Daily Deadline Check (Every Morning)
══════════════════════════════════════════════════════════════════════════

     08:00 UTC (Cron trigger)
            │
            ├─ Schedule configured in n8n
            └─ Trigger fires automatically
            │
            ▼
     n8n Workflow 3 Triggered
            │
            ├─ Node 1: Cron Trigger
            │ Time: 08:00 UTC every day
            │
            ├─ Node 2: List all awards
            │ HTTP POST to http://mcp-server:3001
            │ Method: list_awards
            │ Returns: [awards array with all deadlines]
            │
            └─ Node 3: Loop through each award
               │
               For each award:
               │
               ├─ Calculate days remaining
               │ remaining = deadline - today
               │
               ├─ Check urgency
               │ If remaining ≤ 7 days AND status ≠ "submitted":
               │
               │   ├─ Node 4: Add GitHub label
               │   │ GitHub API: Add label "urgent" to issue
               │   │
               │   ├─ Node 5: Add GitHub comment
               │   │ GitHub API: Post comment
               │   │ Message: "⏰ Only {remaining} days left!"
               │   │
               │   └─ Node 6: Update Notion status
               │     HTTP POST to http://mcp-server:3001
               │     Method: update_award
               │     Params: { id: "...", status: "urgent" }
               │
               └─ Next award
               │
            ▼
     All awards checked and urgent ones flagged ✅


DATA CONSISTENCY CHECKS
════════════════════════════════════════════════════════════════════════════

     GitHub Issue #42          Notion Page
     ─────────────────        ──────────────
         Title ◄────►  Sync        Title
         Labels ◄────►  Both       Status
         Comments ◄──►  Ways        Deadline
       GitHub # ◄──────────► GitHub Issue Reference

     Kept in sync by:
     • Workflow 1: GitHub → Notion (new issues)
     • Workflow 2: GitHub labels → Notion status
     • Workflow 3: Scheduled deadline check
     • Workflow 4: Notion → GitHub (reverse sync)
     • Workflow 5: Monthly report (both)
```

## ===========================================================================
## ERROR HANDLING FLOW
## ===========================================================================

```
     Request to MCP Server
            │
            ▼
     Try to execute request
            │
            ├─ Success ──► Return { result: {...} } ✅
            │
            └─ Error ──► Catch exception
                        │
                        ├─ Log error
                        ├─ Format error response
                        └─ Return { error: {code, message} } ⚠️
                        │
                        ▼
                    n8n receives error
                        │
                        ├─ Display in workflow logs
                        ├─ Can be configured to:
                        │  ├─ Retry request
                        │  ├─ Send alert email
                        │  ├─ Skip and continue
                        │  └─ Pause workflow
                        │
                        ▼
                    You see issue in n8n UI
```

## ===========================================================================
## AUTHENTICATION CHAIN
## ===========================================================================

```
.env File (on your computer)
    │
    ├─ NOTION_API_KEY
    │  ├─ Loaded by docker-compose
    │  ├─ Passed to MCP container
    │  └─ Used: Notion requests
    │     Authorization: Bearer NOTION_API_KEY
    │
    └─ GITHUB_TOKEN
       ├─ Loaded by docker-compose
       ├─ Passed to MCP container
       └─ Used: GitHub requests
          Authorization: Bearer GITHUB_TOKEN


Request Flow:
→ You create GitHub issue
→ Webhook sent to n8n (no auth needed, internal)
→ n8n calls MCP (internal Docker network, no auth)
→ MCP calls GitHub API (uses GITHUB_TOKEN)
→ MCP calls Notion API (uses NOTION_API_KEY)
```

## ===========================================================================
## VOLUMES & PERSISTENCE
## ===========================================================================

```
┌─────────────────────────────────────────────────────────────┐
│ Docker Volumes (Persistent Storage)                         │
│                                                             │
│ n8n_data/                 ← Persists n8n data              │
│ ├─ database.sqlite        (or PostgreSQL if enabled)       │
│ ├─ workflows/             (imported workflow JSONs)        │
│ ├─ credentials/           (encrypted API credentials)      │
│ └─ .n8n/                  (other config files)             │
│                                                             │
│ postgres_data/            ← PostgreSQL database            │
│ └─ (database files)       (only if postgres profile used)  │
│                                                             │
│ What happens if container crashes:
│ • Docker volume persists → Data not lost ✅
│ • Container restarts → Reads from volume
│ • Everything recovers automatically
└─────────────────────────────────────────────────────────────┘
```

## ===========================================================================
## NETWORK ISOLATION
## ===========================================================================

```
┌─────────────────────────────────────────────────────────────┐
│ award-network (Internal Docker Bridge)                      │
│                                                             │
│ Can communicate:                                            │
│ • n8n (5678) ◄──► MCP (3001)          ✅                  │
│ • MCP ◄──► Notion API (external)       ✅                  │
│ • n8n ◄──► GitHub API (external)      ✅                  │
│                                                             │
│ Cannot communicate:                                         │
│ • Containers ◄──► Other Docker networks  ❌                │
│ • n8n ←→ Direct to Notion (must use MCP) ❌               │
│                                                             │
│ Why this design:
│ • Separation of concerns
│ • Single source of truth (MCP)
│ • Easy to debug/test
│ • Can replace Notion/GitHub APIs without changing n8n
└─────────────────────────────────────────────────────────────┘
```

---

## Quick Legend

```
─────► HTTP request  (arrows show request direction)
◄────► Bidirectional connection
      │
      ▼ Process flow
[Box] Process or component
(description in parentheses)
```
