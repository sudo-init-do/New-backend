# GitHub Workflows Explanation

## Overview

You have **4 automated workflows** in `.github/workflows/`:

1. **ci-cd.yml** - Main CI/CD Pipeline
2. **pr-checks.yml** - Pull Request Quality Checks
3. **dependency-updates.yml** - Automated Dependency Updates
4. **performance.yml** - Performance Monitoring

---

## 1. ci-cd.yml (Main Pipeline) ⭐

**Purpose**: Your main deployment pipeline

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

**What it does:**

### Job 1: Lint & Type Check
- Runs TypeScript compiler
- Checks for type errors
- Ensures code compiles

### Job 2: Run Tests
- Starts MongoDB and Redis in containers
- Runs all your tests
- Uploads coverage to Codecov

### Job 3: Security Audit
- Runs `npm audit` for vulnerabilities
- Scans with Snyk (optional)
- Continues even if issues found (for visibility)

### Job 4: Build Docker Image
- Builds your Docker image
- Pushes to GitHub Container Registry (ghcr.io)
- Tags with branch name and commit SHA

### Job 5: Deploy to Staging
- **Only runs when you push to `develop` branch**
- SSHs into your staging VPS
- Pulls latest Docker image
- Restarts containers
- Runs smoke tests

### Job 6: Deploy to Production
- **Only runs when you push to `main` branch**
- SSHs into your production VPS
- Pulls latest Docker image
- Restarts containers
- Runs smoke tests
- Sends Slack notification

**Your Workflow:**
```
develop branch → Tests pass → Auto-deploy to Staging
main branch    → Tests pass → Auto-deploy to Production
```

---

## 2. pr-checks.yml (Pull Request Checks)

**Purpose**: Ensures PR quality before merging

**Triggers:**
- When you open a PR
- When you update a PR (new commits)

**What it does:**

### Check #1: Merge Conflicts
- Ensures PR can be merged cleanly
- No conflicts with base branch

### Check #2: PR Title Format
- Validates you're using semantic commits
- Examples: `feat:`, `fix:`, `chore:`, `docs:`
- Enforces good commit history

### Check #3: Code Formatting
- Runs build to check TypeScript
- Ensures no uncommitted changes

### Check #4: TODO/FIXME Scanner
- Warns if you left TODO or FIXME comments
- Helps track technical debt

### Check #5: Bundle Size
- Reports the size of compiled code
- Helps prevent bloat

### Check #6: Auto Comment
- Posts a comment on your PR
- "✅ All PR checks passed!"

**Example:**
```
You open PR → All checks run → Green checkmarks → Safe to merge
```

---

## 3. dependency-updates.yml (Auto Updates)

**Purpose**: Keeps your dependencies up-to-date

**Triggers:**
- **Every Monday at 9 AM UTC** (scheduled)
- Manual trigger (you can run anytime)

**What it does:**

### Step 1: Update Dependencies
- Runs `npm update`
- Runs `npm audit fix` to patch vulnerabilities

### Step 2: Run Tests
- Makes sure updates didn't break anything

### Step 3: Create PR
- **Automatically creates a Pull Request**
- Title: "chore: automated dependency updates"
- Includes what was updated
- You just need to review and merge!

**Why it's useful:**
- Keeps packages fresh
- Auto-fixes security issues
- Saves you manual work every week

---

## 4. performance.yml (Performance Monitoring)

**Purpose**: Tracks app performance over time

**Triggers:**
- Push to `main` branch
- **Every 6 hours** (scheduled)

**What it does:**

### Job 1: Lighthouse Audit
- Runs Google Lighthouse performance tests
- Checks:
  - Page load speed
  - Best practices
  - Accessibility
  - SEO
- Uploads reports as artifacts

### Job 2: Load Testing (k6)
- Simulates real traffic
- Tests with 50 concurrent users
- Measures:
  - Response times
  - Request failures
  - 95th percentile latency
- Ensures API can handle load

**Performance Thresholds:**
```javascript
http_req_duration: p(95) < 500ms  // 95% of requests under 500ms
http_req_failed: rate < 0.01      // Less than 1% failures
```

**Why it's useful:**
- Catches performance regressions
- Ensures API stays fast
- Monitors production health

---

## Quick Reference

| Workflow | When it Runs | What it Does |
|----------|--------------|--------------|
| **ci-cd.yml** | Push to main/develop | Test, build, deploy |
| **pr-checks.yml** | Open/update PR | Quality checks |
| **dependency-updates.yml** | Weekly (Monday) | Update packages, create PR |
| **performance.yml** | Every 6 hours | Load test, monitor speed |

---

## How They Work Together

```
Day-to-Day Development:
├─ You create feature branch
├─ Open PR → pr-checks.yml runs
├─ PR approved, merge to develop → ci-cd.yml deploys to staging
├─ Test on staging
├─ Merge to main → ci-cd.yml deploys to production
└─ performance.yml monitors production every 6 hours

Weekly Maintenance:
└─ Monday 9 AM → dependency-updates.yml creates PR
    └─ You review and merge
```

---

## Cost & Usage

All workflows run on **GitHub's free tier**:
- 2,000 minutes/month for private repos (free)
- Unlimited for public repos

Your current setup uses approximately:
- **ci-cd.yml**: ~5 min per deployment
- **pr-checks.yml**: ~2 min per PR
- **dependency-updates.yml**: ~3 min per week
- **performance.yml**: ~2 min every 6 hours

**Total**: Well within free tier limits!

---

## Disabling Workflows (if needed)

If you want to disable any workflow:

```bash
# Rename to disable
mv .github/workflows/performance.yml .github/workflows/performance.yml.disabled

# Or delete
rm .github/workflows/performance.yml
```

---

## Viewing Workflow Runs

**See all runs:**
https://github.com/sudo-init-do/New-backend/actions

**See specific workflow:**
- CI/CD: Click "CI/CD Pipeline"
- PR Checks: Click "Pull Request Checks"
- Dependencies: Click "Dependency Updates"
- Performance: Click "Performance Monitoring"

---

## Summary

✅ **ci-cd.yml** - Your main pipeline (deploy to staging/production)
✅ **pr-checks.yml** - Quality gates before merging
✅ **dependency-updates.yml** - Auto-updates every Monday
✅ **performance.yml** - Monitors performance 24/7

All work together to give you:
- Automated deployments
- Code quality checks
- Security updates
- Performance monitoring

**No manual work needed!** Just push code and everything runs automatically.
