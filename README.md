# CO3404 Distributed Systems Assignment

This repository is initialized for the CO3404 assignment using a checklist-first workflow.

Complete handover and run instructions are in:
- `docs/COMPLETE_SETUP_AND_RUN_GUIDE.md`

## Start here

1. Read [docs/checklists/00_MASTER_PLAN.md](docs/checklists/00_MASTER_PLAN.md)
2. Follow [docs/checklists/03_START_NOW_EXECUTION_CHECKLIST.md](docs/checklists/03_START_NOW_EXECUTION_CHECKLIST.md)
3. Track decisions in [.github/COPILOT_MEMORY.md](.github/COPILOT_MEMORY.md)
4. Validate final artefacts with [docs/checklists/01_SUBMISSION_ARTEFACTS_CHECKLIST.md](docs/checklists/01_SUBMISSION_ARTEFACTS_CHECKLIST.md)

## Current scaffold

- `services/joke` — joke API + UI
- `services/submit` — submit API + UI
- `services/etl` — queue consumer and DB loader
- `services/moderate` — moderator API + UI
- `gateway/kong` — API gateway config
- `infra/terraform` — infrastructure as code

## Immediate next build step

Implement **Option 1 baseline** (`joke` + `submit` + DB) locally first, then incrementally upgrade.

## Run Phase 1 baseline

1. Start stack:
	- `docker compose up --build`
2. Open applications:
	- Joke UI: `http://localhost:3000`
	- Submit UI: `http://localhost:3001`
	- Submit Swagger docs: `http://localhost:3001/docs`
3. Stop stack:
	- `docker compose down`

## Run locally with npm (no Docker)

Use this mode now, then switch to Docker later.

1. Install dependencies
	- `cd services/joke && npm install`
	- `cd ../submit && npm install`
	- `cd ../etl && npm install`
2. Start Joke service
	- `cd services/joke && PORT=3000 DB_HOST=localhost DB_PORT=3306 DB_USER=jokes_user DB_PASSWORD=jokes_password DB_NAME=jokes_db npm start`
3. Start Submit service (queue mode)
	- `cd services/submit && PORT=3001 SUBMIT_MODE=queue JOKE_SERVICE_URL=http://localhost:3000 AMQP_URL=amqp://localhost:5672 SUBMIT_QUEUE=submit_queue TYPES_CACHE_FILE=./data/types-cache.json npm start`
4. Start ETL service
	- `cd services/etl && PORT=3002 DB_HOST=localhost DB_PORT=3306 DB_USER=jokes_user DB_PASSWORD=jokes_password DB_NAME=jokes_db AMQP_URL=amqp://localhost:5672 SUBMIT_QUEUE=submit_queue npm start`

If RabbitMQ is not running yet, start Submit in direct mode for temporary local work:
- `SUBMIT_MODE=direct`

## Fast no-Docker commands (recommended)

1. Start local MySQL (user-space, no sudo):
	- `./scripts/start-local-mysql.sh`
2. Run Joke service (direct DB mode):
	- `./scripts/run-joke-direct.sh`
3. Run Submit service (direct DB mode):
	- `./scripts/run-submit-direct.sh`
4. Run Submit service (queue + event cache mode):
	- `./scripts/run-submit-queue-events.sh`
5. Run ETL service (consume moderated queue + publish type_update events):
	- `./scripts/run-etl-moderated.sh`
6. Run Moderate service:
	- `./scripts/run-moderate.sh`
7. Stop local MySQL when done:
	- `./scripts/stop-local-mysql.sh`

### RabbitMQ note (no Docker mode)

RabbitMQ native binaries are not currently installed on this machine. Queue/ETL mode requires either:
- native RabbitMQ installation (requires sudo/package manager), or
- containerized RabbitMQ (Docker/Podman) when you are ready.

## Full local queue test mode (current host)

If RabbitMQ container cannot start due host runtime restrictions, run full end-to-end queue flow with local broker mode:

1. `./scripts/start-local-mysql.sh`
2. `./scripts/run-joke-direct.sh`
3. `./scripts/run-submit-queue-events.sh`
4. `./scripts/run-etl-moderated.sh`
5. `./scripts/run-moderate.sh`

Then test:
- `POST /submit` (new type)
- `GET /moderate`
- `POST /moderated` (approve)
- `GET /joke/<newType>?count=2`
- `GET /types` on submit and moderate
