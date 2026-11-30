#!/usr/bin/env bash
# Lanzador autónomo para Linux / macOS
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js no está instalado. Descárguelo desde https://nodejs.org (versión LTS)."
  exit 1
fi

[ -f backend/.env ] || cp backend/.env.example backend/.env

if [ ! -d backend/node_modules ]; then
  echo "[1/3] Instalando dependencias del backend..."
  (cd backend && npm install --omit=dev) || exit 1
fi

if [ ! -f frontend/dist/index.html ]; then
  echo "[2/3] Instalando y compilando el frontend (solo la primera vez)..."
  (cd frontend && npm install && npm run build) || exit 1
fi

echo "[3/3] Iniciando el sistema... se abrirá el navegador automáticamente."
export OPEN_BROWSER=1
export PORT="${PORT:-3000}"
cd backend && node src/server.js
