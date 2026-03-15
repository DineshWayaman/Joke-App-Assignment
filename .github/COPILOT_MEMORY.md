# Copilot Memory Log

## Session Log

### 2026-03-15 — Session 01

**Context**
- Assignment brief reviewed and converted to text (`assessment_brief.txt`).
- Requirements extracted for options 1 to 4 and submission artefacts.

**Decisions made**
- Create a checklist-driven workflow before coding.
- Default roadmap set to Option 4 (first class), while preserving incremental path from Option 1 upward.
- Maintain all progress in this log for continuity.

**Files created this session**
- `assessment_brief.txt`
- `docs/checklists/00_MASTER_PLAN.md`
- `docs/checklists/01_SUBMISSION_ARTEFACTS_CHECKLIST.md`
- `docs/checklists/02_REQUIREMENTS_BY_OPTION.md`
- `docs/checklists/03_START_NOW_EXECUTION_CHECKLIST.md`
- `.github/INTRODUCTION.md`
- `.github/COPILOT_MEMORY.md`

**Current status**
- Planning and requirement decomposition complete.
- Ready to begin implementation Phase 0 (repo/service scaffolding).

**Next actions**
- Create baseline folder structure for services and infrastructure.
- Initialize minimal Node/Express starters for `joke` and `submit`.
- Add a first local `docker-compose.yml` for Option 1 baseline.

**Blockers**
- No architecture diagram file (PowerPoint) present in workspace yet.
- No starter code present yet.

### 2026-03-15 — Session 02

**Context**
- Started implementation setup after planning files were completed.

**Decisions made**
- Keep implementation incremental: complete Option 1 baseline first, then extend upward.
- Create minimal scaffolding only, avoiding premature feature code.

**Files/folders added this session**
- `services/joke`, `services/submit`, `services/etl`, `services/moderate`
- `gateway/kong`, `infra/terraform`
- `README.md`, `docker-compose.yml`, `.env.example`
- Service and infra placeholder READMEs

**Current status**
- Repository scaffold ready.
- Checklists and memory log now aligned with actual progress.

**Next actions**
- Initialize Node + Express boilerplates for `joke` and `submit`.
- Implement Option 1 endpoints and UI basics.
- Add DB container integration and first schema/data seed.

**Blockers**
- Architecture diagram file still not present in workspace.

### 2026-03-15 — Session 03

**Context**
- Began Phase 1 coding (Option 1 baseline).

**Implemented**
- Built `joke` service (UI + `GET /types` + `GET /joke/:type?count`).
- Built `submit` service (UI + `POST /submit` + `GET /types` + Swagger on `GET /docs`).
- Added MySQL schema + seed (`db/init/001_schema_and_seed.sql`).
- Added Dockerfiles and wired root `docker-compose.yml` (mysql + joke + submit).
- Updated root README with run instructions.

**Validation**
- JavaScript syntax checks passed for all backend files using `node --check`.
- Full runtime validation via Docker is pending in this machine because Docker CLI is not installed.

**Next actions**
- Run `docker compose up --build` on a machine with Docker/Podman.
- Execute resilience demo and mark final Option 1 runtime checklist items.
- Start Phase 2 (RabbitMQ + ETL) after Option 1 runtime proof is captured.

**Blockers**
- `docker: command not found` in current environment.

### 2026-03-15 — Session 04

**Context**
- User requested continuing without Docker for now, using local npm execution.

**Implemented**
- Added local-run guidance to README for `joke`, `submit`, and `etl` services.
- Upgraded submit service for Option 2 behavior:
	- queue producer mode (`SUBMIT_MODE=queue`)
	- direct mode fallback (`SUBMIT_MODE=direct`)
	- `/types` now fetches from joke service and caches types to file
	- cache fallback when joke service is down
- Added ETL service to consume RabbitMQ messages and write to DB.
- Extended compose stack to include RabbitMQ + ETL + persistent volumes.
- Added Phase 3 starter files: Kong config and Terraform Kong VM template.

**Validation**
- Syntax checks passed on updated/new Phase 2 service files using `node --check`.
- Full queue runtime flow still requires local RabbitMQ + MySQL processes to be running.

**Next actions**
- Run services locally with npm and verify queue-to-DB flow end-to-end.
- Mark `Validate queue + ETL + DB write flow` once runtime test is captured.
- Move to Option 3 runtime tasks (single origin + TLS proof) after queue validation.

**Blockers**
- Docker unavailable on this machine, so container-based validation is pending.

### 2026-03-15 — Session 05

**Context**
- User asked to run services one-by-one locally.

**Executed sequentially**
- Installed dependencies for `joke`, `submit`, `etl` via `npm install`.
- Started services one-by-one with local env values:
	- Joke on `:3000`
	- Submit on `:3001`
	- ETL on `:3002`
- Health checks:
	- `/health` OK for all three services.

**Functional check results**
- `GET /types` on Joke returned `500` (expected without MySQL running).
- `GET /types` on Submit returned `{ "types": [], "source": "cache" }` (fallback works).
- `POST /submit` returned `500` in queue mode (expected without RabbitMQ running).
- ETL process started web server but consumer init failed (expected without RabbitMQ).

**Cleanup**
- Stopped all background service terminals after validation.

**Next actions**
- Start local MySQL and RabbitMQ, then rerun the same checks for full Option 2 flow validation.

### 2026-03-15 — Session 06

**Context**
- User requested no Docker and a simple local run, including DB/user creation.

**Implemented and verified**
- Created a local user-space MariaDB instance (no sudo, no Docker) on `127.0.0.1:3307`.
- Created database `jokes_db` and user `jokes_user` with password `jokes_password`.
- Imported schema and seed data from `db/init/001_schema_and_seed.sql`.
- Started `joke` + `submit` in direct mode and validated end-to-end:
	- health endpoints OK
	- `/types` returns seeded types
	- `POST /submit` inserts a new joke
	- `GET /joke/programming?count=2` returns expected data

**Automation added**
- `scripts/start-local-mysql.sh`
- `scripts/stop-local-mysql.sh`
- `scripts/run-joke-direct.sh`
- `scripts/run-submit-direct.sh`

**RabbitMQ status**
- Native RabbitMQ/Erlang binaries are not installed on this machine.
- Queue mode (Option 2 runtime) needs native installation with sudo later, or containerized RabbitMQ when allowed.

### 2026-03-15 — Session 07

**Context**
- Continued implementation for Phase 3/4 features.

**Implemented**
- Joke service now supports DB mode switching via `DB_MODE`:
	- `MYSQL` repository
	- `MONGO` repository
- Submit service now supports type sync strategies:
	- `TYPES_SYNC_MODE=http` (Phase 2 cache fallback pattern)
	- `TYPES_SYNC_MODE=events` (Phase 4 event-carried cache updates)
- ETL now supports moderated queue input and event publication:
	- consumes `ETL_SOURCE_QUEUE` (e.g., `moderated_queue`)
	- publishes `type_update` events to submit/moderate update queues
- Implemented full Moderate microservice:
	- endpoints `GET /moderate`, `POST /moderated`, `GET /types`
	- UI with polling and approve/reject actions
	- queue workflow submit -> moderate -> moderated queue
	- type cache sync via `mod_type_update` queue consumer
- Updated Kong config for namespaced single-origin routing and retained joke rate-limiting plugin.
- Added helper scripts for queue/events mode local runs.

**Validation**
- Syntax checks passed on all newly changed Phase 3/4 JS files.
- Existing direct-mode health endpoints still respond.

**Remaining for completion**
- TLS certificate creation and HTTPS validation through gateway.
- OIDC authentication/authorization integration for moderator role.
- Continuous deployment automation specifically for Moderate service rollout.

### 2026-03-15 — Session 08

**Context**
- Implemented OIDC next, at the moderator application layer.

**Implemented**
- Added configurable OIDC using `express-openid-connect` in `moderate` service.
- Added auth/role enforcement:
	- authenticated access required for `GET /moderate` and `GET /types`
	- moderator role required for `POST /moderated`
- Added `GET /auth/status` for front-end auth awareness.
- Updated Moderate UI to display auth state and login/logout actions.
- Kept `OIDC_ENABLED=false` local-bypass mode for current development.

**Validation**
- `npm install` completed successfully for updated Moderate dependencies.
- Syntax checks passed for `moderate` server and front-end files.
- Runtime smoke test passed:
	- `GET /health` returned healthy with `oidcEnabled=false`
	- `GET /auth/status` returned local authenticated moderator profile

**Remaining for completion**
- TLS certificate creation and HTTPS validation through gateway.
- Continuous deployment automation specifically for Moderate service rollout.
- Live OIDC provider configuration test once issuer/client credentials are available.

### 2026-03-15 — Session 09

**Context**
- Continued with TLS and Moderate deployment automation.

**Implemented**
- Added Kong TLS template config:
	- `gateway/kong/kong.tls.template.yml`
- Added local TLS certificate generation workflow:
	- `scripts/generate-local-tls-cert.sh`
	- `scripts/generate-kong-tls-config.sh`
	- `gateway/kong/certs/README.md`
- Added Moderate deployment automation:
	- `.github/workflows/deploy-moderate.yml`
	- `scripts/deploy/package-moderate.sh`
	- `scripts/deploy/deploy-moderate-remote.sh`
	- `scripts/deploy/README.md`
- Added reference notes:
	- `docs/checklists/04_TLS_AND_DEPLOYMENT_NOTES.md`

**Validation**
- Generated local self-signed certificate successfully with OpenSSL.
- Generated `gateway/kong/certs/kong.tls.yml` successfully.
- Shell syntax checks passed for TLS and deployment scripts.

**Current status**
- TLS artifact generation is complete.
- Moderate deployment pipeline implementation is complete.
- Remaining TLS item is runtime HTTPS verification through a Kong instance.

**Remaining for completion**
- Start/run Kong with TLS config and verify HTTPS route behavior.
- Live OIDC provider configuration test once issuer/client credentials are available.

### 2026-03-15 — Session 10

**Context**
- User requested RabbitMQ enablement and full local complete test.

**RabbitMQ host status**
- RabbitMQ images were pulled locally via Podman.
- Container startup failed on this host with runtime loader protection errors:
	- `cannot apply additional memory protection after relocation`
	- alpine variant also failed (`RELRO protection failed`)

**Implemented fallback for full local testing**
- Added `BROKER_MODE=local` queue/event transport using filesystem-backed broker:
	- `shared/localBroker.js`
- Updated submit, moderate, etl services to support local broker mode.
- Updated run scripts for queue/event full-flow mode in local environment.

**Full local end-to-end validation (PASSED)**
- Services healthy:
	- joke `:3000`
	- submit queue+events `:3001`
	- etl moderated-source `:3002`
	- moderate queue-enabled `:3003`
- Flow proved:
	1. `POST /submit` enqueues new joke type `space`
	2. `GET /moderate` returns pending joke from queue
	3. `POST /moderated` approves and queues moderated joke
	4. ETL consumes moderated queue and writes to DB
	5. `GET /joke/space?count=2` returns persisted joke
	6. type_update events sync caches:
		 - submit `GET /types` -> `space`
		 - moderate `GET /types` -> `space`
- Queue files drained cleanly in `.local/broker/*.json` after processing.
