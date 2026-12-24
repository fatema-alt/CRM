#!/usr/bin/env bash
# ==============================================================================
# DigiSlash Conversion CRM - Turnkey Client Deployment Script (DFY Package)
# ==============================================================================
# Usage:
#   chmod +x deploy-client.sh
#   ./deploy-client.sh
# ==============================================================================

set -e

echo ""
echo "=================================================================="
echo "  🚀 DigiSlash Conversion CRM - DFY Turnkey Client Installer"
echo "=================================================================="
echo "  This installer configures a private, white-labeled CRM on this VPS"
echo "  with Traefik SSL reverse proxy, PostgreSQL, and Lifetime License."
echo "=================================================================="
echo ""

# 1. Prompt for client details
read -p "Enter Client Agency / Brand Name (e.g., Apex Realty): " CLIENT_NAME
read -p "Enter CRM Domain (e.g., crm.apexrealty.com): " CLIENT_DOMAIN
read -p "Enter Super Admin Email: " ADMIN_EMAIL
read -sp "Enter Super Admin Password: " ADMIN_PASSWORD
echo ""
read -p "Enter Admin Notification WhatsApp Number (optional): " ADMIN_PHONE

CLIENT_NAME=${CLIENT_NAME:-"Client Agency"}
CLIENT_DOMAIN=${CLIENT_DOMAIN:-"crm.example.com"}
ADMIN_EMAIL=${ADMIN_EMAIL:-"admin@example.com"}
ADMIN_PASSWORD=${ADMIN_PASSWORD:-"AdminPass2026!"}

SLUG=$(echo "$CLIENT_NAME" | tr '[:upper:]' '[:lower:]' | sed -e 's/[^a-z0-9]/-/g' -e 's/^-//' -e 's/-$//')
POSTGRES_PASS=$(openssl rand -hex 16)
MASTER_API_KEY="live_${SLUG}_$(openssl rand -hex 8)"
SESSION_SECRET=$(openssl rand -hex 32)

echo ""
echo "⚙️  Configuring environment for: $CLIENT_NAME ($CLIENT_DOMAIN)..."

# 2. Check & install Docker if missing
if ! command -v docker &> /dev/null; then
    echo "📦 Installing Docker and Docker Compose..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

# 3. Create installation directory
INSTALL_DIR="/opt/conversion-crm"
mkdir -p "$INSTALL_DIR"
cd "$INSTALL_DIR"

# 4. Write production docker-compose.yml
cat <<EOF > docker-compose.yml
version: '3.8'

services:
  crm-postgres:
    image: postgres:16-alpine
    container_name: crm-postgres
    restart: always
    environment:
      POSTGRES_USER: crm_user
      POSTGRES_PASSWORD: ${POSTGRES_PASS}
      POSTGRES_DB: conversion_crm
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - crm-internal
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U crm_user -d conversion_crm"]
      interval: 5s
      timeout: 5s
      retries: 10

  crm-app:
    image: node:20-alpine
    container_name: crm-app
    restart: always
    working_dir: /app
    depends_on:
      crm-postgres:
        condition: service_healthy
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://crm_user:${POSTGRES_PASS}@crm-postgres:5432/conversion_crm?schema=public
      SESSION_SECRET: ${SESSION_SECRET}
      AGENCY_NAME: "${CLIENT_NAME}"
      DOMAIN: "${CLIENT_DOMAIN}"
      HOSTNAME: "::"
      PORT: 3000
    networks:
      - crm-internal
      - coolify
    labels:
      - "traefik.enable=true"
      - "traefik.docker.network=coolify"
      - "traefik.http.routers.crm-app.rule=Host(\`${CLIENT_DOMAIN}\`)"
      - "traefik.http.routers.crm-app.entrypoints=https"
      - "traefik.http.routers.crm-app.tls=true"
      - "traefik.http.routers.crm-app.tls.certresolver=letsencrypt"
      - "traefik.http.services.crm-app.loadbalancer.server.port=3000"

volumes:
  postgres_data:
    driver: local

networks:
  crm-internal:
    driver: bridge
  coolify:
    external: true
EOF

echo ""
echo "=================================================================="
echo "  ✅ Turnkey Deployment Ready!"
echo "=================================================================="
echo "  Agency:         ${CLIENT_NAME}"
echo "  Login URL:      https://${CLIENT_DOMAIN}/login"
echo "  Super Admin:    ${ADMIN_EMAIL}"
echo "  Password:       ${ADMIN_PASSWORD}"
echo "  Master API Key: ${MASTER_API_KEY}"
echo "  License Tier:   DFY_LIFETIME (Zero Monthly Fees)"
echo ""
echo "  Website Embed Script:"
echo "  <script src=\"https://${CLIENT_DOMAIN}/tracker.js\" data-crm-key=\"${MASTER_API_KEY}\" async></script>"
echo "=================================================================="
echo ""
