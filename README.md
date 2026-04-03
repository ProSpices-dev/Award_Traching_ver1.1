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

## Quick Start

### 1. Install n8n
```bash
npm install n8n -g
n8n start
# Open http://localhost:5678
```

### 2. Setup GitHub Labels
```bash
gh auth login
./scripts/setup-github-labels.sh
```

### 3. Configure Credentials in n8n
- **GitHub**: Personal Access Token with `repo` + `admin:repo_hook` scope
- **Notion**: Internal Integration Secret (share DB with integration)
- See [SETUP-GUIDE.md](n8n-workflows/SETUP-GUIDE.md) for step-by-step

### 4. Import Workflows
Import all 5 JSON files from `n8n-workflows/` into n8n and activate them.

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

| Service | ID / URL |
|---|---|
| GitHub Repo | `ProSpices-dev/Award_Traching_ver1.1` |
| Notion DB | `10f2a825-7ca2-41da-b1c1-4100e53f795c` |
| Notion Parent | `🏆 PR Award Tracking System 2026` |
| n8n | `http://localhost:5678` |
