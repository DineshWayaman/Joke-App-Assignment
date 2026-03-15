# Start Now — Execution Checklist (Option 4 path)

## Phase 0: Repository setup
- [x] Create service folders (`joke`, `submit`, `etl`, `moderate`, `gateway`, `infra`)
- [x] Add base `.env.example` files
- [x] Add root `docker-compose.yml` for local integration
- [x] Add README with run commands

## Phase 1: Option 1 baseline (must be solid first)
- [x] Build Joke service endpoints + UI flow
- [x] Build Submit service endpoints + UI flow
- [x] Connect DB and implement schema/collections
- [x] Implement dynamic joke types API path
- [x] Add Swagger docs for Submit
- [x] Containerize Joke + Submit + DB
- [ ] Demo resilience (Joke down / Submit down)

## Phase 2: Option 2 microservices + queue
- [x] Add RabbitMQ container + persistent queue
- [x] Change Submit from direct DB write to queue producer
- [x] Build ETL consumer service
- [x] Add type-cache file volume in Submit
- [x] Add fallback cache behavior when Joke is down
- [x] Validate queue + ETL + DB write flow

## Phase 3: Option 3 gateway
- [x] Create Kong config and routes
- [x] Route all access through single origin
- [x] Add rate limit plugin for joke endpoint
- [ ] Add TLS certificate and verify HTTPS works
- [x] Add Terraform for Kong VM build

## Phase 4: Option 4 first-class features
- [x] Build Moderate UI and endpoints (`GET /moderate`, `POST /moderated`, `GET /types`)
- [x] Introduce second queue and moderation workflow
- [x] Add `type_update` event publication in ETL
- [x] Add event subscribers (Submit + Moderate) for cache sync
- [x] Add DB switch mode (`MYSQL` vs `MONGO`) using env variable
- [x] Add OIDC authentication/authorization for moderator role
- [x] Automate deployment pipeline for Moderate service

## Phase 5: Evidence + submission
- [ ] Capture proof for each FR/NFR during implementation
- [ ] Draft 10–15 min video script from checklist evidence
- [ ] Write report (self-assessment + critique + alternatives + code discussion)
- [ ] Export databases and assemble final zip
- [ ] Final dry-run against submission checklist
