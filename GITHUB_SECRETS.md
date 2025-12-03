# 🔐 GitHub Secrets Setup Guide

## Required Secrets

Go to: **https://github.com/sudo-init-do/New-backend/settings/secrets/actions**

Click: **"New repository secret"**

---

## 1️⃣ Docker Registry (GitHub Container Registry)

### `ACCESS_TOKEN`

**Description:** GitHub Personal Access Token for pushing Docker images to GHCR

**How to get it:**

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name: `GHCR Access Token`
4. Select scopes:
   - ✅ `write:packages`
   - ✅ `read:packages`
   - ✅ `delete:packages`
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)

**Add to GitHub:**
- Name: `ACCESS_TOKEN`
- Value: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## 2️⃣ FTP Server Details

### `ftp_server`

**Description:** Your FTP/SFTP server address

**Example:** `ftp.yourhost.com` or `123.45.67.89`

**Add to GitHub:**
- Name: `ftp_server`
- Value: `your-server.com`

---

### `ftp_username`

**Description:** FTP username for deployment

**Example:** `deploy_user` or `root`

**Add to GitHub:**
- Name: `ftp_username`
- Value: `your_username`

---

### `ftp_password`

**Description:** FTP password

**Add to GitHub:**
- Name: `ftp_password`
- Value: `your_secure_password`

---

## 3️⃣ Deployment Webhooks

### `REDEPLOY_WEBHOOK` (Production)

**Description:** Webhook URL to trigger production server restart after deployment

**Example:** `https://api.yourserver.com/deploy/webhook`

**Add to GitHub:**
- Name: `REDEPLOY_WEBHOOK`
- Value: `https://your-production-webhook-url`

---

### `REDEPLOY_WEBHOOK_STAGING` (Staging)

**Description:** Webhook URL to trigger staging server restart

**Example:** `https://staging.yourserver.com/deploy/webhook`

**Add to GitHub:**
- Name: `REDEPLOY_WEBHOOK_STAGING`
- Value: `https://your-staging-webhook-url`

---

## 📋 Complete Secrets Checklist

- [ ] `ACCESS_TOKEN` - GitHub Personal Access Token
- [ ] `ftp_server` - FTP server address
- [ ] `ftp_username` - FTP username
- [ ] `ftp_password` - FTP password
- [ ] `REDEPLOY_WEBHOOK` - Production webhook
- [ ] `REDEPLOY_WEBHOOK_STAGING` - Staging webhook

---

## 🎯 Quick Setup Steps

### Step 1: Create GitHub Personal Access Token

```bash
# 1. Visit
https://github.com/settings/tokens

# 2. Click "Generate new token (classic)"

# 3. Select scopes:
#    - write:packages
#    - read:packages  
#    - delete:packages

# 4. Generate and COPY the token
```

### Step 2: Add All Secrets

```bash
# Go to your repo secrets
https://github.com/sudo-init-do/New-backend/settings/secrets/actions

# Add each secret listed above
```

### Step 3: Test Deployment

```bash
# Push to staging branch
git checkout staging
echo "test" >> README.md
git commit -am "test: staging deployment"
git push origin staging

# Check workflow
https://github.com/sudo-init-do/New-backend/actions
```

---

## ⚠️ Important Notes

### FTP vs Other Deployment Methods

The current workflows use **FTP deployment**. If you prefer other methods:

#### SSH Deployment (Alternative)

Instead of FTP, you can use SSH:

**Replace FTP step with:**
```yaml
- name: 🚀 Deploy via SSH
  uses: appleboy/ssh-action@v1.0.0
  with:
    host: ${{ secrets.SSH_HOST }}
    username: ${{ secrets.SSH_USER }}
    key: ${{ secrets.SSH_KEY }}
    script: |
      cd /opt/gopickup
      docker-compose pull
      docker-compose up -d
```

**Required Secrets for SSH:**
- `SSH_HOST`
- `SSH_USER`
- `SSH_KEY`

---

## 🔍 Verify Secrets Are Set

After adding all secrets, you should see:

```
Repository secrets (6)
├── ACCESS_TOKEN
├── ftp_server
├── ftp_username
├── ftp_password
├── REDEPLOY_WEBHOOK
└── REDEPLOY_WEBHOOK_STAGING
```

---

## 🆘 Troubleshooting

### "Error: Invalid credentials" during Docker push

**Problem:** ACCESS_TOKEN is incorrect or missing scopes

**Fix:**
1. Regenerate token at https://github.com/settings/tokens
2. Make sure you selected `write:packages`
3. Update the `ACCESS_TOKEN` secret

### "Connection refused" during FTP deployment

**Problem:** FTP server details are incorrect

**Fix:**
1. Test FTP connection manually:
   ```bash
   ftp your-server.com
   # Enter username and password
   ```
2. Update secrets if needed

### Webhook doesn't trigger

**Problem:** Webhook URL is incorrect or server not responding

**Fix:**
1. Test webhook manually:
   ```bash
   curl -X POST "YOUR_WEBHOOK_URL"
   ```
2. Check server logs
3. Update webhook secret if needed

---

## 📚 Additional Resources

**GitHub Personal Access Tokens:**
https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token

**FTP Deploy Action:**
https://github.com/SamKirkland/FTP-Deploy-Action

**GitHub Container Registry:**
https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry

---

## ✅ Summary

Once you have all **6 secrets** configured:

1. Push to `staging` → Deploys to staging server
2. Push to `main` → Deploys to production server
3. Docker images pushed to GHCR automatically
4. Webhooks trigger server restarts

**Ready to deploy!** 🚀
