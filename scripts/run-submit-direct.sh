#!/usr/bin/env bash
set -euo pipefail

cd "$(cd "$(dirname "$0")/.." && pwd)/services/submit"
PORT=3001 \
SUBMIT_MODE=direct \
DB_HOST=127.0.0.1 \
DB_PORT=3307 \
DB_USER=jokes_user \
DB_PASSWORD=jokes_password \
DB_NAME=jokes_db \
npm start
