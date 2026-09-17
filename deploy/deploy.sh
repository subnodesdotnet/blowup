#!/bin/bash
set -e

SERVER="root@159.69.34.90"
SSH_KEY="$HOME/.ssh/claude_hetzner"
APP_DIR="/var/www/blowup"
SRC_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Syncing files to server..."
rsync -az --exclude node_modules --exclude dist --exclude .git --exclude .env* \
  -e "ssh -i $SSH_KEY" \
  "$SRC_DIR/" "$SERVER:$APP_DIR/"

echo "==> Building Docker image..."
ssh -i "$SSH_KEY" "$SERVER" "
  docker build -t blowup $APP_DIR
  docker stop blowup 2>/dev/null || true
  docker rm blowup 2>/dev/null || true
  docker run -d \
    --name blowup \
    --restart unless-stopped \
    -p 127.0.0.1:8080:80 \
    blowup
  docker image prune -f
  curl -s -o /dev/null -w 'HTTP %{http_code}\n' http://localhost:8080/
"
echo "==> BlowUp deployed."
