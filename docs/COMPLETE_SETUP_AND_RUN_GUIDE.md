# CO3404 Complete Setup, Run, Test, and Delivery Guide

This document is a full handover of what is implemented, what is working now, and exactly what to do next to reach a complete assignment submission.

---

## 1) Current implementation status

### Phase 1 (Option 1 baseline)
Implemented:
- Joke service UI + API
- Submit service UI + API
- MySQL schema and seed
- Swagger docs for submit

Working now:
- Local direct mode with MySQL on 127.0.0.1:3307

### Phase 2 (queue + ETL)
Implemented:
- Submit queue producer mode
- ETL consumer mode
- Type cache behavior in submit

Working now:
- Full local queue flow is available using BROKER_MODE=local fallback (filesystem-backed local broker)

### Phase 3 (gateway)
Implemented:
- Kong declarative config
- Single-origin namespaced route definitions
- Rate-limiting plugin on joke route
- Terraform starter for Kong VM

Pending runtime proof:
- Live HTTPS verification through a running Kong instance on your machine/VM

### Phase 4 (first-class path)
Implemented:
- Moderate service UI + API
- Submit -> Moderate -> ETL moderation flow
- type_update event handling and cache sync
- Joke DB mode switch MYSQL/MONGO
- OIDC integration at app layer (moderate service)
- Moderate deployment automation workflow and scripts

Pending runtime proof:
- Real OIDC provider login test with live issuer/client credentials
- Full Kong TLS runtime proof (HTTPS endpoint demo)

---

## 2) Key files and folders you should know

- Main runbook: README.md
- Master plan: docs/checklists/00_MASTER_PLAN.md
- Submission checklist: docs/checklists/01_SUBMISSION_ARTEFACTS_CHECKLIST.md
- Requirements mapping: docs/checklists/02_REQUIREMENTS_BY_OPTION.md
- Execution tracker: docs/checklists/03_START_NOW_EXECUTION_CHECKLIST.md
- TLS and deployment notes: docs/checklists/04_TLS_AND_DEPLOYMENT_NOTES.md
- Session history: .github/COPILOT_MEMORY.md

Core services:
- Joke: services/joke
- Submit: services/submit
- ETL: services/etl
- Moderate: services/moderate

Gateway and infra:
- Kong config: gateway/kong
- Terraform: infra/terraform

Local automation scripts:
- scripts/start-local-mysql.sh
- scripts/stop-local-mysql.sh
- scripts/run-joke-direct.sh
- scripts/run-submit-direct.sh
- scripts/run-submit-queue-events.sh
- scripts/run-etl-moderated.sh
- scripts/run-moderate.sh
- scripts/generate-local-tls-cert.sh
- scripts/generate-kong-tls-config.sh

Local broker fallback:
- shared/localBroker.js

---

## 3) Prerequisites

Required now:
- Node.js 20+
- npm
- MariaDB/MySQL client binaries (mysql, mariadbd, mariadb-install-db)

Optional:
- Podman or Docker (for RabbitMQ/Kong runtime)
- Terraform (for infra testing)

---

## 4) Run mode A: Local direct mode (fastest stable mode)

Use this when you want quick, stable local testing without queue dependencies.

### Start
1. ./scripts/start-local-mysql.sh
2. ./scripts/run-joke-direct.sh
3. ./scripts/run-submit-direct.sh

### Open in browser
- Joke UI: http://localhost:3000
- Submit UI: http://localhost:3001
- Submit Swagger: http://localhost:3001/docs

### Verify
- GET http://localhost:3000/health
- GET http://localhost:3001/health
- Submit a joke in UI and verify joke appears in joke app.

---

## 5) Run mode B: Full local queue/event mode (without RabbitMQ)

This uses BROKER_MODE=local and is currently the most reliable full local end-to-end mode on your machine.

### Why this mode exists
RabbitMQ containers fail on this host at runtime with loader/memory-protection errors.
To keep progress unblocked, local broker mode was added and fully tested.

### Start (five terminals)
1. ./scripts/start-local-mysql.sh
2. ./scripts/run-joke-direct.sh
3. ./scripts/run-submit-queue-events.sh
4. ./scripts/run-etl-moderated.sh
5. ./scripts/run-moderate.sh

### Full end-to-end test sequence
1. Submit a new joke with a new type (example: space) via submit UI or POST /submit
2. Open moderate UI and fetch pending moderation item
3. Approve from moderate UI or POST /moderated
4. Query joke API by new type: /joke/space?count=2
5. Verify submit and moderate /types include new type from event sync

### Verified outputs already achieved
- submit queued joke
- moderate fetched and approved joke
- etl wrote moderated joke to DB
- joke API returned stored joke
- type_update sync reached submit + moderate caches
- broker queue files drained after processing

---

## 6) Run mode C: RabbitMQ native/container mode

### Current machine constraint
RabbitMQ images were pulled successfully, but container startup failed with:
- cannot apply additional memory protection after relocation
- RELRO protection failed (alpine variant)

### What this means
- Code is ready for AMQP mode
- Your host currently blocks RabbitMQ container runtime
- Continue with mode B for local full functional validation

### If you later fix host runtime and RabbitMQ starts
Use the same scripts, but set BROKER_MODE=amqp in relevant runners/services.

---

## 7) OIDC setup (real login mode)

OIDC is implemented in moderate service and supports role-based authorization.

### Local dev default
- OIDC_ENABLED=false
- Shows: OIDC disabled for local development

### Real OIDC mode (example with Auth0)
1. Create Auth0 tenant
2. Create Regular Web Application
3. Configure app URLs:
   - Allowed Callback URLs: http://localhost:3003/callback
   - Allowed Logout URLs: http://localhost:3003
   - Allowed Web Origins: http://localhost:3003
4. Create role: moderator
5. Assign role to test user
6. Provide environment variables when starting moderate:

Example launch:

OIDC_ENABLED=true \
OIDC_BASE_URL=http://localhost:3003 \
OIDC_ISSUER_BASE_URL=https://YOUR_DOMAIN.us.auth0.com \
OIDC_CLIENT_ID=YOUR_CLIENT_ID \
OIDC_CLIENT_SECRET=YOUR_CLIENT_SECRET \
SESSION_SECRET=YOUR_RANDOM_SECRET \
OIDC_ROLE_CLAIM=roles \
OIDC_MODERATOR_ROLE=moderator \
./scripts/run-moderate.sh

### Verify OIDC mode
- GET /health should show oidcEnabled true
- GET /auth/status should show enabled true
- Browser access should redirect to provider login where needed

---

## 8) TLS/Kong setup

Implemented assets:
- gateway/kong/kong.yml
- gateway/kong/kong.tls.template.yml
- scripts/generate-local-tls-cert.sh
- scripts/generate-kong-tls-config.sh

### Generate local TLS files
1. ./scripts/generate-local-tls-cert.sh
2. ./scripts/generate-kong-tls-config.sh

Generated:
- gateway/kong/certs/localhost.crt
- gateway/kong/certs/localhost.key
- gateway/kong/certs/kong.tls.yml

### Required runtime proof still pending
Start a Kong runtime using generated TLS config and demonstrate HTTPS route access.

---

## 9) Moderate deployment automation

Implemented:
- .github/workflows/deploy-moderate.yml
- scripts/deploy/package-moderate.sh
- scripts/deploy/deploy-moderate-remote.sh

### GitHub secrets needed
- DEPLOY_HOST
- DEPLOY_USER
- DEPLOY_SSH_KEY
- optional DEPLOY_DIR

### What pipeline does
- Package moderate service
- Copy to VM
- Extract and install dependencies
- Restart moderate process

---

## 10) Docker path (when you are ready)

### Planned compose stack includes
- mysql
- joke
- submit
- rabbitmq
- etl
- moderate

### Command
- docker compose up --build

### Current note
Your machine currently had issues with docker command availability in earlier runs; use local modes for progress and switch to Docker once environment is stable.

---

## 11) Troubleshooting quick fixes

### Port already in use (EADDRINUSE)
- Kill process on port:
  - fuser -k 3003/tcp
  - or lsof -tiTCP:3003 -sTCP:LISTEN | xargs kill

### Process exits with code 137
- Usually process killed externally/OOM/session kill
- Restart service in a clean terminal
- Ensure no duplicate process already bound to same port

### Cannot find module ../../../shared/localBroker
- Use latest code where import paths were fixed
- Pull latest file versions:
  - services/submit/src/lib/typeUpdateConsumer.js
  - services/moderate/src/lib/queue.js

### OIDC still shows disabled
- You are running defaults from script
- Start with OIDC_ENABLED=true and provider vars in same command line

### Moderate auth bar not visible
- Hard refresh browser (Ctrl+Shift+R)
- Static cache headers are already set to no-store in server

---

## 12) What to do next (priority order)

1. Record final local full-flow evidence using Run mode B
2. Configure real OIDC credentials and capture login proof
3. Run Kong with TLS config and capture HTTPS proof
4. Optionally retry real RabbitMQ mode after host runtime fix
5. Finalize report/video using checklists
6. Export DBs and prepare final zip

---

## 13) Submission readiness checklist

Before submission, confirm all:
- Report (front sheet + self-assessment + critical evaluation)
- Video length valid and covers FR/NFR proofs
- Source zip includes required files and excludes node_modules/.terraform
- Database exports included
- All three artefacts uploaded together
