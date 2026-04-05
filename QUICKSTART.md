# Quick Start — Award Tracking System

## ✅ What's Fixed

1. ✅ **Created MCP Server** (`./servers/awards-db-server.js`)
   - Full JSON-RPC 2.0 implementation
   - Notion + GitHub API integration
   - Health checks & error handling

2. ✅ **Docker Compose Setup** (`docker-compose.yml`)
   - n8n + MCP server orchestration
   - Network isolation
   - Health checks

3. ✅ **Environment Configuration** (`.env.example`)
   - All secrets externalized
   - Production-ready

---

## 🚀 Get Started in 3 Steps

### Step 1: Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
# Add: NOTION_API_KEY, GITHUB_TOKEN
```

### Step 2: Install Dependencies

```bash
cd servers/
npm install
cd ..
```

### Step 3: Start Docker Containers

```bash
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

### Step 4: Verify it's working

```bash
# Check n8n
curl http://localhost:5678/healthz

# Check MCP server
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"health","params":{},"id":1}'
```

---

## 📋 Next Steps

1. **Setup n8n**: http://localhost:5678 → Create admin account
2. **Add Credentials**: GitHub + Notion APIs in n8n
3. **Import Workflows**: Upload JSON files from `n8n-workflows/`
4. **Configure Webhooks**: GitHub repo → Webhooks
5. **Test Sync**: Run `sync_github_issues` via MCP

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5678 in use | `lsof -i :5678` then kill process |
| MCP won't start | Check `.env` has NOTION_API_KEY & GITHUB_TOKEN |
| Webhook failing | Use ngrok: `ngrok http 5678` |
| Logs too verbose | `docker compose logs --tail 50 n8n` |

---

## 📚 Full Documentation

- [Docker Setup](./DOCKER-SETUP.md)
- [n8n Workflows](./n8n-workflows/SETUP-GUIDE.md)
- [Architecture](./README.md)
