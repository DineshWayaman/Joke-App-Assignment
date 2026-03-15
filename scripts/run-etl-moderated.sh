#!/usr/bin/env bash
set -euo pipefail

cd "$(cd "$(dirname "$0")/.." && pwd)/services/etl"
PORT=3002 \
DB_HOST=127.0.0.1 \
DB_PORT=3307 \
DB_USER=jokes_user \
DB_PASSWORD=jokes_password \
DB_NAME=jokes_db \
BROKER_MODE=local \
AMQP_URL=amqp://localhost:5672 \
ETL_SOURCE_QUEUE=moderated_queue \
PUBLISH_TYPE_UPDATES=true \
SUBMIT_TYPE_UPDATE_QUEUE=sub_type_update \
MODERATE_TYPE_UPDATE_QUEUE=mod_type_update \
npm start
