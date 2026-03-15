#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CERT_DIR="$ROOT_DIR/gateway/kong/certs"
CRT_FILE="$CERT_DIR/localhost.crt"
KEY_FILE="$CERT_DIR/localhost.key"
CONF_FILE="$CERT_DIR/localhost-openssl.cnf"

mkdir -p "$CERT_DIR"

cat > "$CONF_FILE" <<'EOF'
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
x509_extensions = v3_req

[dn]
C = GB
ST = Lancashire
L = Preston
O = CO3404
OU = DistributedSystems
CN = localhost

[v3_req]
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
IP.1 = 127.0.0.1
EOF

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout "$KEY_FILE" \
  -out "$CRT_FILE" \
  -config "$CONF_FILE"

echo "Generated TLS certificate: $CRT_FILE"
echo "Generated TLS private key: $KEY_FILE"
