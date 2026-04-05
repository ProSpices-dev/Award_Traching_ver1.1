#!/bin/bash

# Award Tracking System — Setup Verification Script
# Checks all components are properly configured

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 Award Tracking System — Verification Script${NC}\n"

# Check 1: .env file
echo -e "${BLUE}[1/10]${NC} Checking .env file..."
if [ ! -f .env ]; then
    echo -e "${RED}✗ .env file not found${NC}"
    echo "   Run: cp .env.example .env"
    exit 1
fi
echo -e "${GREEN}✓ .env file exists${NC}"

# Check 2: Required environment variables
echo -e "\n${BLUE}[2/10]${NC} Checking required environment variables..."
REQUIRED_VARS=("NOTION_API_KEY" "GITHUB_TOKEN" "NOTION_DATABASE_ID" "GITHUB_REPO")
for var in "${REQUIRED_VARS[@]}"; do
    if ! grep -q "^${var}=" .env; then
        echo -e "${RED}✗ ${var} not set in .env${NC}"
        exit 1
    fi
done
echo -e "${GREEN}✓ All required environment variables present${NC}"

# Check 3: Docker installed
echo -e "\n${BLUE}[3/10]${NC} Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker not installed${NC}"
    echo "   Install from: https://docs.docker.com/install/"
    exit 1
fi
echo -e "${GREEN}✓ Docker installed ($(docker --version))${NC}"

# Check 4: Docker Compose installed
echo -e "\n${BLUE}[4/10]${NC} Checking Docker Compose installation..."
if ! command -v docker compose &> /dev/null; then
    echo -e "${RED}✗ Docker Compose not installed${NC}"
    echo "   Install from: https://docs.docker.com/compose/install/"
    exit 1
fi
echo -e "${GREEN}✓ Docker Compose installed${NC}"

# Check 5: Required files exist
echo -e "\n${BLUE}[5/10]${NC} Checking required files..."
REQUIRED_FILES=(
    "docker-compose.yml"
    "servers/awards-db-server.js"
    "servers/package.json"
    "servers/Dockerfile"
    "mcp.json"
)
for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        echo -e "${RED}✗ Missing: $file${NC}"
        exit 1
    fi
done
echo -e "${GREEN}✓ All required files present${NC}"

# Check 6: n8n workflows exist
echo -e "\n${BLUE}[6/10]${NC} Checking n8n workflows..."
WORKFLOW_COUNT=$(find n8n-workflows -name "workflow-*.json" 2>/dev/null | wc -l)
if [ "$WORKFLOW_COUNT" -lt 5 ]; then
    echo -e "${YELLOW}⚠ Only found ${WORKFLOW_COUNT}/5 workflows${NC}"
    echo "  Expected: workflow-1 through workflow-5"
else
    echo -e "${GREEN}✓ All 5 workflows found${NC}"
fi

# Check 7: Node dependencies (optional)
echo -e "\n${BLUE}[7/10]${NC} Checking Node.js dependencies..."
if [ -d "servers/node_modules" ]; then
    echo -e "${GREEN}✓ Node dependencies already installed${NC}"
else
    echo -e "${YELLOW}⚠ Node dependencies not installed${NC}"
    echo "  Run: cd servers && npm install && cd .."
fi

# Check 8: GitHub repo format
echo -e "\n${BLUE}[8/10]${NC} Validating GitHub repository format..."
GITHUB_REPO=$(grep "^GITHUB_REPO=" .env | cut -d'=' -f2)
if [[ $GITHUB_REPO =~ ^[a-zA-Z0-9._-]+/[a-zA-Z0-9._-]+$ ]]; then
    echo -e "${GREEN}✓ GitHub repo format valid: $GITHUB_REPO${NC}"
else
    echo -e "${RED}✗ Invalid GitHub repo format: $GITHUB_REPO${NC}"
    echo "   Expected: owner/repo"
    exit 1
fi

# Check 9: Notion database ID format
echo -e "\n${BLUE}[9/10]${NC} Validating Notion database ID format..."
NOTION_DB=$(grep "^NOTION_DATABASE_ID=" .env | cut -d'=' -f2)
if [[ $NOTION_DB =~ ^[a-f0-9\-]{36}$ ]]; then
    echo -e "${GREEN}✓ Notion DB ID format valid${NC}"
else
    echo -e "${YELLOW}⚠ Notion DB ID format might be invalid: $NOTION_DB${NC}"
    echo "   Expected: UUID format (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)"
fi

# Check 10: GitHub token format
echo -e "\n${BLUE}[10/10]${NC} Validating GitHub token format..."
GITHUB_TOKEN=$(grep "^GITHUB_TOKEN=" .env | cut -d'=' -f2)
if [[ $GITHUB_TOKEN =~ ^(ghp_|github_pat_)[a-zA-Z0-9_]{30,} ]]; then
    echo -e "${GREEN}✓ GitHub token format valid${NC}"
else
    echo -e "${YELLOW}⚠ GitHub token format might be invalid${NC}"
    echo "   Expected: ghp_xxxxxxxx... or github_pat_xxxxxxxx..."
fi

# Final status
echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ All checks passed!${NC}\n"

echo "Next steps:"
echo "  1. cd servers && npm install    # Install dependencies"
echo "  2. docker compose up -d          # Start containers"
echo "  3. make health                   # Check services"
echo "  4. Open http://localhost:5678   # n8n dashboard"
echo ""
echo -e "${BLUE}Documentation:${NC}"
echo "  - Setup Guide: QUICKSTART.md"
echo "  - Docker Docs: DOCKER-SETUP.md"
echo "  - Architecture: ARCHITECTURE.md"
