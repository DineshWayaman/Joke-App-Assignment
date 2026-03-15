# Submission Artefacts Checklist

## A) Report (`.docx`, max 2000 words)

- [ ] Assignment front sheet included at beginning
- [ ] Statement of authenticity included
- [ ] Self-assessment paragraph with proposed band mark (from allowed bands only)
- [ ] Critical evaluation of architecture/patterns/frameworks
- [ ] Comparison of alternative technologies
- [ ] Code discussion (decisions, difficulties, trade-offs, fixes)
- [ ] Option-specific areas discussed (CD, TLS, OIDC, etc. where relevant)
- [ ] References included for AI/external copied material
- [ ] AI not used to directly write final report text

## B) Video (`.mp4` only)

- [ ] Duration valid (<=11 min for Options 1–3, <=15 min for Option 4)
- [ ] Clear audio and readable screen
- [ ] Demonstrates all implemented functional requirements
- [ ] Demonstrates all implemented non-functional requirements
- [ ] Shows resilience/failure behavior
- [ ] Shows API tests and expected responses
- [ ] Shows database structure + live data changes
- [ ] Shows queue/event behavior where relevant
- [ ] Shows TLS/OIDC/CD where relevant to chosen grade

## C) Source package (`.zip`)

- [ ] Includes all source code and configuration
- [ ] Includes `.env` templates or required env files
- [ ] Includes `docker-compose` files + Dockerfiles
- [ ] Includes `package.json`/lock files
- [ ] Includes DB exports:
  - [ ] MySQL export as single SQL with schema
  - [ ] Mongo export as single JSON
- [ ] Excludes `node_modules`
- [ ] Excludes `.terraform`
- [ ] Zip extracts cleanly on Windows

## D) Final pre-submit checks

- [ ] All 3 artefacts uploaded together in Blackboard
- [ ] If resubmitting, all 3 artefacts re-uploaded as full set
- [ ] Filename/versioning clear
- [ ] Final sanity playback of video
- [ ] Final unzip/rebuild sanity check
