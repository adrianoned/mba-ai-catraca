#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
else
  COMPOSE=(docker-compose)
fi

# Constrói a imagem e roda os gates (testes automatizados) num container descartável.
"${COMPOSE[@]}" build app
"${COMPOSE[@]}" run --rm app npm test
