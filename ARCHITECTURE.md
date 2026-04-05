# Architecture — Award Tracking System

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      DOCKER COMPOSE                             │
│                   award-network (bridge)                         │
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────────────────┐ │
│  │   n8n Service    │         │   MCP Server Service         │ │
│  │  (port 5678)     │         │     (port 3001)              │ │
│  │                  │         │                              │ │
│  │  Automation      │◄───────►│  Notion + GitHub APIs        │ │
│  │  Engine          │         │  JSON-RPC 2.0 Protocol       │ │
│  │                  │         │  Health Checks               │ │
│  └────────┬─────────┘         └──────────────┬───────────────┘ │
│           │                                  │                  │
│           │                                  │                  │
│  ┌────────▼──────────────────────────────────▼──────────────┐  │
│  │        Shared Volume: n8n_data                           │  │
│  │        - Workflows                                       │  │
│  │        - Credentials                                     │  │
│  │        - Database (SQLite or PostgreSQL)                │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
         │                                │
         ▼                                ▼
    ┌──────────┐                   ┌────────────┐
    │ GitHub   │                   │  Notion    │
    │ API      │◄──────────────────►│  API       │
    │ (REST)   │   REST Calls       │  (REST)    │
    └──────────┘                   └────────────┘
```

---

## Data Flow

### 1. GitHub Issue Created

```
GitHub Issue
    │
    ▼
GitHub Webhook ──────► n8n WF1 (GitHub Trigger)
    │
    ▼
MCP Server ──────► Notion Database
(create_award)     New Entry Created
```

### 2. Label Updated in GitHub

```
GitHub Label Update
    │
    ▼
GitHub Webhook ──────► n8n WF2 (GitHub Trigger)
    │
    ▼
MCP Server ──────► Notion Database
(update_award)    Status Updated
```

### 3. Notion Status Changed

```
Notion Update
    │
    ▼
Notion Webhook ──────► n8n WF4 (Notion Trigger)
    │
    ▼
MCP Server ──────► GitHub API
(GitHub REST)      Labels & Comments Updated
```

### 4. Daily Deadline Check

```
n8n Cron Trigger
(Every day 8 AM)
    │
    ▼
n8n WF3 ──────► MCP Server (list_awards)
    │
    ▼
If Deadline Near:
Add Label + Comment to GitHub
Add Status Update to Notion
```

### 5. Monthly Report

```
n8n Cron Trigger
(1st of month 1 AM)
    │
    ▼
n8n WF5 ──────► MCP Server (list_awards)
    │
    ├──────► GitHub API (Create Issue)
    │
    └──────► Notion API (Create Page)
```

---

## Service Communication

### MCP Server

**Role**: Central data access layer

**Responsibilities**:
- Notion database queries/updates
- GitHub issues/labels API calls
- Data validation & transformation
- JSON-RPC 2.0 request/response handling

**Exposed Methods**:
```
list_awards        - Query all awards with filters
get_award          - Fetch single award details
create_award       - Create new award entry
update_award       - Update award properties
sync_github_issues - Bulk sync GitHub issues → Notion
health             - Service health check
```

**Security**:
- Environment variables for API keys (not hardcoded)
- Health checks every 30s
- Restart policy: unless-stopped
- Runs in isolated container

### n8n Service

**Role**: Workflow automation orchestrator

**Responsibilities**:
- Webhook listening (GitHub events)
- Scheduled job execution (cron)
- Notion trigger listening
- Integration of multiple services

**Integrations**:
- GitHub Webhooks
- Notion Webhooks
- MCP Server (HTTP JSON-RPC)
- Email (optional)
- Slack (optional)

**Security**:
- Credentials stored encrypted in database
- Environment variables for API keys
- Separate containers for isolation
- Network restricted to docker network

---

## Environment Variables

### Critical (Must Set)

```env
NOTION_API_KEY=ntn_xxxxx              # Notion integration secret
GITHUB_TOKEN=ghp_xxxxx                # GitHub personal access token
NOTION_DATABASE_ID=xxxxx-xxxxx-xxxxx  # Notion awards database ID
GITHUB_REPO=owner/repo                # GitHub repository
```

### Optional (Defaults Provided)

```env
N8N_HOST=localhost
N8N_PROTOCOL=http
WEBHOOK_TUNNEL_URL=http://localhost:5678
TIMEZONE=UTC
DB_TYPE=sqlite
PORT=3001
NODE_ENV=production
```

---

## Networking

All services communicate over Docker's `award-network` bridge:

| Service | Internal DNS | External URL | Port |
|---------|--------------|--------------|------|
| n8n | n8n | localhost | 5678 |
| MCP | mcp-server | localhost | 3001 |
| Postgres | postgres | (internal only) | 5432 |

From n8n workflows, reference MCP as: `http://mcp-server:3001`

---

## Scaling Considerations

### Current Setup (Development)

- Single n8n instance
- Single MCP instance
- SQLite database
- Good for: PoC, testing, small teams

### Production Setup

```yaml
# Multi-instance deployment
n8n:
  replicas: 2
  load_balancer: true

mcp-server:
  replicas: 3
  load_balancer: true

postgres:
  primary: 1
  replica: 2
  backup: daily
```

### Database Optimization

- Switch from SQLite to PostgreSQL
- Connection pooling (pgBouncer)
- Regular backups
- Index on `GitHub Issue #` in Notion

---

## Monitoring & Logging

### Health Checks

**n8n**: `GET /healthz`
- Checks API responsiveness
- 30s intervals, fail after 3 retries
- Start period: 60s

**MCP**: `POST /` with `{"method":"health"}`
- Returns status + timestamp
- 30s intervals, fail after 3 retries
- Start period: 30s

### Log Aggregation

```bash
# View all logs
docker compose logs

# Follow specific service
docker compose logs -f mcp-server

# Last N lines
docker compose logs --tail 100 n8n
```

### Performance Metrics

Monitor:
- Container memory usage
- API response times
- Webhook delivery latency
- Notion API quota usage
- GitHub API rate limits

---

## Security

### Secrets Management

✅ **Current**: Environment variables in `.env`
⚠️ **Better**: Docker Secrets or Vault
✅ **Best**: CI/CD with encrypted secrets + HashiCorp Vault

### Network Security

✅ Containers isolated in bridge network
✅ Only ports 5678 & 3001 exposed to host
✅ API keys never logged
⚠️ No TLS between containers (add reverse proxy for production)

### API Security

✅ GitHub tokens with minimal scopes
✅ Notion integration permissions scoped to single DB
✅ MCP server validates all inputs
⚠️ Add rate limiting for production
⚠️ Add request authentication for production

---

## Disaster Recovery

### Backup Strategy

```bash
# Backup n8n data
docker compose exec n8n tar czf /backup.tar.gz /home/node/.n8n

# Backup Notion (via API)
# MCP sync_github_issues stores state

# Backup PostgreSQL
docker compose exec postgres pg_dump -U n8n n8n > backup.sql
```

### Restore Procedure

1. Stop containers: `docker compose stop`
2. Restore volumes: `docker volume restore`
3. Restore database: `psql < backup.sql`
4. Start containers: `docker compose up -d`
5. Verify: `make health`

---

## Deployment Checklist

- [ ] `.env` file created with real values
- [ ] GitHub repo has webhook configured
- [ ] Notion database shared with integration
- [ ] GitHub token has correct scopes
- [ ] n8n credentials are set up
- [ ] All 5 workflows imported & activated
- [ ] Health checks passing: `make health`
- [ ] Test: Create GitHub issue, verify Notion update
- [ ] Monitoring set up
- [ ] Backup strategy documented
