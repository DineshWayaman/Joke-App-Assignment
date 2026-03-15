#!/usr/bin/env bash
set -euo pipefail

ARCHIVE_PATH="${1:-}"
REMOTE_HOST="${DEPLOY_HOST:-}"
REMOTE_USER="${DEPLOY_USER:-azureuser}"
REMOTE_DIR="${DEPLOY_DIR:-/opt/co3404/moderate}"

if [[ -z "$ARCHIVE_PATH" || -z "$REMOTE_HOST" ]]; then
  echo "Usage: DEPLOY_HOST=<host> DEPLOY_USER=<user> $0 <archive-path>" >&2
  exit 1
fi

ssh "$REMOTE_USER@$REMOTE_HOST" "mkdir -p '$REMOTE_DIR'"
scp "$ARCHIVE_PATH" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR/moderate-service.tgz"
ssh "$REMOTE_USER@$REMOTE_HOST" "set -e
  cd '$REMOTE_DIR'
  tar -xzf moderate-service.tgz
  cd services/moderate
  npm install --omit=dev
  pkill -f 'services/moderate/src/server.js' || true
  nohup npm start > moderate.out 2>&1 &
"

echo "Moderate service deployed to $REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR"
