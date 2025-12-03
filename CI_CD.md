# CI/CD Pipeline Documentation

## Overview

This project uses GitHub Actions for continuous integration and deployment. The pipeline automatically builds, tests, and deploys the application.

## Workflows

### 1. Main CI/CD Pipeline (`ci-cd.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

**Jobs:**

#### Lint & Type Check
- Runs TypeScript compiler
- Checks for type errors
- Caches build artifacts

#### Run Tests
- Starts MongoDB and Redis services
- Runs unit and integration tests
- Uploads coverage reports to Codecov

#### Security Audit
- Runs `npm audit`
- Scans for vulnerabilities with Snyk
- Continues even if issues found (for visibility)

#### Build Docker Image
- Builds multi-stage Docker image
- Pushes to GitHub Container Registry
- Tags with branch name and SHA

#### Deploy to Staging
- Triggers on push to `develop`
- Deploys to staging server via SSH
- Runs smoke tests

#### Deploy to Production
- Triggers on push to `main`
- Deploys to production server via SSH
- Runs smoke tests
- Sends Slack notification

### 2. Pull Request Checks (`pr-checks.yml`)

**Triggers:**
- PR opened, synchronized, or reopened

**Checks:**
- Merge conflict detection
- PR title format (semantic commits)
- Code formatting
- TODO/FIXME comments
- Bundle size analysis
- Adds comment to PR

### 3. Dependency Updates (`dependency-updates.yml`)

**Triggers:**
- Weekly schedule (Mondays at 9 AM UTC)
- Manual workflow dispatch

**Actions:**
- Updates npm packages
- Fixes security vulnerabilities
- Runs tests
- Creates automated PR

### 4. Performance Monitoring (`performance.yml`)

**Triggers:**
- Push to `main`
- Every 6 hours (scheduled)

**Checks:**
- Lighthouse performance audit
- Load testing with k6
- Uploads results as artifacts

## Required Secrets

Configure these in GitHub Settings → Secrets:

### Docker Registry
- `GITHUB_TOKEN` (automatically provided)

### Staging Environment
- `STAGING_HOST` - Staging server hostname
- `STAGING_USER` - SSH username
- `STAGING_SSH_KEY` - SSH private key

### Production Environment
- `PRODUCTION_HOST` - Production server hostname
- `PRODUCTION_USER` - SSH username
- `PRODUCTION_SSH_KEY` - SSH private key

### Notifications
- `SLACK_WEBHOOK` - Slack webhook URL for deployment notifications

### Security Scanning
- `SNYK_TOKEN` - Snyk API token (optional)

## Environment Setup

### GitHub Environments

Create two environments in GitHub:

1. **staging**
   - URL: https://staging.gopickup.com
   - No approval required

2. **production**
   - URL: https://api.gopickup.com
   - Require reviewers (recommended)
   - Branch protection: `main` only

### Branch Protection Rules

**Main Branch:**
- Require pull request reviews (1 reviewer)
- Require status checks to pass
- Require branches to be up to date
- Include administrators

**Develop Branch:**
- Require status checks to pass
- Allow force pushes (for rebasing)

## Deployment Process

### Staging Deployment

```bash
# Automatically deploys when merged to develop
git checkout develop
git pull origin develop
git merge feature/my-feature
git push origin develop
```

### Production Deployment

```bash
# Automatically deploys when merged to main
git checkout main
git pull origin main
git merge develop
git push origin main
```

### Manual Deployment

If you need to deploy manually:

```bash
# SSH into server
ssh user@server

# Navigate to app directory
cd /opt/gopickup

# Pull latest image
docker-compose pull

# Restart services
docker-compose up -d

# Check health
curl http://localhost:3000/health
```

## Monitoring Deployments

### View Workflow Runs
- Go to GitHub Actions tab
- Click on workflow run
- View logs for each job

### Check Deployment Status
```bash
# Staging
curl https://staging.gopickup.com/health

# Production
curl https://api.gopickup.com/health
```

### Rollback

If deployment fails:

```bash
# SSH into server
ssh user@server
cd /opt/gopickup

# View available images
docker images

# Rollback to previous version
docker-compose down
docker tag gopickup-api:previous gopickup-api:latest
docker-compose up -d
```

## Testing Locally

### Run CI checks locally

```bash
# Install dependencies
npm ci

# Type check
npm run build

# Run tests
npm test

# Security audit
npm audit

# Build Docker image
docker build -t gopickup-api .

# Test Docker image
docker run -p 3000:3000 gopickup-api
```

### Test with Act (GitHub Actions locally)

```bash
# Install act
brew install act

# Run workflow
act -j lint
act -j test
```

## Performance Benchmarks

### Expected Metrics

- **Build Time**: < 3 minutes
- **Test Time**: < 2 minutes
- **Deploy Time**: < 1 minute
- **Health Check Response**: < 200ms
- **Load Test**: 50 concurrent users, 95th percentile < 500ms

### Monitoring

- **Codecov**: https://codecov.io/gh/your-org/gopickup
- **Lighthouse CI**: Check artifacts in workflow runs
- **k6 Results**: Download from workflow artifacts

## Troubleshooting

### Build Fails

1. Check TypeScript errors in logs
2. Verify all dependencies are installed
3. Check for merge conflicts

### Tests Fail

1. Check MongoDB/Redis services are running
2. Verify environment variables
3. Check test logs for specific failures

### Deployment Fails

1. Verify SSH credentials
2. Check server disk space
3. Verify Docker is running on server
4. Check server logs: `docker-compose logs`

### Docker Build Fails

1. Check Dockerfile syntax
2. Verify base image is available
3. Check network connectivity
4. Clear Docker cache: `docker builder prune`

## Best Practices

1. **Always create PRs** - Never push directly to `main` or `develop`
2. **Write tests** - Maintain >80% code coverage
3. **Semantic commits** - Use conventional commit messages
4. **Review logs** - Check workflow logs even when passing
5. **Monitor performance** - Review Lighthouse and k6 results
6. **Update dependencies** - Review and merge automated PRs weekly
7. **Test locally** - Run tests before pushing

## Continuous Improvement

### Metrics to Track

- Build success rate
- Test coverage
- Deployment frequency
- Mean time to recovery (MTTR)
- Change failure rate

### Regular Reviews

- Weekly: Review failed builds
- Monthly: Analyze performance trends
- Quarterly: Update dependencies and workflows

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [k6 Load Testing](https://k6.io/docs/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
