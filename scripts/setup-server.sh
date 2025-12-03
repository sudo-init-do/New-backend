#!/bin/bash

# Server Setup Script for Go Pick Up Backend
# Run this on both staging and production servers
# Usage: curl -fsSL https://raw.githubusercontent.com/your-repo/main/scripts/setup-server.sh | bash

set -e

echo "🚀 Go Pick Up Backend - Server Setup"
echo "====================================="
echo ""

# Detect OS
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
else
    echo "❌ Cannot detect OS"
    exit 1
fi

echo "📋 Detected OS: $OS"
echo ""

# Update system
echo "📦 Updating system packages..."
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    sudo apt-get update
    sudo apt-get upgrade -y
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    sudo yum update -y
fi

echo "✅ System updated"
echo ""

# Install Docker
echo "🐳 Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    echo "✅ Docker installed"
else
    echo "✅ Docker already installed"
fi

# Install Docker Compose
echo "🐳 Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    echo "✅ Docker Compose installed"
else
    echo "✅ Docker Compose already installed"
fi

# Start Docker service
echo "▶️  Starting Docker service..."
sudo systemctl enable docker
sudo systemctl start docker
echo "✅ Docker service started"
echo ""

# Install additional tools
echo "🔧 Installing additional tools..."
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    sudo apt-get install -y curl git ufw fail2ban
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    sudo yum install -y curl git firewalld fail2ban
fi
echo "✅ Additional tools installed"
echo ""

# Set up firewall
echo "🔥 Configuring firewall..."
if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
    sudo ufw --force enable
    sudo ufw allow 22/tcp    # SSH
    sudo ufw allow 80/tcp    # HTTP
    sudo ufw allow 443/tcp   # HTTPS
    sudo ufw allow 3000/tcp  # API (optional, use nginx proxy instead)
    echo "✅ UFW firewall configured"
elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
    sudo systemctl enable firewalld
    sudo systemctl start firewalld
    sudo firewall-cmd --permanent --add-service=ssh
    sudo firewall-cmd --permanent --add-service=http
    sudo firewall-cmd --permanent --add-service=https
    sudo firewall-cmd --permanent --add-port=3000/tcp
    sudo firewall-cmd --reload
    echo "✅ Firewalld configured"
fi
echo ""

# Create application directory
echo "📁 Creating application directory..."
sudo mkdir -p /opt/gopickup
sudo chown $USER:$USER /opt/gopickup
cd /opt/gopickup
echo "✅ Application directory created at /opt/gopickup"
echo ""

# Set up log rotation
echo "📝 Setting up log rotation..."
sudo tee /etc/logrotate.d/gopickup > /dev/null <<EOF
/opt/gopickup/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 $USER $USER
    sharedscripts
    postrotate
        docker-compose -f /opt/gopickup/docker-compose.yml restart api > /dev/null 2>&1 || true
    endscript
}
EOF
echo "✅ Log rotation configured"
echo ""

# Create logs directory
mkdir -p /opt/gopickup/logs

# Set up monitoring (optional)
echo "📊 Setting up basic monitoring..."
cat > /opt/gopickup/monitor.sh << 'EOF'
#!/bin/bash
# Simple health check script
HEALTH_URL="http://localhost:3000/health"
SLACK_WEBHOOK="YOUR_SLACK_WEBHOOK_URL"

if ! curl -f -s $HEALTH_URL > /dev/null; then
    echo "❌ Health check failed at $(date)"
    # Send alert to Slack (if configured)
    if [ "$SLACK_WEBHOOK" != "YOUR_SLACK_WEBHOOK_URL" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data '{"text":"🚨 Go Pick Up API is down!"}' \
            $SLACK_WEBHOOK
    fi
    exit 1
else
    echo "✅ Health check passed at $(date)"
fi
EOF

chmod +x /opt/gopickup/monitor.sh

# Add to crontab (runs every 5 minutes)
(crontab -l 2>/dev/null; echo "*/5 * * * * /opt/gopickup/monitor.sh >> /opt/gopickup/logs/monitor.log 2>&1") | crontab -
echo "✅ Monitoring script configured"
echo ""

# Install Node.js (for running migrations if needed)
echo "📦 Installing Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
        sudo apt-get install -y nodejs
    elif [ "$OS" = "centos" ] || [ "$OS" = "rhel" ]; then
        sudo yum install -y nodejs
    fi
    echo "✅ Node.js installed"
else
    echo "✅ Node.js already installed"
fi
echo ""

# Display versions
echo "📋 Installed versions:"
echo "  Docker: $(docker --version)"
echo "  Docker Compose: $(docker-compose --version)"
echo "  Node.js: $(node --version)"
echo "  npm: $(npm --version)"
echo ""

# Create environment file template
echo "📝 Creating .env template..."
cat > /opt/gopickup/.env.example << 'EOF'
# Server Configuration
PORT=3000
NODE_ENV=production

# Database
MONGO_URI=mongodb://mongo:27017/gopickup
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=CHANGE_THIS_TO_STRONG_SECRET

# External Services (Optional)
GOOGLE_MAPS_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FCM_SERVER_KEY=

# Client URL
CLIENT_URL=https://gopickup.com
EOF

echo "✅ .env template created"
echo ""

# Create docker-compose.yml template
echo "📝 Creating docker-compose.yml template..."
cat > /opt/gopickup/docker-compose.yml << 'EOF'
version: '3.8'

services:
  api:
    image: ghcr.io/your-username/gopickup-backend:latest
    container_name: gopickup-api
    restart: unless-stopped
    ports:
      - "3000:3000"
    env_file:
      - .env
    depends_on:
      mongo:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - gopickup-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    volumes:
      - ./logs:/app/logs

  mongo:
    image: mongo:latest
    container_name: gopickup-mongo
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_DATABASE=gopickup
    volumes:
      - mongo-data:/data/db
      - mongo-config:/data/configdb
    networks:
      - gopickup-network
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s

  redis:
    image: redis:alpine
    container_name: gopickup-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - gopickup-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
    command: redis-server --appendonly yes

volumes:
  mongo-data:
    driver: local
  mongo-config:
    driver: local
  redis-data:
    driver: local

networks:
  gopickup-network:
    driver: bridge
EOF

echo "✅ docker-compose.yml template created"
echo ""

# Set up systemd service (optional)
echo "⚙️  Setting up systemd service..."
sudo tee /etc/systemd/system/gopickup.service > /dev/null <<EOF
[Unit]
Description=Go Pick Up Backend
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/gopickup
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
User=$USER

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable gopickup.service
echo "✅ Systemd service configured"
echo ""

echo "🎉 Server setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Copy your .env file to /opt/gopickup/.env"
echo "2. Update docker-compose.yml with your Docker image URL"
echo "3. Set up SSH keys for GitHub Actions deployment"
echo "4. Start the application:"
echo "   cd /opt/gopickup"
echo "   docker-compose pull"
echo "   docker-compose up -d"
echo ""
echo "5. Check status:"
echo "   docker-compose ps"
echo "   curl http://localhost:3000/health"
echo ""
echo "6. View logs:"
echo "   docker-compose logs -f"
echo ""
echo "⚠️  IMPORTANT: Remember to:"
echo "   - Configure your .env file with real credentials"
echo "   - Set up SSL/TLS with nginx or Caddy"
echo "   - Configure your domain DNS"
echo "   - Set up backups for MongoDB data"
echo ""
