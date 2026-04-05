# 📋 Awards Tracker — Shared Task Board

> This file is the shared source of truth between Ahmed and the AI agent.
> Update statuses by changing `[ ]` → `[x]` (done) or `[~]` (skipped/cancelled).
> Last updated: 2026-04-04

---

## 🔴 Critical / Blockers

- [x] **Import n8n deadline workflow v2**
  - File: `n8n-workflows/workflow-deadline-alerts-v2.json`
  - Steps: n8n → Workflows → Import from file → connect Notion + GitHub credentials → Activate
  - _Owned by: Ahmed_

- [x] **Restart MCP server** to load the v2 schema changes
  - Command: `docker compose restart mcp-server`
  - _Owned by: Ahmed_

- [ ] **Test the new n8n workflow manually**
  - Open n8n → find "Awards — Deadline Alert System v2" → click **Execute Workflow**
  - Verify: Notion pull works, urgency calculation correct, GitHub comment posts
  - _Owned by: Ahmed_

---

## 🟠 High Priority

- [ ] **Add `Entry Deadline` dates to all active Notion awards**
  - Awards without a deadline date are invisible to the alert system
  - Check for any rows with blank `Entry Deadline` field
  - _Owned by: Ahmed_

- [ ] **Link `GitHub Issue #` on all Notion awards**
  - The GitHub comment/label step silently skips awards with no issue number
  - Format: `#123`
  - _Owned by: Ahmed_

- [x] **Configure Slack Integration for Daily Digest**
  - Bot token added to `.env` as `SLACK_BOT_TOKEN`
  - Workflow updated to use native n8n Slack Node instead of generic Webhook Call
  - Network reset done via `docker compose restart n8n`
  - _Owned by: AI_

- [ ] **Verify MCP server v2 is responding correctly**
  - Test: `curl http://localhost:3001/health`
  - Should return: `{ "status": "ok", "version": "2.0.0", "database": "a492de05-..." }`
  - _Owned by: Ahmed + AI can help debug_

---

## 🟡 Medium Priority

- [ ] **Review all existing n8n workflows for wrong DB ID**
  - Old wrong ID: `10f2a825-7ca2-41da-b1c1-4100e53f795c`
  - Correct ID: `a492de05-03f3-4451-9865-4c705812e0b0`
  - Affected files to check: `workflow-1` through `workflow-9`
  - _AI can audit and fix these_

- [ ] **Run MCP `sync_github_issues`** to backfill GitHub issues into Notion
  - Now also populates `GitHub Issue URL` field (was missing before)
  - _Owned by: Ahmed (trigger via API or n8n test)_

- [ ] **Populate missing `Priority Tier` and `Business` fields in Notion**
  - Required for `get_pipeline_summary` MCP tool to give useful output
  - _Owned by: Ahmed_

- [ ] **Archive or delete old `workflow-3-deadline-reminder.json`**
  - Replaced by `workflow-deadline-alerts-v2.json`
  - Keeping both risks duplicate alerts if both are active in n8n
  - _Owned by: Ahmed_

---

## 🟢 Low Priority / Enhancements

- [ ] **Build a React dashboard widget for the deadline digest**
  - Pull from `get_upcoming_deadlines` MCP endpoint
  - Show urgency bands as coloured cards
  - _AI can build this on request_

- [ ] **Add email alert channel** (alternative to Slack)
  - Use n8n's built-in Email node
  - _AI can add the node to the workflow_

- [ ] **Set up `get_pipeline_summary` as a scheduled weekly report**
  - Every Monday morning: summary of totals by status, priority, budget
  - _AI can build this on request_

- [ ] **Create a Notion page version of this TODO list**
  - Synced view in Notion for easy access
  - _AI can create this when Notion token is available_

---

## ✅ Completed

- [x] Identified correct Notion Awards Tracker DB ID: `a492de05-03f3-4451-9865-4c705812e0b0`
- [x] Mapped full database schema (30+ fields with correct types and names)
- [x] Rewrote MCP server (`servers/awards-db-server.js`) to v2 — schema-aligned
- [x] Built new n8n deadline alert workflow v2 (`workflow-deadline-alerts-v2.json`)
- [x] Added `get_upcoming_deadlines`, `get_pipeline_summary`, `update_status`, `stamp_last_synced` MCP methods
- [x] Fixed wrong title field (`Name` → `Award Name`) across MCP server
- [x] Fixed wrong status type (was `status` → correct is `select`)
- [x] `.gitignore` configured for the project

---

## 💬 AI Agent Notes

> Things the AI should remember when this file is referenced:

- Database ID: `a492de05-03f3-4451-9865-4c705812e0b0`
- GitHub Repo: `ProSpices-dev/Award_Traching_ver1.1`
- MCP runs on port `3001`
- n8n runs on port `5678`
- All Notion `Status` values are `select` type (NOT `status` type)
- Title field is `Award Name` (NOT `Name`)
- Key valid Status values: `🔍 Research`, `✅ Approved`, `📧 Contacted Organizer`, `✍️ Entry In Progress`, `📤 Submitted`, `🏅 Shortlisted`, `🏆 Won`, `❌ Not Won`
