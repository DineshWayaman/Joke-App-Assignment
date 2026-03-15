# Moderate Service

Planned responsibilities (Option 4):
- `GET /moderate`
- `POST /moderated`
- `GET /types`
- Moderator UI for approve/edit/reject flow
- OIDC-protected access

## OIDC implementation

- App-level OIDC is implemented using `express-openid-connect`.
- `GET /moderate` and `GET /types` require authentication when `OIDC_ENABLED=true`.
- `POST /moderated` requires authentication and the configured moderator role.
- Default local helper script keeps `OIDC_ENABLED=false` so local development still works.

### Required environment variables for real OIDC

- `OIDC_ENABLED=true`
- `OIDC_BASE_URL=http://localhost:3003`
- `OIDC_ISSUER_BASE_URL=...`
- `OIDC_CLIENT_ID=...`
- `OIDC_CLIENT_SECRET=...`
- `OIDC_MODERATOR_ROLE=moderator`
- `OIDC_ROLE_CLAIM=roles` (or your provider's custom claim)
