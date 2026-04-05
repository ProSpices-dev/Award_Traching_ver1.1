# System Architecture & Workflow Explanation

## Level 1: Quick Start Flow (What Happens in 5 Minutes)

```
Step 1: cp .env.example .env
├─ Creates a copy of environment template
└─ Contains placeholders for your credentials

Step 2: Edit .env with your credentials
├─ NOTION_API_KEY = Your Notion integration secret
├─ GITHUB_TOKEN = Your GitHub personal access token
├─ NOTION_DATABASE_ID = Your Notion awards database ID
└─ GITHUB_REPO = Your GitHub repository (owner/repo)

Step 3: docker compose up -d
├─ Downloads n8n image (if not cached)
├─ Downloads Node.js 20 Alpine image (if not cached)
├─ Builds MCP server Docker image
├─ Creates award-network (Docker bridge network)
├─ Starts n8n container on port 5678
├─ Starts MCP server container on port 3001
└─ Waits for health checks (30 seconds)

Step 4: make health
├─ Checks n8n is responding on :5678
└─ Checks MCP server is responding on :3001
```

---

## Level 2: Docker Compose Architecture

### What Docker Does

```
Your Computer (Host)
│
├─ Port 5678 (exposed) ──┐
├─ Port 3001 (exposed) ──┤
└─ Docker Engine         │
   │                     │
   └─ Docker Bridge Network: "award-network"
      │
      ├─ Container 1: n8n Service
      │  ├─ Image: n8nio/n8n:latest
      │  ├─ Port: 5678
      │  ├─ Volumes: n8n_data (persistent storage)
      │  └─ Env: Node.js with n8n libraries
      │
      ├─ Container 2: MCP Server Service
      │  ├─ Image: award-tracking-mcp:latest (built from Dockerfile)
      │  ├─ Port: 3001
      │  ├─ Env: Node.js 20 Alpine
      │  └─ Dependencies: @notionhq/client, @octokit/rest
      │
      └─ Container 3: PostgreSQL (optional)
         ├─ Image: postgres:15-alpine
         ├─ Port: 5432 (internal only)
         └─ Volumes: postgres_data (persistent)
```

### Why Docker?

| Without Docker | With Docker |
|---|---|
| ❌ Install n8n globally on your machine | ✅ n8n runs isolated in container |
| ❌ Manage Node versions manually | ✅ Each container has its own Node version |
| ❌ Port conflicts if you run other services | ✅ Containers isolated on internal network |
| ❌ Difficulty resetting state | ✅ `docker compose down -v` removes everything |
| ❌ Hard to move between machines | ✅ Works identically on any machine with Docker |

---

## Level 3: Service Communication Flow

### The Network Topology

```
┌──────────────────────────────────────────────────────────────┐
│ Docker Bridge Network: award-network                         │
│                                                              │
│  ┌─────────────────┐           ┌──────────────────┐        │
│  │   n8n Service   │           │  MCP Server      │        │
│  │   Port: 5678    │◄─────────► Port: 3001        │        │
│  │   Hostname:     │  JSON-RPC  Hostname:         │        │
│  │   n8n           │  HTTP      mcp-server        │        │
│  └─────────────────┘           └──────────────────┘        │
│         ▲                               ▲                   │
│         │                               │                   │
│         │ Webhook Tunnel                │ API Calls         │
│         │ (via tunnel service)          │                   │
│         │                               │                   │
└─────────┼───────────────────────────────┼───────────────────┘
          │                               │
          ▼                               ▼
    ┌─────────────┐                ┌─────────────┐
    │   GitHub    │                │   Notion    │
    │   API       │                │   API       │
    │  (Internet) │                │ (Internet)  │
    └─────────────┘                └─────────────┘
```

### How They Talk

**Inside Docker Network (Internal)**:
```
n8n → http://mcp-server:3001 (fast, secure)
```

**To External APIs**:
```
n8n → https://api.github.com (uses GITHUB_TOKEN)
MCP Server → https://api.notion.com (uses NOTION_API_KEY)
```

---

## Level 4: Data Flow - Complete Workflow

### Scenario: Create a New Award

```
STEP 1: Create GitHub Issue
────────────────────────────

You go to your GitHub repo and create an issue:
  Title: "Apply for TechCrunch Disrupt"
  Body: "Award deadline: 2026-12-15"
                    │
                    ▼
GitHub sends webhook to n8n
  (Configured in GitHub Settings → Webhooks)
  Payload: GitHub Issue #42, title, body, labels
  Webhook URL: http://your-domain:5678/webhook/github-issue


STEP 2: n8n Workflow 1 Triggered
───────────────────────────────

n8n receives the webhook
           │
           ▼
┌─ GitHub Trigger Node
│  Extracts: issue number, title, description
│
├─ Check if already exists in Notion
│  Calls: MCP Server (list_awards)
│         POST http://mcp-server:3001
│         Body: {"method": "list_awards", ...}
│
├─ If NOT found → Create new award
│  Calls: MCP Server (create_award)
│         POST http://mcp-server:3001
│         Body: {
│           "method": "create_award",
│           "params": {
│             "title": "Apply for TechCrunch Disrupt",
│             "status": "research",
│             "github_issue": "#42"
│           }
│         }
│
└─ MCP Server processes request
   │
   ├─ Validates the data
   ├─ Creates Notion page in awards database
   ├─ Sets properties:
   │  ├─ Name: "Apply for TechCrunch Disrupt"
   │  ├─ Status: 🔍 Research
   │  ├─ GitHub Issue #: "#42"
   │  └─ Entry Deadline: (parsed from body)
   │
   └─ Returns: {"id": "notion-page-id", ...}


STEP 3: Award Now in Notion
───────────────────────────

Notion Database Updated:
┌─────────────────────────────────────────────────────┐
│ Awards Tracker Database                             │
├─────────────────────────────────────────────────────┤
│ Name         │ Status │ GitHub # │ Deadline        │
├─────────────────────────────────────────────────────┤
│ TechCrunch   │ 🔍    │ #42      │ 2026-12-15      │
│ Disrupt      │       │          │                 │
└─────────────────────────────────────────────────────┘
     ▲
     │ Created by MCP Server
     │
     ▲ Now this award exists in BOTH GitHub issues AND Notion!
```

---

### Scenario: Update Status in Notion

```
STEP 1: Add Label in GitHub
─────────────────────────────

You add the "approved" label to GitHub Issue #42
                    │
                    ▼
GitHub sends webhook: "label added"


STEP 2: n8n Workflow 2 Triggered
─────────────────────────────────

n8n receives label webhook
        │
        ▼
├─ GitHub Trigger (label event)
│  Extracts: issue number, label name
│
├─ Map label to Notion status
│  "approved" → Status = "✅ Approved"
│
└─ Call MCP Server (update_award)
   POST http://mcp-server:3001
   {
     "method": "update_award",
     "params": {
       "id": "notion-page-id",
       "status": "approved"
     }
   }
           │
           ▼
    MCP Server updates Notion


STEP 3: Notion Updates
───────────────────────

┌─────────────────────────────────────────────────────┐
│ Awards Tracker Database                             │
├─────────────────────────────────────────────────────┤
│ Name         │ Status │ GitHub # │ Deadline        │
├─────────────────────────────────────────────────────┤
│ TechCrunch   │ ✅    │ #42      │ 2026-12-15      │ ← Updated!
│ Disrupt      │ Approved       │                 │
└─────────────────────────────────────────────────────┘
```

---

### Scenario: Deadline Reminder (Daily at 8 AM)

```
STEP 1: Cron Job Triggers
──────────────────────────

n8n Workflow 3 triggers at 08:00 UTC every day
                    │
                    ▼
├─ Call MCP Server (list_awards)
│  GET http://mcp-server:3001
│  {"method": "list_awards", "params": {}}
│
└─ MCP returns all awards with deadlines


STEP 2: Process Results
───────────────────────

n8n checks each award:
  For each award:
    deadline = entry_deadline - today_date

    IF deadline ≤ 7 days AND status ≠ "submitted":
      │
      ├─ Add "urgent" label to GitHub issue
      ├─ Add comment to GitHub: "Only 5 days left!"
      └─ Update Notion status to "⚠️ Urgent"


STEP 3: Action Taken
──────────────────

GitHub Issue #42:
  New Label: ⚠️ urgent
  New Comment: "Only 5 days left to submit the award!"

Notion Entry:
  Status changed to: ⚠️ Urgent
  User sees notification in Notion
```

---

## Level 5: Complete System Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          YOUR COMPUTER                                   │
│                                                                          │
│  Terminal/Browser                                                        │
│       ▲                                                                   │
│       │                                                                   │
│       ├─ http://localhost:5678 ─────► n8n UI                           │
│       └─ http://localhost:3001 ─────► MCP Health Check                 │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                        DOCKER ENGINE                                     │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │ Docker Bridge Network: award-network                           │    │
│  │                                                                │    │
│  │  ┌──────────────────────────┐      ┌──────────────────────┐  │    │
│  │  │   n8n Container          │      │  MCP Container       │  │    │
│  │  │                          │      │                      │  │    │
│  │  │  • n8n engine            │      │  • Node.js 20        │  │    │
│  │  │  • Port 5678             │      │  • Port 3001         │  │    │
│  │  │  • Workflows deployed    │◄────►  • Notion client     │  │    │
│  │  │  • Health: /healthz      │   HTTP  • GitHub client    │  │    │
│  │  │  • Database: SQLite      │        • Health: /health   │  │    │
│  │  │                          │        • Server: running   │  │    │
│  │  └──────────────────────────┘      └──────────────────────┘  │    │
│  │           ▲                                    ▲               │    │
│  │  Webhooks │                                    │ API Calls     │    │
│  │           │                                    │               │    │
│  └───────────┼────────────────────────────────────┼───────────────┘    │
│              │                                    │                     │
└──────────────┼────────────────────────────────────┼─────────────────────┘
               │                                    │
               ▼                                    ▼
        ┌──────────────┐                  ┌──────────────┐
        │   GitHub     │                  │   Notion     │
        │   (Internet) │                  │ (Internet)   │
        │              │                  │              │
        │ • Issues     │                  │ • Database   │
        │ • Labels     │                  │ • Pages      │
        │ • Webhooks   │                  │ • APIs       │
        │ • Comments   │                  │ • Properties │
        └──────────────┘                  └──────────────┘
```

---

## Level 6: Detailed MCP Server Architecture

### What is the MCP Server?

```
MCP = Model Context Protocol (but here we use JSON-RPC 2.0)

It's a translation layer:
  GitHub API  ──┐
                ├──► MCP Server ◄──┐
  Notion API  ──┤                   │
                │                   │
                │   Unified          ▼
                │   Interface    n8n Workflows
                │   (JSON-RPC)
```

### MCP Server Methods

```
Method 1: list_awards()
───────────────────────
Request:  {"jsonrpc":"2.0", "method":"list_awards", "id":1}
Response: [
            {
              "id": "notion-page-id",
              "title": "Techcrunch Disrupt",
              "status": "research",
              "deadline": "2026-12-15",
              "github_issue": "#42"
            },
            ...
          ]

What it does:
  1. Query Notion database
  2. Get all awards
  3. Extract important fields
  4. Return as JSON array


Method 2: get_award(id)
──────────────────────
Request:  {"jsonrpc":"2.0", "method":"get_award",
           "params":{"id":"notion-page-id"}, "id":2}
Response: {
            "id": "notion-page-id",
            "title": "Techcrunch Disrupt",
            "status": "research",
            "deadline": "2026-12-15",
            "github_issue": "#42",
            "created_at": "2026-04-01T10:00:00Z",
            "updated_at": "2026-04-02T15:30:00Z"
          }

What it does:
  1. Get single page from Notion
  2. Retrieve all properties
  3. Return complete award details


Method 3: create_award(title, status, deadline, github_issue)
────────────────────────────────────────────────────────────
Request:  {"jsonrpc":"2.0", "method":"create_award",
           "params":{
             "title": "Apply for X Award",
             "status": "research",
             "deadline": "2026-12-31",
             "github_issue": "#42"
           }, "id":3}
Response: {
            "id": "new-notion-page-id",
            "title": "Apply for X Award",
            "status": "research"
          }

What it does:
  1. Validate input
  2. Create new page in Notion database
  3. Set all properties
  4. Return new page ID


Method 4: update_award(id, title, status, deadline)
───────────────────────────────────────────────────
Request:  {"jsonrpc":"2.0", "method":"update_award",
           "params":{
             "id": "notion-page-id",
             "status": "approved"
           }, "id":4}
Response: {"id": "notion-page-id", "updated": true}

What it does:
  1. Find existing page in Notion
  2. Update specified properties
  3. Save changes
  4. Confirm success


Method 5: sync_github_issues()
──────────────────────────────
Request:  {"jsonrpc":"2.0", "method":"sync_github_issues",
           "params":{}, "id":5}
Response: {
            "synced": 3,
            "results": [
              {"action": "created", "issue": 42, "notion_id": "..."},
              {"action": "skipped", "issue": 43, "reason": "already exists"},
              {"action": "created", "issue": 44, "notion_id": "..."}
            ]
          }

What it does:
  1. Get all GitHub issues from repo
  2. Check if each exists in Notion
  3. CREATE new Notion entries for new issues
  4. SKIP issues already in Notion
  5. Return summary


Method 6: health()
──────────────────
Request:  {"jsonrpc":"2.0", "method":"health", "params":{}, "id":6}
Response: {"status": "ok", "timestamp": "2026-04-02T15:30:00Z"}

What it does:
  1. Check if server is running
  2. Used by Docker health checks
  3. Confirms Notion & GitHub clients are initialized
```

---

## Level 7: n8n Workflow Examples

### Workflow 1: GitHub Issue → Notion

```
┌─────────────────────────────────────────────────────────┐
│ Workflow 1: GitHub Issue to Notion                      │
└─────────────────────────────────────────────────────────┘

Node 1: GitHub Trigger (Webhook)
┌──────────────────────────────────┐
│ Event: issue.opened              │
│ Webhook URL: (auto-generated)    │
│ Listens: GitHub events           │
└──────────────────────────────────┘
        ▼ JSON payload

Node 2: Extract Fields
┌──────────────────────────────────┐
│ Extracts:                        │
│ • issue.number → issues_id       │
│ • issue.title → award_title      │
│ • issue.body → description       │
│ • issue.labels → labels          │
└──────────────────────────────────┘
        ▼

Node 3: HTTP Request (Check Existing)
┌──────────────────────────────────┐
│ POST http://mcp-server:3001      │
│ Body: {                          │
│   "method": "list_awards",       │
│   "params": {                    │
│     "filter": {                  │
│       "github_issue": "#42"      │
│     }                            │
│   }                              │
│ }                                │
└──────────────────────────────────┘
        ▼ Response

Node 4: Decision
┌──────────────────────────────────┐
│ IF response.length > 0:          │
│   → (skip, already exists)       │
│ ELSE:                            │
│   → (continue to create)         │
└──────────────────────────────────┘
        ▼

Node 5: HTTP Request (Create)
┌──────────────────────────────────┐
│ POST http://mcp-server:3001      │
│ Body: {                          │
│   "method": "create_award",      │
│   "params": {                    │
│     "title": award_title,        │
│     "status": "research",        │
│     "github_issue": "#42",       │
│     "deadline": parsed_date      │
│   }                              │
│ }                                │
└──────────────────────────────────┘
        ▼ Creates page

Node 6: Notify
┌──────────────────────────────────┐
│ Send Slack message (optional)    │
│ "New award created: Techcrunch"  │
└──────────────────────────────────┘
```

### Workflow 3: Daily Deadline Check

```
┌─────────────────────────────────────────────────────────┐
│ Workflow 3: Deadline Reminder (Cron)                    │
└─────────────────────────────────────────────────────────┘

Node 1: Cron Trigger
┌──────────────────────────────────┐
│ Schedule: 08:00 UTC every day    │
│ Triggered automatically          │
└──────────────────────────────────┘
        ▼

Node 2: HTTP Request (List All)
┌──────────────────────────────────┐
│ POST http://mcp-server:3001      │
│ Body: {                          │
│   "method": "list_awards",       │
│   "params": {}                   │
│ }                                │
└──────────────────────────────────┘
        ▼ Returns: [awards array]

Node 3: Loop Through Results
┌──────────────────────────────────┐
│ FOR EACH award in awards:        │
│   └─ Check: deadline - today     │
└──────────────────────────────────┘
        ▼

Node 4: Filter Urgent
┌──────────────────────────────────┐
│ IF deadline ≤ 7 days:            │
│   AND status ≠ "submitted":      │
│   → Continue                     │
│ ELSE:                            │
│   → Skip to next award           │
└──────────────────────────────────┘
        ▼

Node 5: GitHub - Add Label
┌──────────────────────────────────┐
│ GitHub API: add_label            │
│ Issue: #42                       │
│ Label: urgent                    │
└──────────────────────────────────┘
        ▼

Node 6: GitHub - Add Comment
┌──────────────────────────────────┐
│ GitHub API: create_comment       │
│ Issue: #42                       │
│ Comment: "Only 5 days left!"     │
└──────────────────────────────────┘
        ▼

Node 7: MCP - Update Status
┌──────────────────────────────────┐
│ POST http://mcp-server:3001      │
│ Body: {                          │
│   "method": "update_award",      │
│   "params": {                    │
│     "id": "notion-page-id",      │
│     "status": "urgent"           │
│   }                              │
│ }                                │
└──────────────────────────────────┘
        ▼ Updates Notion

Node 8: Finish
└──────────────────────────────────┘
```

---

## Level 8: State Management

### Where Data Flows

```
GitHub (Source of Truth #1)
  │
  ├─ Issues (with labels)
  └─ Webhooks (trigger events)
       │
       ▼
    n8n (Orchestrator)
       │
       ├─ Workflow logic
       ├─ Scheduling (cron)
       └─ External integrations
       │
       ▼
    MCP Server (API Gateway)
       │
       ├─ Translates GitHub ↔ Notion
       ├─ Validates data
       └─ Handles API calls
       │
       ▼
Notion Database (Source of Truth #2)
  │
  ├─ Awards pages
  ├─ Status properties
  └─ Deadline dates
```

### Data Consistency

```
GitHub Issue #42:
  Title: "Apply for Techcrunch Disrupt"
  Labels: ["approved", "submitted"]
  │
  └──► Synced to Notion ──┐
                          │
Notion Page:              │
  Title: "Apply for..."   │
  Status: "✅ Approved"   │
  Submitted: "Yes"        │
  │                       │
  └◄─ Synced back ────────┴──► GitHub Labels update
```

---

## Level 9: Error Handling

### What Happens if Something Fails

```
Scenario: Notion API returns 401 (unauthorized)

MCP Server receives request
         │
         ▼
Try to create page in Notion
         │
         ├─ Notion API returns: 401 Unauthorized
         │
         └─ Error caught in try-catch block
             │
             ▼
         Format error response:
         {
           "jsonrpc": "2.0",
           "error": {
             "code": -32603,
             "message": "Failed to create award: 401 Unauthorized"
           },
           "id": 1
         }
             │
             ▼
         Return to n8n
             │
             ▼
         n8n displays error in UI
         (You can see in workflow execution logs)
             │
             ▼
         n8n can be configured to:
         • Retry the request
         • Send alert email
         • Skip and continue
         • Pause workflow
```

---

## Level 10: Complete Timeline Example

### What Happens Over 24 Hours

```
04/02/2026 - DAY IN THE LIFE

00:00 UTC - Midnight
  System running normally
  No activity

08:00 UTC - Morning (Deadline Check)
  ├─ Cron triggers: Workflow 3
  ├─ Lists all awards
  ├─ Finds award with deadline in 5 days
  ├─ Adds "urgent" label to GitHub
  └─ Updates Notion status

10:30 UTC - User Creates Issue
  ├─ You add GitHub issue: "Apply for Award X"
  ├─ GitHub sends webhook
  ├─ Workflow 1 triggers
  ├─ MCP creates Notion entry
  └─ Notion now has the award

12:00 UTC - User Approves
  ├─ You add "approved" label to issue #42
  ├─ GitHub sends webhook
  ├─ Workflow 2 triggers
  ├─ MCP updates Notion status
  └─ Notion shows: ✅ Approved

14:00 UTC - Manual Sync (Optional)
  ├─ You manually call MCP: sync_github_issues()
  ├─ Syncs any new GitHub issues
  └─ Creates missing Notion entries

16:30 UTC - User Updates in Notion
  ├─ You change Notion status to "submitted"
  ├─ Notion sends webhook
  ├─ Workflow 4 triggers
  ├─ MCP calls GitHub API
  ├─ Adds "submitted" label
  └─ Adds comment to GitHub issue

20:00 UTC - Evening
  ├─ No activity
  └─ System idle

23:59 UTC - End of Day
  ├─ All data synced
  ├─ GitHub = Notion (consistent)
  └─ Ready for tomorrow
```

---

## Key Takeaways

### The Flow is Automated

```
You do action → GitHub/Notion webhook → n8n workflow → MCP Server →
Database update → You see result
```

### Three Key Players

1. **GitHub** - Issue tracker & labels
   - Source of truth for raw award research
   - Triggers workflows via webhooks

2. **n8n** - Automation engine
   - Listens to events from GitHub/Notion
   - Decides what to do
   - Calls MCP to execute actions

3. **Notion** - Database & workspace
   - Source of truth for award status
   - Provides UI for tracking
   - Searchable database

4. **MCP Server** - Translation layer
   - Speaks both Notion and GitHub
   - Validates data
   - Handles errors

### It's All About Synchronization

```
GitHub Issue ←→ n8n ←→ MCP ←→ Notion Database

Everything stays in sync automatically!
```

