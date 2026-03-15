#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
OUT_DIR="$ROOT_DIR/.artifacts"
ARCHIVE="$OUT_DIR/moderate-service.tgz"

mkdir -p "$OUT_DIR"

tar \
  --exclude='node_modules' \
  --exclude='.env' \
  -czf "$ARCHIVE" \
  -C "$ROOT_DIR" \
  services/moderate

echo "$ARCHIVE"
