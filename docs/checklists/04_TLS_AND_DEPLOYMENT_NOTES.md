# TLS and Moderate Deployment Notes

## TLS (Kong)

### Implemented assets
- `gateway/kong/kong.tls.template.yml`
- `scripts/generate-local-tls-cert.sh`
- `scripts/generate-kong-tls-config.sh`
- `gateway/kong/certs/README.md`

### Local workflow
1. Generate a self-signed certificate:
   - `./scripts/generate-local-tls-cert.sh`
2. Build Kong declarative config with embedded certificate:
   - `./scripts/generate-kong-tls-config.sh`
3. Deploy generated files to the Kong VM or local Kong runtime.

### Notes
- This satisfies the architectural requirement to keep the certificate deployed to the VM/runtime location rather than baking it into the image.
- For production/demo quality, replace the self-signed cert with Let's Encrypt or `mkcert`.

## Moderate CD pipeline

### Implemented assets
- `.github/workflows/deploy-moderate.yml`
- `scripts/deploy/package-moderate.sh`
- `scripts/deploy/deploy-moderate-remote.sh`

### GitHub secrets required
- `DEPLOY_HOST`
- `DEPLOY_USER`
- `DEPLOY_SSH_KEY`
- optional: `DEPLOY_DIR`

### Pipeline behavior
- Packages the `services/moderate` folder
- Copies archive to remote VM over SSH/SCP
- Extracts it remotely
- Installs production dependencies
- Restarts the Moderate service process

### Remaining improvement area
- Process management is currently simple (`nohup` + `pkill`).
- For stronger production quality, replace with a `systemd` unit or PM2 on the remote VM.
