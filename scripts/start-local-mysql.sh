#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="$ROOT_DIR/.local/mysql-data"
RUN_DIR="$ROOT_DIR/.local/mysql-run"
SOCKET="$RUN_DIR/mysql.sock"
PID_FILE="$RUN_DIR/mysql.pid"
LOG_FILE="$RUN_DIR/mariadb.log"

mkdir -p "$DATA_DIR" "$RUN_DIR"

if [[ ! -d "$DATA_DIR/mysql" ]]; then
  mariadb-install-db --datadir="$DATA_DIR" --auth-root-authentication-method=normal
fi

if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "Local MySQL already running on 127.0.0.1:3307"
  exit 0
fi

mariadbd \
  --datadir="$DATA_DIR" \
  --socket="$SOCKET" \
  --pid-file="$PID_FILE" \
  --port=3307 \
  --bind-address=127.0.0.1 \
  --log-error="$LOG_FILE" &

sleep 2

mysql -h 127.0.0.1 -P 3307 -u root <<'SQL'
CREATE DATABASE IF NOT EXISTS jokes_db;
CREATE USER IF NOT EXISTS 'jokes_user'@'localhost' IDENTIFIED BY 'jokes_password';
CREATE USER IF NOT EXISTS 'jokes_user'@'127.0.0.1' IDENTIFIED BY 'jokes_password';
GRANT ALL PRIVILEGES ON jokes_db.* TO 'jokes_user'@'localhost';
GRANT ALL PRIVILEGES ON jokes_db.* TO 'jokes_user'@'127.0.0.1';
FLUSH PRIVILEGES;
SQL

mysql -h 127.0.0.1 -P 3307 -u jokes_user -pjokes_password jokes_db < "$ROOT_DIR/db/init/001_schema_and_seed.sql"

echo "Local MySQL ready on 127.0.0.1:3307"
