.PHONY: help setup start stop logs restart clean install test

help:
	@echo "Award Tracking System — Make Commands"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make install      Install dependencies"
	@echo "  make setup        Setup environment (.env)"
	@echo ""
	@echo "Docker Operations:"
	@echo "  make start        Start all containers"
	@echo "  make stop         Stop all containers"
	@echo "  make restart      Restart all containers"
	@echo "  make logs         View all logs"
	@echo "  make clean        Remove containers & volumes"
	@echo ""
	@echo "Development:"
	@echo "  make dev          Start in dev mode with logs"
	@echo "  make mcp-logs     Show MCP server logs"
	@echo "  make n8n-logs     Show n8n logs"
	@echo ""
	@echo "Utilities:"
	@echo "  make health       Check service health"
	@echo "  make shell-mcp    Shell into MCP container"
	@echo "  make shell-n8n    Shell into n8n container"
	@echo "  make dashboard-logs View dashboard logs"

install:
	cd servers && npm install && cd ..
	@echo "✅ Dependencies installed"

setup:
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "✅ Created .env — please edit with your credentials"; \
	else \
		echo "⚠️  .env already exists"; \
	fi

start:
	docker compose up -d
	@echo "✅ Services started"
	@make health

stop:
	docker compose stop
	@echo "✅ Services stopped"

restart:
	docker compose restart
	@echo "✅ Services restarted"
	@sleep 3
	@make health

logs:
	docker compose logs -f

dev:
	docker compose up

clean:
	docker compose down -v
	@echo "✅ Containers & volumes removed"

health:
	@echo "Checking service health..."
	@curl -s http://localhost:5678/healthz >/dev/null && echo "✅ n8n is running" || echo "❌ n8n is down"
	@curl -s -X POST http://localhost:3001 \
		-H "Content-Type: application/json" \
		-d '{"jsonrpc":"2.0","method":"health","params":{},"id":1}' >/dev/null && \
		echo "✅ MCP server is running" || echo "❌ MCP server is down"

mcp-logs:
	docker compose logs -f mcp-server

n8n-logs:
	docker compose logs -f n8n

dashboard-logs:
	docker compose logs -f dashboard

shell-mcp:
	docker compose exec mcp-server sh

shell-n8n:
	docker compose exec n8n bash

test:
	@echo "Testing MCP server..."
	@curl -X POST http://localhost:3001 \
		-H "Content-Type: application/json" \
		-d '{"jsonrpc":"2.0","method":"health","params":{},"id":1}' \
		-s | jq .

.DEFAULT_GOAL := help
