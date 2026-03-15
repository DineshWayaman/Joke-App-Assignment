# Moderate Deployment Scripts

## Files
- `package-moderate.sh` — packages the Moderate service into a tarball
- `deploy-moderate-remote.sh` — copies and starts Moderate on a remote VM over SSH

## Example

```text
scripts/deploy/package-moderate.sh
DEPLOY_HOST=20.30.40.50 DEPLOY_USER=azureuser scripts/deploy/deploy-moderate-remote.sh .artifacts/moderate-service.tgz
```

## Assumptions
- SSH access to the VM is configured
- Node.js is already installed on the VM
- RabbitMQ connectivity/config is handled separately
