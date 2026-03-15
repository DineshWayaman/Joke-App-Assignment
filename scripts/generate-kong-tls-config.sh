#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
TEMPLATE="$ROOT_DIR/gateway/kong/kong.tls.template.yml"
CERT_FILE="$ROOT_DIR/gateway/kong/certs/localhost.crt"
KEY_FILE="$ROOT_DIR/gateway/kong/certs/localhost.key"
OUT_FILE="$ROOT_DIR/gateway/kong/certs/kong.tls.yml"

if [[ ! -f "$CERT_FILE" || ! -f "$KEY_FILE" ]]; then
  echo "Missing TLS certificate files. Run ./scripts/generate-local-tls-cert.sh first." >&2
  exit 1
fi

python3 - <<'PY' "$TEMPLATE" "$CERT_FILE" "$KEY_FILE" "$OUT_FILE"
from pathlib import Path
import sys

template = Path(sys.argv[1]).read_text()
cert = Path(sys.argv[2]).read_text().rstrip('\n')
key = Path(sys.argv[3]).read_text().rstrip('\n')
out = Path(sys.argv[4])

def indent_block(text):
    return '\n'.join('      ' + line if line else '' for line in text.splitlines())

rendered = template.replace('__TLS_CERT__', indent_block(cert)).replace('__TLS_KEY__', indent_block(key))
out.write_text(rendered)
print(f'Generated {out}')
PY
