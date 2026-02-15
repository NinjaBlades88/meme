#!/bin/bash

echo "🚀 Solana Token Creator - Complete Setup"
echo "========================================"
echo ""

cd "$(dirname "$0")"

# Clean up any existing processes first
echo "🧹 Cleaning up old processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null
pkill -f "nodemon" 2>/dev/null
pkill -f "vite" 2>/dev/null
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ] || [ ! -d "frontend/node_modules" ] || [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing dependencies (this may take a minute)..."
    echo ""
    
    # Install root dependencies
    npm install
    
    # Install frontend dependencies
    cd frontend
    npm install --legacy-peer-deps
    cd ..
    
    # Install backend dependencies
    cd backend
    npm install
    cd ..
    
    echo ""
    echo "✅ Dependencies installed!"
    echo ""
fi

# Apply code fixes if they haven't been applied
if grep -q "web3\.Keypair" frontend/src/utils/solana.js 2>/dev/null; then
    echo "🔧 Applying code fixes..."
    ./apply-code-fixes.sh
    echo ""
fi

echo "🎉 Setup complete! Starting dev servers..."
echo ""
echo "Frontend will be at: http://localhost:3000"
echo "Backend will be at: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop the servers"
echo ""

# Start the dev servers
npm run dev
