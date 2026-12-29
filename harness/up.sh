#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Auto-detecta o binário do Compose (plugin `docker compose` ou standalone `docker-compose`).
if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
else
  COMPOSE=(docker-compose)
fi

"${COMPOSE[@]}" up -d --build

echo "Catraca subindo. Produto:  http://localhost:3000"
echo "API de parceiros:          http://localhost:3000/api/partner"
