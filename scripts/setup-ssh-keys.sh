#!/bin/bash

# SSH Key Setup for GitHub Actions
# Run this script to generate SSH keys for deployment

set -e

echo "🔑 SSH Key Setup for GitHub Actions"
echo "===================================="
echo ""

KEY_NAME="gopickup-deploy"
KEY_PATH="$HOME/.ssh/$KEY_NAME"

# Generate SSH key
if [ -f "$KEY_PATH" ]; then
    echo "⚠️  SSH key already exists at $KEY_PATH"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Aborted"
        exit 1
    fi
fi

echo "🔐 Generating SSH key pair..."
ssh-keygen -t ed25519 -C "github-actions-deploy" -f "$KEY_PATH" -N ""
echo "✅ SSH key generated"
echo ""

# Display public key
echo "📋 Public Key (add this to your server's ~/.ssh/authorized_keys):"
echo "=================================================================="
cat "${KEY_PATH}.pub"
echo "=================================================================="
echo ""

# Display private key
echo "🔒 Private Key (add this to GitHub Secrets as STAGING_SSH_KEY or PRODUCTION_SSH_KEY):"
echo "======================================================================================="
cat "$KEY_PATH"
echo "======================================================================================="
echo ""

# Instructions
echo "📝 Next steps:"
echo ""
echo "1. Copy the PUBLIC key above and add it to your server:"
echo "   ssh user@your-server"
echo "   mkdir -p ~/.ssh"
echo "   echo 'PUBLIC_KEY_HERE' >> ~/.ssh/authorized_keys"
echo "   chmod 600 ~/.ssh/authorized_keys"
echo ""
echo "2. Copy the PRIVATE key above and add it to GitHub:"
echo "   Go to: https://github.com/YOUR_USERNAME/YOUR_REPO/settings/secrets/actions"
echo "   Click 'New repository secret'"
echo "   Name: STAGING_SSH_KEY (or PRODUCTION_SSH_KEY)"
echo "   Value: Paste the private key"
echo ""
echo "3. Test the connection:"
echo "   ssh -i $KEY_PATH user@your-server"
echo ""
echo "4. Repeat for production server with a different key name"
echo ""

# Save instructions to file
cat > ssh-setup-instructions.txt << EOF
SSH Key Setup Complete
======================

Public Key Location: ${KEY_PATH}.pub
Private Key Location: $KEY_PATH

PUBLIC KEY (add to server ~/.ssh/authorized_keys):
---------------------------------------------------
$(cat "${KEY_PATH}.pub")

PRIVATE KEY (add to GitHub Secrets):
-------------------------------------
$(cat "$KEY_PATH")

Server Setup Commands:
----------------------
ssh user@your-server
mkdir -p ~/.ssh
echo '$(cat "${KEY_PATH}.pub")' >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh

GitHub Secrets Setup:
---------------------
1. Go to: https://github.com/YOUR_USERNAME/YOUR_REPO/settings/secrets/actions
2. Add these secrets:
   - STAGING_HOST: your-staging-server.com
   - STAGING_USER: your-username
   - STAGING_SSH_KEY: (paste private key)
   - PRODUCTION_HOST: your-production-server.com
   - PRODUCTION_USER: your-username
   - PRODUCTION_SSH_KEY: (paste private key)

Test Connection:
----------------
ssh -i $KEY_PATH user@your-server

EOF

echo "💾 Instructions saved to: ssh-setup-instructions.txt"
echo ""
