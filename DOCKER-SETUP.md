# Docker Setup Guide — Award Tracking System

This guide covers containerized deployment of n8n + MCP server for production-ready award tracking.

---

## Prerequisites

- Docker & Docker Compose installed
- GitHub Personal Access Token (repo + admin:repo_hook scopes)
- Notion Internal Integration Secret
- Notion Database ID

---

## Quick Start (5 minutes)

### 1. Clone credentials template

```bash
cp .env.example .env
```

### 2. Add your credentials to `.env`

```bash
# Edit .env with your actual values
NOTION_API_KEY=ntn_****
GITHUB_TOKEN=ghp_****
```

### 3. Start the system

```bash
# Start n8n + MCP server
docker compose up -d

# View logs
docker compose logs -f n8n
docker compose logs -f mcp-server
```

### 4. Access services

- **n8n Dashboard**: http://localhost:5678
- **MCP API**: http://localhost:3001/health
- **MCP Health Check**: `curl http://localhost:3001`

---

## Available Profiles

### Standard (Default)

```bash
docker compose up -d
```

Includes: n8n + MCP server (uses SQLite)

### With PostgreSQL

For production persistence:

```bash
docker compose --profile postgres up -d
```

Then update `N8N_DATABASE_URL` in `.env`:

```env
DB_TYPE=postgres
DB_POSTGRES_HOST=postgres
DB_POSTGRES_PORT=5432
DB_POSTGRES_DATABASE=n8n
DB_POSTGRES_USER=n8n
DB_POSTGRES_PASSWORD=your_secure_password
```

---

## First-Time Setup

### Step 1: Initialize n8n Credentials

1. Open http://localhost:5678
2. Set up your admin account
3. Go to **Credentials** → **Add Credential**

#### GitHub API

- Type: **GitHub API**
- Access Token: (from `.env` GITHUB_TOKEN)

#### Notion API

- Type: **Notion API**
- Internal Integration Secret: (from `.env` NOTION_API_KEY)

### Step 2: Import Workflows

```bash
# Copy workflows to n8n volume
docker cp n8n-workflows/workflow-*.json award-tracking-n8n:/home/node/.n8n/workflows/
```

Or manually in n8n UI:
1. Click **Workflows** → **Import from file**
2. Select each workflow JSON file
3. Assign credentials to each node
4. Activate each workflow

### Step 3: Setup GitHub Webhook

For WF1 + WF2 (GitHub Triggers):

1. In n8n, open a workflow with GitHub trigger
2. Copy the **Webhook URL**
3. GitHub repo → Settings → Webhooks → Add webhook
4. **Payload URL**: (paste webhook URL)
5. **Content type**: `application/json`
6. **Events**: Issues
7. Save

---

## MCP Server API

### Endpoints

All requests use JSON-RPC 2.0 format.

#### List Awards

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "list_awards",
    "params": {},
    "id": 1
  }'
```

#### Get Award

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "get_award",
    "params": {"id": "notion-page-id"},
    "id": 1
  }'
```

#### Create Award

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "create_award",
    "params": {
      "title": "Award Name",
      "status": "research",
      "deadline": "2026-12-31",
      "github_issue": "#42"
    },
    "id": 1
  }'
```

#### Sync GitHub Issues

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "sync_github_issues",
    "params": {},
    "id": 1
  }'
```

#### Health Check

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "health",
    "params": {},
    "id": 1
  }'
```

---

## Management Commands

### View running containers

```bash
docker compose ps
```

### View logs

```bash
docker compose logs -f n8n      # n8n logs
docker compose logs -f mcp-server  # MCP server logs
```

### Stop services

```bash
docker compose down
```

### Stop and remove volumes (⚠️ deletes data)

```bash
docker compose down -v
```

### Rebuild containers

```bash
docker compose build --no-cache
docker compose up -d
```

### Execute command in container

```bash
docker compose exec mcp-server npm start
docker compose exec n8n n8n --help
```

---

## Networking

Services communicate via the `award-network` bridge:

| Service | Internal URL | External URL |
|---------|--------------|--------------|
| n8n | http://n8n:5678 | http://localhost:5678 |
| MCP Server | http://mcp-server:3001 | http://localhost:3001 |
| PostgreSQL | postgres://postgres:5432 | (not exposed) |

To call MCP from n8n workflows, use: `http://mcp-server:3001`

---

## Troubleshooting

### n8n won't start

```bash
docker compose logs n8n
# Check: disk space, permissions, port 5678 already in use
```

### MCP server crashes

```bash
docker compose logs mcp-server
# Check: NOTION_API_KEY, GITHUB_TOKEN are set correctly
```

### Can't connect GitHub webhook

Use ngrok tunnel for local development:

```bash
ngrok http 5678
# Update WEBHOOK_TUNNEL_URL in .env with ngrok URL
docker compose restart n8n
```

### Notion API 401 Unauthorized

- Verify NOTION_API_KEY is correct
- Database must be shared with the integration
- Check integration still has permissions in Notion

### Permission denied errors

```bash
sudo chown -R $(id -u):$(id -g) ./volumes/
```

---

## Production Checklist

- [ ] Use PostgreSQL instead of SQLite
- [ ] Set secure passwords for POSTGRES_PASSWORD
- [ ] Use environment-specific `.env` files
- [ ] Enable SSL/TLS (reverse proxy with nginx)
- [ ] Set up monitoring & alerting
- [ ] Regular backups of Postgres volume
- [ ] Rotate GitHub token quarterly
- [ ] Use GitHub Actions/CI for deployments
- [ ] Add rate limiting to MCP endpoints
- [ ] Enable n8n audit logs

---

## Next Steps

1. [Setup n8n workflows](./n8n-workflows/SETUP-GUIDE.md)
2. [Configure GitHub labels](./scripts/setup-github-labels.sh)
3. [Monitor logs](#view-logs)
