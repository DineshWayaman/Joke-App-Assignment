# CO3404 Distributed Systems — Master Plan

> Built from `CO3404 Assessment Brief 2024_25 (1).pdf`.

## 1) Decide target grade option

- [ ] Choose your target option:
  - [ ] Option 1 (3rd)
  - [ ] Option 2 (2:2)
  - [ ] Option 3 (2:1)
  - [x] Option 4 (1st) — default plan in this workspace
- [ ] Confirm that each higher option includes all lower-option requirements.

## 2) Mandatory deliverables (must all be submitted together)

- [ ] Report (`.docx`, max 2000 words, with front sheet + originality/authentication statement first)
- [ ] Video (`.mp4`):
  - [ ] Options 1–3: max 11 minutes
  - [ ] Option 4: max 15 minutes
- [ ] Source bundle (`.zip`): full source + env + compose + Dockerfiles + DB exports
- [ ] Remove forbidden folders before zip (`node_modules`, `.terraform`)
- [ ] Re-submit all 3 artefacts together for each revision before deadline

## 3) Global technical rules from brief

- [ ] Keep solution minimal; no over-engineering.
- [ ] Use Docker networking + service names for container-to-container communication.
- [ ] Use Azure private networking/private IPs between microservices on different VMs.
- [ ] Prove resilience: each service should continue where required when others fail.
- [ ] Demonstrate persistence where required (DB volumes/queue persistence/cache volumes).
- [ ] Include OpenAPI docs where required.

## 4) Build order (recommended)

- [ ] Stage A: Complete Option 1 high-3rd baseline locally in containers.
- [ ] Stage B: Upgrade to Option 2 (queue + ETL + cache + cloud deployment).
- [ ] Stage C: Upgrade to Option 3 (Kong gateway + rate limit + TLS + Terraform VM).
- [ ] Stage D: Upgrade to Option 4 (moderate service + ECST events + dual DB + CD + OIDC).
- [ ] Stage E: Produce video script + report + evidence screenshots.

## 5) Evidence checklist for grading confidence

- [ ] API calls shown (Postman/Swagger/Kong routes)
- [ ] DB schema + live inserts shown
- [ ] Queue/event flow shown in RabbitMQ UI
- [ ] Failure/resilience scenarios demonstrated
- [ ] TLS/HTTPS demonstrated (Option 3+)
- [ ] OIDC authz/authn demonstrated (Option 4 very high/excellent)
- [ ] Infrastructure/CD automation demonstrated (Option 4 high+)
