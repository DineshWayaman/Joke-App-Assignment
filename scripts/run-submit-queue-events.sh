#!/usr/bin/env bash
set -euo pipefail

cd "$(cd "$(dirname "$0")/.." && pwd)/services/submit"
PORT=3001 \
SUBMIT_MODE=queue \
TYPES_SYNC_MODE=events \
BROKER_MODE=local \
AMQP_URL=amqp://localhost:5672 \
SUBMIT_QUEUE=submit_queue \
SUBMIT_TYPE_UPDATE_QUEUE=sub_type_update \
TYPES_CACHE_FILE=./data/types-cache.json \
npm start
