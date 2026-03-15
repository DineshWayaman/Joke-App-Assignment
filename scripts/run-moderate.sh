#!/usr/bin/env bash
set -euo pipefail

cd "$(cd "$(dirname "$0")/.." && pwd)/services/moderate"
PORT="${PORT:-3003}" \
OIDC_ENABLED="${OIDC_ENABLED:-false}" \
OIDC_BASE_URL="${OIDC_BASE_URL:-http://localhost:${PORT:-3003}}" \
OIDC_ISSUER_BASE_URL="${OIDC_ISSUER_BASE_URL:-}" \
OIDC_CLIENT_ID="${OIDC_CLIENT_ID:-}" \
OIDC_CLIENT_SECRET="${OIDC_CLIENT_SECRET:-}" \
OIDC_AUDIENCE="${OIDC_AUDIENCE:-}" \
OIDC_SCOPE="${OIDC_SCOPE:-openid profile email}" \
OIDC_MODERATOR_ROLE="${OIDC_MODERATOR_ROLE:-moderator}" \
OIDC_ROLE_CLAIM="${OIDC_ROLE_CLAIM:-roles}" \
SESSION_SECRET="${SESSION_SECRET:-change-this-secret}" \
ENABLE_QUEUE_CONSUMERS="${ENABLE_QUEUE_CONSUMERS:-true}" \
BROKER_MODE="${BROKER_MODE:-local}" \
AMQP_URL="${AMQP_URL:-amqp://localhost:5672}" \
SUBMIT_QUEUE="${SUBMIT_QUEUE:-submit_queue}" \
MODERATED_QUEUE="${MODERATED_QUEUE:-moderated_queue}" \
MODERATE_TYPE_UPDATE_QUEUE="${MODERATE_TYPE_UPDATE_QUEUE:-mod_type_update}" \
TYPES_CACHE_FILE="${TYPES_CACHE_FILE:-./data/types-cache.json}" \
npm start
