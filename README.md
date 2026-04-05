# Award Tracking System v1.1

**W7Worldwide** — Automated Awards Management with GitHub + Notion + n8n

---

## Architecture

```
                         ┌──────────────────────────────┐
                         │         n8n (localhost)       │
                         │    Automation Engine          │
                         └──────┬──────────────┬────────┘
                                │              │
                 ┌──────────────▼──┐    ┌──────▼──────────────┐
                 │     GitHub      │    │      Notion          │
                 │  Issue Tracker  │◄──►│  Awards Database     │
                 │                 │    │                      │
                 │  - Issues       │    │  - Awards Tracker    │
                 │  - Labels       │    │  - Board View        │
                 │  - Webhooks     │    │  - Calendar View     │
                 │  - Templates    │    │  - Monthly Reports   │
                 └─────────────────┘    └──────────────────────┘
```

## Workflow Overview

```
 GitHub                    n8n                      Notion
 ──────                    ───                      ──────

 Issue Created ──────► WF1: Create ──────────► New DB Entry
                                                    │
 Label Added ────────► WF2: Sync Status ─────► Update Status
                                                    │
 Label Updated ◄─────── WF4: Reverse Sync ◄── Status Changed
                                                    │
                        WF3: Daily @ 8AM ────► Check Deadlines
                              │                     │
                        Comment + Label ◄────── If urgent
                                                    │
                        WF5: Monthly @ 1st ──► Report to Both
```

## What's Inside

```
.
├── .github/
│   └── ISSUE_TEMPLATE/
│       └── new-award.yml            # Structured form for new awards
├── n8n-workflows/
│   ├── workflow-1-github-issue-to-notion.json       # Issue → Notion
│   ├── workflow-2-github-label-to-notion-status.json # Label → Status
│   ├── workflow-3-deadline-reminder.json             # Daily alerts
│   ├── workflow-4-notion-update-to-github.json       # Notion → GitHub
│   ├── workflow-5-monthly-report.json                # Monthly summary
│   └── SETUP-GUIDE.md                               # Full setup instructions
├── scripts/
│   └── setup-github-labels.sh       # Create all GitHub labels
├── Awards Management Guidelines.pdf  # W7Worldwide process guide
└── README.md                         # This file
```

---

## 🚀 Getting Started

### Quick Links

| Guide | Purpose |
|-------|---------|
| [QUICKSTART.md](./QUICKSTART.md) | 5-minute Docker setup |
| [DOCKER-SETUP.md](./DOCKER-SETUP.md) | Complete Docker documentation |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design & data flows |
| [**WORKFLOW-EXPLAINED.md**](./WORKFLOW-EXPLAINED.md) | **📖 Step-by-step visual guide (10 levels)** |
| [**ARCHITECTURE-DIAGRAM.md**](./ARCHITECTURE-DIAGRAM.md) | **📊 Complete ASCII architecture diagrams** |
| [ARCHITECTURE-QUICK-REF.md](./ARCHITECTURE-QUICK-REF.md) | **🎯 Quick reference card (printed)** |
| [SOLUTION-SUMMARY.md](./SOLUTION-SUMMARY.md) | What was fixed & created |
| [VERIFY-SETUP.sh](./VERIFY-SETUP.sh) | Automated setup validation |

### What's New (v1.1)

✨ **MCP Server** — Full Notion + GitHub API integration
🐳 **Docker Compose** — One-command deployment
📝 **Comprehensive Docs** — Setup guides & architecture
🔒 **Environment Management** — Secure credentials via `.env`
✅ **Health Checks** — Auto-restart & monitoring

---

### 🐳 With Docker (Recommended)

```bash
cp .env.example .env
# Edit .env with your credentials
docker compose up -d
```

**→ See [QUICKSTART.md](./QUICKSTART.md) for detailed 5-minute setup**

### Manual Setup (Legacy)

```bash
npm install n8n -g
n8n start
# Open http://localhost:5678
```

## Award Lifecycle (mapped from W7 Guidelines)

| Step | GitHub Action | n8n Workflow | Notion Update |
|---|---|---|---|
| 1. Research | Create issue with template | WF1 | New entry created |
| 2. Client Approval | Add `approved` label | WF2 | Status → ✅ Approved |
| 3. Contact Organizer | Add `organizer-contacted` | WF2 | Status → 📧 Contacted |
| 4. Write Entry | Add `entry-in-progress` | WF2 | Status → ✍️ In Progress |
| 5. Submit Entry | Add `submitted` | WF2 | Status → 📤 Submitted |
| 6. Results | Add `won` or `not-won` | WF2 | Status → 🏆 or ❌ |
| Daily | Automatic | WF3 | Deadline alerts |
| Monthly | Automatic | WF5 | Progress report |

## Connections

| Service | Configuration |
|---|---|
| GitHub Repo | Set in `.env`: `GITHUB_REPO=ProSpices-dev/Award_Traching_ver1.1` |
| Notion DB | Set in `.env`: `NOTION_DATABASE_ID=10f2a825-7ca2-41da-b1c1-4100e53f795c` |
| n8n | `http://localhost:5678` (Docker) or `http://n8n:5678` (container) |
| MCP Server | `http://localhost:3001` (Docker) or `http://mcp-server:3001` (container) |

**→ Full configuration: [.env.example](./.env.example)**
