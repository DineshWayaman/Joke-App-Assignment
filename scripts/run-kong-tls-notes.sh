#!/usr/bin/env bash
set -euo pipefail

echo "1. Generate cert: ./scripts/generate-local-tls-cert.sh"
echo "2. Generate Kong TLS config: ./scripts/generate-kong-tls-config.sh"
echo "3. Copy gateway/kong/certs/kong.tls.yml and gateway/kong/certs/* to the Kong VM"
echo "4. Start Kong with DB-less config mounted from the VM filesystem"
echo "5. Verify HTTPS with: curl -k https://localhost:8443/joke-api/health"
