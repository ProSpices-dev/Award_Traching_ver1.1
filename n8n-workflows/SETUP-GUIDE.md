# n8n + GitHub + Notion — Setup Guide

## Prerequisites

- n8n running locally at `http://localhost:5678`
- GitHub repo: `ProSpices-dev/Award_Traching_ver1.1`
- Notion database: `📋 Awards Tracker` (ID: `10f2a825-7ca2-41da-b1c1-4100e53f795c`)

---

## Step 1: Create GitHub Personal Access Token

1. Go to GitHub → Settings → Developer settings → Personal access tokens → **Tokens (classic)**
2. Click **Generate new token (classic)**
3. Name: `n8n-award-tracker`
4. Select scopes:
   - `repo` (full control of private repositories)
   - `admin:repo_hook` (for webhooks)
5. Click **Generate token** — copy it immediately

---

## Step 2: Create Notion Integration

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click **New integration**
3. Name: `n8n Award Tracker`
4. Select your workspace
5. Capabilities needed:
   - Read content
   - Update content
   - Insert content
6. Copy the **Internal Integration Secret**

### Share Database with Integration

1. Open the **📋 Awards Tracker** database in Notion
2. Click **...** (top right) → **Connections** → **Connect to** → select `n8n Award Tracker`

---

## Step 3: Setup GitHub Labels

Run the label setup script:

```bash
# Install gh CLI first if needed:
# sudo dnf install gh   (Fedora)

gh auth login
./scripts/setup-github-labels.sh
```

---

## Step 4: Add Credentials in n8n

Open `http://localhost:5678` → **Credentials** → **Add Credential**

### Credential 1: GitHub API

- Type: **GitHub API**
- Name: `GitHub account`
- Access Token: *(paste your GitHub PAT)*

### Credential 2: Notion API

- Type: **Notion API**
- Name: `Notion account`
- Internal Integration Secret: *(paste your Notion secret)*

### Credential 3: GitHub Token Header (for label API)

- Type: **Header Auth**
- Name: `GitHub Token Header`
- Name: `Authorization`
- Value: `Bearer YOUR_GITHUB_TOKEN`

---

## Step 5: Import Workflows

In n8n → **Workflows** → **Import from file** → import each file:

| # | File | What It Does |
|---|---|---|
| 1 | `workflow-1-github-issue-to-notion.json` | New GitHub issue → creates Notion page |
| 2 | `workflow-2-github-label-to-notion-status.json` | GitHub label change → updates Notion status |
| 3 | `workflow-3-deadline-reminder.json` | Daily check → alerts on approaching deadlines |
| 4 | `workflow-4-notion-update-to-github.json` | Notion status change → updates GitHub labels + comment |
| 5 | `workflow-5-monthly-report.json` | 1st of month → generates report in GitHub + Notion |

### After importing each workflow:

1. Open the workflow
2. Click each node that has a credential icon (🔑)
3. Select the correct credential from the dropdowns
4. Click **Save**
5. Toggle **Active** to ON

---

## Step 6: Configure GitHub Webhook

For Workflow 1 and 2 (GitHub Triggers):

1. After activating the workflow in n8n, copy the **Webhook URL** shown in the GitHub Trigger node
2. Go to GitHub repo → Settings → Webhooks → Add webhook
3. Payload URL: *(paste the n8n webhook URL)*
4. Content type: `application/json`
5. Events: Select **Issues** (for both create and label events)
6. Click **Add webhook**

**Note:** If n8n is running on localhost, you need to expose it with a tunnel:

```bash
# Option A: Use n8n's built-in tunnel (for testing)
n8n start --tunnel

# Option B: Use ngrok
ngrok http 5678
# Then use the ngrok URL as webhook base
```

---

## How It All Works Together

```
┌─────────────────────────────────────────────────────────────┐
│                    AWARD LIFECYCLE                           │
│                                                             │
│  GitHub Issue Created ──→ n8n WF1 ──→ Notion Page Created   │
│         │                                    │              │
│  Label Added ──→ n8n WF2 ──→ Notion Status Updated          │
│         │                                    │              │
│         │              n8n WF4 ←── Notion Status Changed     │
│         │                │                                   │
│  GitHub Label Updated ←──┘                                   │
│         │                                                    │
│  [Daily] n8n WF3 ──→ Check Deadlines ──→ Alert if urgent     │
│         │                                                    │
│  [Monthly] n8n WF5 ──→ Generate Report ──→ GitHub + Notion   │
└─────────────────────────────────────────────────────────────┘
```

---

## Label ↔ Status Mapping

| GitHub Label | Notion Status | Phase |
|---|---|---|
| `research` | 🔍 Research | Pre Award |
| `approved` | ✅ Approved | Pre Award |
| `organizer-contacted` | 📧 Contacted Organizer | Pre Award |
| `entry-in-progress` | ✍️ Entry In Progress | Pre Award |
| `submitted` | 📤 Submitted | Pre Award |
| `shortlisted` | 🏅 Shortlisted | Post Award |
| `won` | 🏆 Won | Post Award |
| `not-won` | ❌ Not Won | Post Award |

---

## Troubleshooting

| Issue | Fix |
|---|---|
| Webhook not triggering | Check n8n is running + GitHub webhook shows green ✓ |
| Notion page not created | Verify database is shared with integration |
| Labels not syncing | Check GitHub token has `repo` scope |
| Duplicate Notion entries | WF1 checks for existing `GitHub Issue #` before creating |
| Deadline alerts not firing | Ensure `Entry Deadline` is set in Notion (YYYY-MM-DD) |
