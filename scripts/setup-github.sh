#!/bin/bash

# GitHub Environment Setup Script
# This script uses GitHub CLI to set up environments and branch protection
# Prerequisites: Install GitHub CLI (gh) and authenticate

set -e

REPO_OWNER="sudo-init-do"
REPO_NAME="New-backend"

echo "🔧 Setting up GitHub Environments and Branch Protection"
echo "=================================================="
echo ""

# Check if gh is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI (gh) is not installed"
    echo "Install it from: https://cli.github.com/"
    exit 1
fi

# Check if authenticated
if ! gh auth status &> /dev/null; then
    echo "❌ Not authenticated with GitHub CLI"
    echo "Run: gh auth login"
    exit 1
fi

echo "✅ GitHub CLI is installed and authenticated"
echo ""

# Create Staging Environment
echo "📦 Creating Staging Environment..."
gh api \
  --method PUT \
  -H "Accept: application/vnd.github+json" \
  "/repos/$REPO_OWNER/$REPO_NAME/environments/staging" \
  -f wait_timer=0 \
  -f prevent_self_review=false \
  -F reviewers='[]' || echo "Staging environment may already exist"

echo "✅ Staging environment created"
echo ""

# Create Production Environment
echo "🚀 Creating Production Environment..."
gh api \
  --method PUT \
  -H "Accept: application/vnd.github+json" \
  "/repos/$REPO_OWNER/$REPO_NAME/environments/production" \
  -f wait_timer=0 \
  -f prevent_self_review=true || echo "Production environment may already exist"

echo "✅ Production environment created"
echo ""

# Set up branch protection for main
echo "🔒 Setting up branch protection for 'main'..."
gh api \
  --method PUT \
  -H "Accept: application/vnd.github+json" \
  "/repos/$REPO_OWNER/$REPO_NAME/branches/main/protection" \
  -f required_status_checks='{"strict":true,"contexts":["lint","test"]}' \
  -f enforce_admins=true \
  -f required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":true}' \
  -f restrictions=null \
  -f allow_force_pushes=false \
  -f allow_deletions=false || echo "Branch protection may already exist"

echo "✅ Branch protection set up for 'main'"
echo ""

# Set up branch protection for develop
echo "🔒 Setting up branch protection for 'develop'..."
gh api \
  --method PUT \
  -H "Accept: application/vnd.github+json" \
  "/repos/$REPO_OWNER/$REPO_NAME/branches/develop/protection" \
  -f required_status_checks='{"strict":true,"contexts":["lint","test"]}' \
  -f enforce_admins=false \
  -f required_pull_request_reviews=null \
  -f restrictions=null \
  -f allow_force_pushes=true \
  -f allow_deletions=false || echo "Branch protection may already exist"

echo "✅ Branch protection set up for 'develop'"
echo ""

echo "🎉 GitHub setup complete!"
echo ""
echo "Next steps:"
echo "1. Go to https://github.com/$REPO_OWNER/$REPO_NAME/settings/environments"
echo "2. Configure environment URLs:"
echo "   - Staging: https://staging.gopickup.com"
echo "   - Production: https://api.gopickup.com"
echo "3. Add required reviewers for production environment"
echo "4. Configure secrets for each environment"
