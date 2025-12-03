# 🚀 New Workflow Structure

## Overview

Your workflows are now simplified and separated like professional projects!

```
.github/workflows/
├── main_deploy.yml        # Production deployment (main branch)
├── staging_deploy.yml     # Staging deployment (staging branch)
├── pr-checks.yml          # PR quality checks
├── dependency-updates.yml # Weekly updates
├── performance.yml        # Performance monitoring
└── ci-cd.yml.backup      # Old combined workflow (backup)
```

---

## 🎯 Deployment Workflows

### 1. **main_deploy.yml** - Production Deployment

**Triggers:** Push to `main` branch

**What it does:**
1. 📥 Checkout code
2. 🔐 Login to GitHub Container Registry (GHCR)
3. 🏗️ Build Docker image (Dockerfile.production)
4. 📦 Push to GHCR with tags:
   - `ghcr.io/sudo-init-do/new-backend:latest`
   - `ghcr.io/sudo-init-do/new-backend:SHA`
5. 🚀 Deploy to production server via FTP
6. 🔄 Trigger redeploy webhook

**Branch Strategy:**
```
main branch → Production deployment
```

---

### 2. **staging_deploy.yml** - Staging Deployment

**Triggers:** Push to `staging` branch

**What it does:**
1. 📥 Checkout code
2. 🔐 Login to GHCR
3. 🏗️ Build Docker image (Dockerfile.staging)
4. 📦 Push to GHCR with tags:
   - `ghcr.io/sudo-init-do/new-backend-staging:latest`
   - `ghcr.io/sudo-init-do/new-backend-staging:SHA`
5. 🚀 Deploy to staging server via FTP
6. 🔄 Trigger redeploy webhook

**Branch Strategy:**
```
staging branch → Staging deployment
```

---

## 📋 Required GitHub Secrets

Add these in: https://github.com/sudo-init-do/New-backend/settings/secrets/actions

### For Docker Build:
- `ACCESS_TOKEN` - GitHub Personal Access Token with package write permissions

### For FTP Deployment:
- `ftp_server` - Your FTP server address
- `ftp_username` - FTP username
- `ftp_password` - FTP password

### For Webhooks:
- `REDEPLOY_WEBHOOK` - Production redeploy webhook URL
- `REDEPLOY_WEBHOOK_STAGING` - Staging redeploy webhook URL

---

## 🏗️ Dockerfiles

### **Dockerfile.production**
- Multi-stage build
- Production dependencies only
- Security hardened
- Non-root user
- Health checks

### **Dockerfile.staging**
- Multi-stage build
- Includes dev dependencies
- Debugging tools available
- Non-root user
- Health checks

---

## 🔄 Workflow

### Development Flow:

```bash
# 1. Create feature branch
git checkout -b feature/my-feature

# 2. Make changes
# ... code ...

# 3. Push to staging for testing
git checkout staging
git merge feature/my-feature
git push origin staging
# → Automatically deploys to staging

# 4. Test on staging
# ... test ...

# 5. When ready, push to production
git checkout main
git merge staging
git push origin main
# → Automatically deploys to production
```

---

## 📊 Branch Structure

```
main (production)
  ↑
  └── staging (pre-production)
        ↑
        └── feature/* (development)
```

**Rules:**
- `feature/*` → merge to `staging`
- `staging` → merge to `main`
- Never push directly to `main`

---

## 🎨 Customization

### Change Docker Registry

Edit workflow files:
```yaml
# Current
ghcr.io/sudo-init-do/new-backend

# Change to your org/repo
ghcr.io/YOUR_ORG/YOUR_REPO
```

### Change Deployment Method

Replace FTP with SSH:
```yaml
- name: 🚀 Deploy via SSH
  uses: appleboy/ssh-action@v1.0.0
  with:
    host: ${{ secrets.SSH_HOST }}
    username: ${{ secrets.SSH_USER }}
    key: ${{ secrets.SSH_KEY }}
    script: |
      cd /opt/app
      docker-compose pull
      docker-compose up -d
```

---

## 🔍 Monitoring Deployments

### View Workflow Runs:
https://github.com/sudo-init-do/New-backend/actions

### Check Specific Workflow:
- **Productions**: Filter by "Deploy to Production"
- **Staging**: Filter by "Deploy to Staging"

### View Docker Images:
https://github.com/sudo-init-do?tab=packages

---

## 🆘 Troubleshooting

### Build Fails

**Check:**
1. Dockerfile syntax
2. Dependencies in package.json
3. Build logs in Actions tab

**Fix:**
```bash
# Test build locally
docker build -f Dockerfile.production -t test .
```

### Deployment Fails

**Check:**
1. FTP credentials in secrets
2. Server directory exists
3. Server has enough space

**Fix:**
```bash
# Test FTP connection
ftp your-server.com
# Enter credentials
```

### Webhook Doesn't Trigger

**Check:**
1. Webhook URL is correct
2. Webhook accepts POST requests
3. Server is accessible

**Test:**
```bash
curl -X POST "YOUR_WEBHOOK_URL"
```

---

## 📚 Additional Workflows

### **pr-checks.yml**
- Runs on PR open/update
- Checks code quality
- Validates PR title

### **dependency-updates.yml**
- Runs weekly (Mondays)
- Updates npm packages
- Creates PR automatically

### **performance.yml**
- Runs every 6 hours
- Load testing
- Performance metrics

---

## 🎯 Next Steps

1. **Create `staging` branch:**
   ```bash
   git checkout -b staging
   git push origin staging
   ```

2. **Add GitHub Secrets** (listed above)

3. **Test Staging Deployment:**
   ```bash
   git checkout staging
   echo "test" >> README.md
   git commit -am "test: staging deployment"
   git push origin staging
   ```

4. **Monitor:** https://github.com/sudo-init-do/New-backend/actions

---

## 📖 Comparison

### Before (Old ci-cd.yml):
❌ One large file
❌ Complex conditionals
❌ Hard to read
❌ develop → staging, main → production

### After (New Structure):
✅ Separate workflow files
✅ Clear responsibilities
✅ Easy to understand
✅ staging branch → staging server
✅ main branch → production server

---

## ✨ Summary

Your new deployment structure:

- 🎯 **Clear separation**: staging vs production
- 🚀 **Simple workflows**: Easy to understand
- 🔒 **Secure**: Docker multi-stage builds
- 📦 **GHCR integration**: GitHub Container Registry
- 🔄 **Automated**: Push to deploy
- 📊 **Monitored**: GitHub Actions dashboard

**Ready to deploy!** Just add your secrets and push to `staging` or `main`.
