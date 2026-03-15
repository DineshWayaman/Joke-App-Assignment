# Requirements by Option (Checklist)

## Option 1 — Third Class (baseline)

### Joke app
- [ ] UI to request random joke by type
- [ ] Setup shown, punchline after 3 seconds on new line
- [ ] Button fetches another random joke
- [ ] Types loaded from DB via `GET /types` (dynamic list)
- [ ] Node + Express server
- [ ] Static assets served from node server
- [ ] `GET /joke/:type?count` implemented
- [ ] Supports `any` type
- [ ] Returns available jokes when `count` exceeds stock
- [ ] `GET /types` returns unique types
- [ ] Docker container deployment (for high 3rd)
- [ ] DB: MySQL or Mongo
- [ ] Persistent volume for DB (for containerized setup)
- [ ] Joke still works if Submit app is down

### Submit app
- [ ] UI for setup + punchline + type selection/new type entry
- [ ] Prevent submit if required fields missing
- [ ] Node + Express server
- [ ] Static assets served from node server
- [ ] `POST /submit`
- [ ] `GET /types`
- [ ] `GET /docs` with Swagger/OpenAPI docs
- [ ] Prevent duplicate types (MySQL)
- [ ] Submit still works if Joke app is down
- [ ] Demonstrate resilience + DB content in video

---

## Option 2 — Lower Second (2:2)

- [ ] All Option 1 requirements complete
- [ ] Deploy as microservices across Azure VMs (for high 2:2)
- [ ] Submit reads types from Joke service via HTTP
- [ ] Types cache file in Docker volume
- [ ] Fallback to cache if Joke service unavailable
- [ ] Submit writes new joke/type to RabbitMQ queue
- [ ] Queue is persistent
- [ ] ETL container consumes queue and writes to DB (mid/high 2:2)
- [ ] ETL acknowledges messages
- [ ] ETL prevents duplicate types (MySQL)

---

## Option 3 — Upper Second (2:1)

- [ ] All Option 2 requirements complete
- [ ] Kong API gateway on its own VM/container
- [ ] Single public origin for client access
- [ ] Gateway routes to microservices
- [ ] Rate limiting on joke API
- [ ] TLS/HTTPS on gateway (certificate deployed to VM)
- [ ] Kong VM created with Terraform (high 2:1)

---

## Option 4 — First Class

- [ ] All Option 3 requirements complete
- [ ] Add Moderate microservice with UI + queue workflow
- [ ] Moderate consumes submit queue, allows edit/approve/reject flow
- [ ] Moderate posts approved joke/type to moderated queue
- [ ] Joke ETL consumes moderated queue and writes DB
- [ ] Event-carried state transfer for `type_update` events
- [ ] Submit + Moderate update local type caches from events
- [ ] `GET /types` reads from cache (event-synced)
- [ ] RabbitMQ on its own VM
- [ ] Support both MySQL and Mongo in Joke service
- [ ] Select DB by environment variable (`MYSQL`/`MONGO`)
- [ ] Automated deployment pipeline for moderate service
- [ ] OIDC authentication + authorization for moderator access (very high/excellent)

## Option 4 grade boosters

- [ ] Low 1st: Moderate microservice + cache + events
- [ ] Mid 1st: Switchable second database implemented
- [ ] High 1st: Automated CD pipeline for moderator service
- [ ] Very High 1st: OIDC implemented
- [ ] Exceptional 1st: polished UI + high-quality report + clear proof of all NFR/FR
