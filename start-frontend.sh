#!/bin/bash
# Start the DentalClinic SaaS Frontend
echo "🎨 Starting DentalClinic SaaS Frontend..."

NODE_PATH="/tmp/opencode/tools/node-v20.18.0-linux-x64"
export PATH="$NODE_PATH/bin:$PATH"

cd /mnt/c/Users/admin/ClinicaDefinitiva2/frontend

if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install --legacy-peer-deps
fi

echo "🏃 Starting Vite dev server on port 3000..."
npm run dev
